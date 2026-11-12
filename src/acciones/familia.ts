"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { MODO_DEMO } from "@/lib/config";
import { obtenerContexto, obtenerUsuario, tieneFamilia } from "@/lib/datos";
import { crearClienteServidor } from "@/lib/supabase/server";
import type { EstadoForm } from "./auth";

const texto = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

function numero(fd: FormData, k: string): number | null {
  const v = texto(fd, k).replace(",", ".");
  if (!v) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : NaN;
}

export async function crearFamilia(_: EstadoForm, fd: FormData): Promise<EstadoForm> {
  if (MODO_DEMO) redirect("/inicio");
  const usuario = await obtenerUsuario();
  if (!usuario) redirect("/iniciar-sesion");

  const nombre = texto(fd, "nombre");
  const fecha = texto(fd, "fecha");
  const sexo = texto(fd, "sexo");
  const peso = numero(fd, "peso");
  const talla = numero(fd, "talla");

  if (!nombre || nombre.length > 60) return { error: "Escribe el nombre o apodo de tu bebé." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return { error: "Elige la fecha de nacimiento." };
  if (new Date(`${fecha}T00:00:00Z`) > new Date(Date.now() + 86_400_000)) return { error: "La fecha de nacimiento no puede ser futura." };
  if (Number.isNaN(peso) || (peso !== null && (peso <= 0 || peso >= 10))) return { error: "Revisa el peso al nacer (en kg, por ejemplo 3.2)." };
  if (Number.isNaN(talla) || (talla !== null && (talla <= 20 || talla >= 70))) return { error: "Revisa la talla al nacer (en cm, por ejemplo 49)." };

  const supabase = await crearClienteServidor();
  const { error } = await supabase.rpc("crear_familia", {
    p_bebe_nombre: nombre,
    p_fecha_nacimiento: fecha,
    p_sexo: sexo === "f" || sexo === "m" ? sexo : null,
    p_peso_nacer_kg: peso,
    p_talla_nacer_cm: talla,
    p_parentesco: texto(fd, "parentesco") || null,
  });
  if (error) return { error: "No pudimos crear tu nido. Intenta de nuevo." };
  redirect("/inicio");
}

export type EstadoInvitacion = { error?: string; enlace?: string; email?: string } | null;

export async function invitar(_: EstadoInvitacion, fd: FormData): Promise<EstadoInvitacion> {
  const ctx = await obtenerContexto();
  if (ctx.rol !== "admin") return { error: "Solo quien administra el nido puede invitar." };

  const email = texto(fd, "email").toLowerCase();
  const rol = texto(fd, "rol");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Revisa que el correo esté bien escrito." };
  if (!["admin", "editor", "lector"].includes(rol)) return { error: "Elige un rol." };
  if (MODO_DEMO) return { error: "Modo demo: configura Supabase para enviar invitaciones." };

  const supabase = await crearClienteServidor();
  const { data, error } = await supabase
    .from("invitaciones")
    .insert({
      familia_id: ctx.familiaId,
      email,
      rol,
      parentesco: texto(fd, "parentesco") || null,
      invitada_por: ctx.usuario.id,
    })
    .select("token")
    .single();
  if (error || !data) return { error: "No pudimos crear la invitación. Intenta de nuevo." };

  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const base = process.env.NEXT_PUBLIC_SITIO_URL ?? `${host.startsWith("localhost") ? "http" : "https"}://${host}`;
  refresh();
  return { enlace: `${base.replace(/\/$/, "")}/invitacion/${data.token}`, email };
}

export async function cancelarInvitacion(fd: FormData) {
  const ctx = await obtenerContexto();
  if (ctx.rol !== "admin" || MODO_DEMO) return;
  const supabase = await crearClienteServidor();
  await supabase.from("invitaciones").delete().eq("id", texto(fd, "id")).eq("familia_id", ctx.familiaId);
  refresh();
}

export async function aceptarInvitacion(fd: FormData) {
  const token = texto(fd, "token");
  if (MODO_DEMO) redirect("/inicio");
  const usuario = await obtenerUsuario();
  if (!usuario) redirect(`/iniciar-sesion?siguiente=/invitacion/${token}`);

  const supabase = await crearClienteServidor();
  const { error } = await supabase.rpc("aceptar_invitacion", { p_token: token });
  if (error) redirect(`/invitacion/${token}?error=${encodeURIComponent(error.message)}`);
  redirect("/inicio");
}

// ---------------------------------------------------------------------
// Gestión de miembros
// ---------------------------------------------------------------------
const ROLES = ["admin", "editor", "lector"] as const;

async function miembrosDelNido(familiaId: string) {
  const supabase = await crearClienteServidor();
  const { data } = await supabase.from("miembros").select("user_id, rol").eq("familia_id", familiaId);
  return { supabase, miembros: data ?? [] };
}

/** Admin: cambia el rol de otra persona. Nunca deja el nido sin admin. */
export async function cambiarRol(fd: FormData) {
  const ctx = await obtenerContexto();
  const userId = texto(fd, "user_id");
  const rol = texto(fd, "rol") as (typeof ROLES)[number];
  if (ctx.rol !== "admin" || MODO_DEMO || !ROLES.includes(rol)) return;

  const { supabase, miembros } = await miembrosDelNido(ctx.familiaId);
  const objetivo = miembros.find((m) => m.user_id === userId);
  if (!objetivo) return;
  const admins = miembros.filter((m) => m.rol === "admin");
  if (objetivo.rol === "admin" && rol !== "admin" && admins.length < 2) return;

  await supabase.from("miembros").update({ rol }).eq("familia_id", ctx.familiaId).eq("user_id", userId);
  refresh();
}

/** Admin: quita a otra persona del nido. */
export async function quitarMiembro(fd: FormData) {
  const ctx = await obtenerContexto();
  const userId = texto(fd, "user_id");
  if (ctx.rol !== "admin" || MODO_DEMO || userId === ctx.usuario.id) return;

  const { supabase, miembros } = await miembrosDelNido(ctx.familiaId);
  if (!miembros.some((m) => m.user_id === userId)) return;
  await supabase.from("miembros").delete().eq("familia_id", ctx.familiaId).eq("user_id", userId);
  refresh();
}

/** Cualquiera: salir del nido (si no es la última persona ni la única admin). */
export async function salirDelNido() {
  const ctx = await obtenerContexto();
  if (MODO_DEMO) redirect("/");
  const { supabase, miembros } = await miembrosDelNido(ctx.familiaId);
  const otros = miembros.filter((m) => m.user_id !== ctx.usuario.id);
  if (!otros.length) return;
  if (ctx.rol === "admin" && !otros.some((m) => m.rol === "admin")) return;

  await supabase.from("miembros").delete().eq("familia_id", ctx.familiaId).eq("user_id", ctx.usuario.id);
  redirect((await tieneFamilia()) ? "/inicio" : "/onboarding");
}
