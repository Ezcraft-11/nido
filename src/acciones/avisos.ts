"use server";

import { refresh } from "next/cache";
import { MODO_DEMO } from "@/lib/config";
import { correoCumplemes, enviarCorreo } from "@/lib/correo";
import { obtenerContexto } from "@/lib/datos";
import { hoyISO, proximoCumplemes } from "@/lib/edad";
import { crearClienteServidor } from "@/lib/supabase/server";
import type { EstadoForm } from "./auth";

const sitio = () => (process.env.NEXT_PUBLIC_SITIO_URL ?? "http://localhost:3000").replace(/\/$/, "");

/** Encender o apagar los avisos por correo de la persona con sesión. */
export async function cambiarAvisos(fd: FormData) {
  if (MODO_DEMO) return;
  const { usuario } = await obtenerContexto();
  const supabase = await crearClienteServidor();
  await supabase.from("perfiles").update({ avisos_correo: fd.get("activar") === "si" }).eq("id", usuario.id);
  refresh();
}

/** Manda a tu propio correo un ejemplo del aviso del próximo cumplemes. */
export async function enviarPrueba(): Promise<EstadoForm> {
  if (MODO_DEMO) return { error: "En modo demo no se envían correos." };
  const { usuario, bebe } = await obtenerContexto();
  const supabase = await crearClienteServidor();
  const { data: perfil } = await supabase.from("perfiles").select("token_baja").eq("id", usuario.id).single();
  const c = proximoCumplemes(bebe.fechaNacimiento, hoyISO());

  const r = await enviarCorreo(
    correoCumplemes({
      para: usuario.email,
      nombrePersona: usuario.nombre,
      bebe: bebe.nombre,
      numero: c.numero,
      tipo: "hoy",
      sitio: sitio(),
      urlBaja: `${sitio()}/avisos/baja?t=${perfil?.token_baja ?? ""}`,
    }),
  );
  if (r.ok) return { exito: `Listo, revisa ${usuario.email} (también en spam).` };
  console.error("[avisos:prueba]", r.error);
  if (r.error.startsWith("403"))
    return { error: "Sin dominio propio, Resend solo envía al correo con el que creaste tu cuenta de Resend." };
  if (r.error.includes("RESEND_API_KEY")) return { error: "Los correos aún no están configurados en el servidor." };
  return { error: `No se pudo enviar (${r.error}).` };
}

/** Baja desde el enlace del correo (no requiere sesión). */
export async function darDeBaja(_: EstadoForm, fd: FormData): Promise<EstadoForm> {
  const token = String(fd.get("t") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(token)) return { error: "El enlace no es válido." };
  if (MODO_DEMO) return { exito: "ok" };
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase.rpc("baja_avisos", { p_token: token });
  if (error || !data) return { error: "El enlace no es válido o ya no existe." };
  return { exito: "ok" };
}
