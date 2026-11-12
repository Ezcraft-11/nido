"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { BUCKET_RECUERDOS, COOKIE_BEBE, MODO_DEMO } from "@/lib/config";
import { obtenerContexto } from "@/lib/datos";
import { crearClienteServidor } from "@/lib/supabase/server";
import type { EstadoForm } from "./auth";

const texto = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const esUuid = (s: string) => /^[0-9a-f-]{36}$/i.test(s);

function numero(fd: FormData, k: string): number | null {
  const v = texto(fd, k).replace(",", ".");
  if (!v) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : NaN;
}

async function recordarBebe(id: string) {
  (await cookies()).set(COOKIE_BEBE, id, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 365 });
}

/** Cambia el bebé que se está viendo. */
export async function elegirBebe(fd: FormData) {
  const ctx = await obtenerContexto();
  const id = texto(fd, "id");
  if (ctx.bebes.some((b) => b.id === id)) await recordarBebe(id);
  const destino = texto(fd, "volver");
  redirect(destino.startsWith("/") && !destino.startsWith("//") ? destino : "/inicio");
}

/** Crea (sin id) o edita (con id) un bebé del nido. */
export async function guardarBebe(_: EstadoForm, fd: FormData): Promise<EstadoForm> {
  const ctx = await obtenerContexto();
  if (ctx.rol === "lector") return { error: "Tu rol en este nido es de solo lectura." };

  const id = texto(fd, "id");
  const nombre = texto(fd, "nombre");
  const fecha = texto(fd, "fecha");
  const sexo = texto(fd, "sexo");
  const peso = numero(fd, "peso");
  const talla = numero(fd, "talla");

  if (!nombre || nombre.length > 60) return { error: "Escribe el nombre o apodo del bebé." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return { error: "Elige la fecha de nacimiento." };
  if (new Date(`${fecha}T00:00:00Z`) > new Date(Date.now() + 86_400_000)) return { error: "La fecha de nacimiento no puede ser futura." };
  if (Number.isNaN(peso) || (peso !== null && (peso <= 0 || peso >= 10))) return { error: "Revisa el peso al nacer (en kg, por ejemplo 3.2)." };
  if (Number.isNaN(talla) || (talla !== null && (talla <= 20 || talla >= 70))) return { error: "Revisa la talla al nacer (en cm, por ejemplo 49)." };
  if (id && !ctx.bebes.some((b) => b.id === id)) return { error: "No encontramos a este bebé." };
  if (MODO_DEMO) return { error: "Modo demo: configura Supabase para guardar." };

  const valores = {
    nombre,
    fecha_nacimiento: fecha,
    sexo: sexo === "f" || sexo === "m" ? sexo : null,
    peso_nacer_kg: peso,
    talla_nacer_cm: talla,
  };
  const supabase = await crearClienteServidor();

  if (id) {
    // No permitir que queden recuerdos antes del nacimiento.
    const { data: previo } = await supabase.from("recuerdos").select("fecha").eq("bebe_id", id).order("fecha").limit(1).maybeSingle();
    if (previo && previo.fecha < fecha) return { error: `Hay recuerdos desde el ${previo.fecha}; la fecha de nacimiento no puede ser después.` };
    const { error } = await supabase.from("bebes").update(valores).eq("id", id).eq("familia_id", ctx.familiaId);
    if (error) return { error: "No pudimos guardar los cambios. Intenta de nuevo." };
    await recordarBebe(id);
  } else {
    const { data, error } = await supabase.from("bebes").insert({ ...valores, familia_id: ctx.familiaId }).select("id").single();
    if (error || !data) return { error: "No pudimos agregar al bebé. Intenta de nuevo." };
    await recordarBebe(data.id);
  }
  redirect("/inicio");
}

/** Borra un bebé con todos sus recuerdos (solo admin, y nunca el último). */
export async function borrarBebe(fd: FormData) {
  const ctx = await obtenerContexto();
  const id = texto(fd, "id");
  if (ctx.rol !== "admin" || MODO_DEMO || !esUuid(id)) return;
  if (!ctx.bebes.some((b) => b.id === id) || ctx.bebes.length < 2) return;

  const supabase = await crearClienteServidor();
  const [{ data: fotos }, { data: bebe }] = await Promise.all([
    supabase.from("recuerdo_fotos").select("storage_path, recuerdos!inner(bebe_id)").eq("recuerdos.bebe_id", id),
    supabase.from("bebes").select("foto_path").eq("id", id).maybeSingle(),
  ]);
  const { error } = await supabase.from("bebes").delete().eq("id", id).eq("familia_id", ctx.familiaId);
  if (error) return;
  const rutas = [...(fotos ?? []).map((f) => f.storage_path), ...(bebe?.foto_path ? [bebe.foto_path] : [])];
  for (let i = 0; i < rutas.length; i += 100) await supabase.storage.from(BUCKET_RECUERDOS).remove(rutas.slice(i, i + 100));

  const otro = ctx.bebes.find((b) => b.id !== id);
  if (otro) await recordarBebe(otro.id);
  redirect("/familia");
}
