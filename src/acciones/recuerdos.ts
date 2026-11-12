"use server";

import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { MODO_DEMO } from "@/lib/config";
import { obtenerContexto } from "@/lib/datos";
import { crearClienteServidor } from "@/lib/supabase/server";
import type { TipoRecuerdo } from "@/lib/tipos";
import type { EstadoForm } from "./auth";

const TIPOS: TipoRecuerdo[] = ["momento", "hito", "medida", "nota"];
const texto = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

function numero(fd: FormData, k: string): number | null {
  const v = texto(fd, k).replace(",", ".");
  if (!v) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : NaN;
}

function fechaValida(f: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(f) && !Number.isNaN(Date.parse(`${f}T00:00:00Z`));
}

export async function crearRecuerdo(_: EstadoForm, fd: FormData): Promise<EstadoForm> {
  const ctx = await obtenerContexto();
  if (ctx.rol === "lector") return { error: "Tu rol en este nido es de solo lectura." };

  const tipo = texto(fd, "tipo") as TipoRecuerdo;
  const titulo = texto(fd, "titulo");
  const cuerpo = texto(fd, "texto");
  const fecha = texto(fd, "fecha");
  const hitoId = texto(fd, "hito") || null;
  const cumplemes = Number(texto(fd, "cumplemes")) || null;
  const rutas = fd.getAll("rutas").map(String).filter(Boolean);
  const peso = numero(fd, "peso");
  const talla = numero(fd, "talla");

  if (!TIPOS.includes(tipo)) return { error: "Elige el tipo de recuerdo." };
  if (!titulo || titulo.length > 120) return { error: "Escribe un título (máximo 120 caracteres)." };
  if (cuerpo.length > 4000) return { error: "La nota es muy larga." };
  if (!fechaValida(fecha)) return { error: "Elige una fecha válida." };
  if (fecha < ctx.bebe.fechaNacimiento) return { error: "La fecha no puede ser antes del nacimiento." };
  if (rutas.length > 20) return { error: "Puedes subir hasta 20 fotos por recuerdo." };
  // Las fotos solo pueden venir de la carpeta de esta familia.
  if (rutas.some((r) => !r.startsWith(`${ctx.familiaId}/`) || r.includes(".."))) return { error: "Hubo un problema con las fotos." };
  if (tipo === "medida") {
    if (peso === null && talla === null) return { error: "Escribe el peso o la talla." };
    if (Number.isNaN(peso) || (peso !== null && (peso <= 0 || peso >= 40))) return { error: "Revisa el peso (en kg)." };
    if (Number.isNaN(talla) || (talla !== null && (talla <= 20 || talla >= 150))) return { error: "Revisa la talla (en cm)." };
  }

  if (MODO_DEMO) return { error: "Modo demo: configura Supabase para guardar recuerdos." };

  const supabase = await crearClienteServidor();
  const { data: recuerdo, error } = await supabase
    .from("recuerdos")
    .insert({
      familia_id: ctx.familiaId,
      bebe_id: ctx.bebe.id,
      autor_id: ctx.usuario.id,
      tipo,
      titulo,
      texto: cuerpo || null,
      fecha,
      cumplemes,
      solo_admins: fd.get("solo_admins") === "si" && ctx.rol === "admin",
    })
    .select("id")
    .single();
  if (error || !recuerdo) return { error: "No pudimos guardar el recuerdo. Intenta de nuevo." };

  const tareas: PromiseLike<unknown>[] = [];
  if (rutas.length) {
    tareas.push(
      supabase.from("recuerdo_fotos").insert(
        rutas.map((storage_path, orden) => ({ recuerdo_id: recuerdo.id, familia_id: ctx.familiaId, storage_path, orden })),
      ),
    );
  }
  if (tipo === "hito") {
    tareas.push(
      supabase.from("hitos_bebe").upsert(
        {
          familia_id: ctx.familiaId,
          bebe_id: ctx.bebe.id,
          hito_id: hitoId,
          titulo_personal: hitoId ? null : titulo,
          fecha,
          recuerdo_id: recuerdo.id,
        },
        { onConflict: "bebe_id,hito_id", ignoreDuplicates: !hitoId },
      ),
    );
  }
  if (tipo === "medida") {
    tareas.push(
      supabase.from("medidas").insert({
        familia_id: ctx.familiaId,
        bebe_id: ctx.bebe.id,
        fecha,
        peso_kg: peso,
        talla_cm: talla,
        creada_por: ctx.usuario.id,
      }),
    );
  }
  await Promise.all(tareas);

  redirect(tipo === "medida" ? "/crecimiento" : tipo === "hito" ? "/hitos" : "/historia");
}

export async function borrarRecuerdo(fd: FormData) {
  const ctx = await obtenerContexto();
  if (ctx.rol === "lector" || MODO_DEMO) return;
  const id = texto(fd, "id");
  const supabase = await crearClienteServidor();
  const { data: fotos } = await supabase.from("recuerdo_fotos").select("storage_path").eq("recuerdo_id", id);
  await supabase.from("recuerdos").delete().eq("id", id).eq("familia_id", ctx.familiaId);
  if (fotos?.length) await supabase.storage.from("recuerdos").remove(fotos.map((f) => f.storage_path));
  refresh();
}
