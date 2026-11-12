"use server";

import { redirect } from "next/navigation";
import { MODO_DEMO, BUCKET_RECUERDOS } from "@/lib/config";
import { obtenerContexto } from "@/lib/datos";
import { crearClienteServidor } from "@/lib/supabase/server";
import type { Contexto, TipoRecuerdo } from "@/lib/tipos";
import type { EstadoForm } from "./auth";

const TIPOS: TipoRecuerdo[] = ["momento", "hito", "medida", "nota"];
const MAX_FOTOS = 20;
const texto = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const esUuid = (s: string) => /^[0-9a-f-]{36}$/i.test(s);

function numero(fd: FormData, k: string): number | null {
  const v = texto(fd, k).replace(",", ".");
  if (!v) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : NaN;
}

function fechaValida(f: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(f) && !Number.isNaN(Date.parse(`${f}T00:00:00Z`));
}

const destinoPorTipo = (tipo: TipoRecuerdo) => (tipo === "medida" ? "/crecimiento" : tipo === "hito" ? "/hitos" : "/historia");

/** Lee y valida los campos comunes de crear y editar. */
function leerCampos(fd: FormData, ctx: Contexto, tipo: TipoRecuerdo, fotosPrevias: number) {
  const campos = {
    titulo: texto(fd, "titulo"),
    cuerpo: texto(fd, "texto"),
    fecha: texto(fd, "fecha"),
    rutas: fd.getAll("rutas").map(String).filter(Boolean),
    peso: numero(fd, "peso"),
    talla: numero(fd, "talla"),
    soloAdmins: fd.get("solo_admins") === "si" && ctx.rol === "admin",
  };
  const { titulo, cuerpo, fecha, rutas, peso, talla } = campos;
  let error: string | null = null;
  if (!titulo || titulo.length > 120) error = "Escribe un título (máximo 120 caracteres).";
  else if (cuerpo.length > 4000) error = "La nota es muy larga.";
  else if (!fechaValida(fecha)) error = "Elige una fecha válida.";
  else if (fecha < ctx.bebe.fechaNacimiento) error = "La fecha no puede ser antes del nacimiento.";
  else if (fotosPrevias + rutas.length > MAX_FOTOS) error = `Puedes tener hasta ${MAX_FOTOS} fotos por recuerdo.`;
  // Las fotos solo pueden venir de la carpeta de esta familia.
  else if (rutas.some((r) => !r.startsWith(`${ctx.familiaId}/`) || r.includes(".."))) error = "Hubo un problema con las fotos.";
  else if (tipo === "medida") {
    if (peso === null && talla === null) error = "Escribe el peso o la talla.";
    else if (Number.isNaN(peso) || (peso !== null && (peso <= 0 || peso >= 40))) error = "Revisa el peso (en kg).";
    else if (Number.isNaN(talla) || (talla !== null && (talla <= 20 || talla >= 150))) error = "Revisa la talla (en cm).";
  }
  return { ...campos, error };
}

export async function crearRecuerdo(_: EstadoForm, fd: FormData): Promise<EstadoForm> {
  const ctx = await obtenerContexto();
  if (ctx.rol === "lector") return { error: "Tu rol en este nido es de solo lectura." };

  const tipo = texto(fd, "tipo") as TipoRecuerdo;
  if (!TIPOS.includes(tipo)) return { error: "Elige el tipo de recuerdo." };
  const hitoId = texto(fd, "hito") || null;
  const cumplemes = Number(texto(fd, "cumplemes")) || null;
  const c = leerCampos(fd, ctx, tipo, 0);
  if (c.error) return { error: c.error };

  if (MODO_DEMO) return { error: "Modo demo: configura Supabase para guardar recuerdos." };

  const supabase = await crearClienteServidor();
  const { data: recuerdo, error } = await supabase
    .from("recuerdos")
    .insert({
      familia_id: ctx.familiaId,
      bebe_id: ctx.bebe.id,
      autor_id: ctx.usuario.id,
      tipo,
      titulo: c.titulo,
      texto: c.cuerpo || null,
      fecha: c.fecha,
      cumplemes,
      solo_admins: c.soloAdmins,
    })
    .select("id")
    .single();
  if (error || !recuerdo) return { error: "No pudimos guardar el recuerdo. Intenta de nuevo." };

  const tareas: PromiseLike<unknown>[] = [];
  if (c.rutas.length) {
    tareas.push(
      supabase.from("recuerdo_fotos").insert(
        c.rutas.map((storage_path, orden) => ({ recuerdo_id: recuerdo.id, familia_id: ctx.familiaId, storage_path, orden })),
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
          titulo_personal: hitoId ? null : c.titulo,
          fecha: c.fecha,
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
        recuerdo_id: recuerdo.id,
        fecha: c.fecha,
        peso_kg: c.peso,
        talla_cm: c.talla,
        creada_por: ctx.usuario.id,
      }),
    );
  }
  await Promise.all(tareas);

  redirect(destinoPorTipo(tipo));
}

export async function editarRecuerdo(_: EstadoForm, fd: FormData): Promise<EstadoForm> {
  const ctx = await obtenerContexto();
  if (ctx.rol === "lector") return { error: "Tu rol en este nido es de solo lectura." };
  const id = texto(fd, "id");
  if (!esUuid(id)) return { error: "No encontramos este recuerdo." };
  if (MODO_DEMO) return { error: "Modo demo: configura Supabase para editar recuerdos." };

  const supabase = await crearClienteServidor();
  const { data: actual } = await supabase
    .from("recuerdos")
    .select("id, tipo, solo_admins, recuerdo_fotos(id, storage_path, orden)")
    .eq("id", id)
    .eq("familia_id", ctx.familiaId)
    .maybeSingle();
  if (!actual) return { error: "No encontramos este recuerdo." };

  const tipo = actual.tipo as TipoRecuerdo;
  const fotos = actual.recuerdo_fotos as { id: string; storage_path: string; orden: number }[];
  const quitar = new Set(fd.getAll("quitar_foto").map(String));
  const aQuitar = fotos.filter((f) => quitar.has(f.id));
  const c = leerCampos(fd, ctx, tipo, fotos.length - aQuitar.length);
  if (c.error) return { error: c.error };

  const { error } = await supabase
    .from("recuerdos")
    .update({
      titulo: c.titulo,
      texto: c.cuerpo || null,
      fecha: c.fecha,
      // Solo un admin puede cambiar quién lo ve.
      solo_admins: ctx.rol === "admin" ? c.soloAdmins : actual.solo_admins,
    })
    .eq("id", id)
    .eq("familia_id", ctx.familiaId);
  if (error) return { error: "No pudimos guardar los cambios. Intenta de nuevo." };

  if (aQuitar.length) {
    await supabase.from("recuerdo_fotos").delete().in("id", aQuitar.map((f) => f.id)).eq("recuerdo_id", id);
    await supabase.storage.from(BUCKET_RECUERDOS).remove(aQuitar.map((f) => f.storage_path));
  }
  if (c.rutas.length) {
    const base = fotos.reduce((m, f) => Math.max(m, f.orden + 1), 0);
    await supabase.from("recuerdo_fotos").insert(
      c.rutas.map((storage_path, i) => ({ recuerdo_id: id, familia_id: ctx.familiaId, storage_path, orden: base + i })),
    );
  }
  if (tipo === "hito") {
    await supabase.from("hitos_bebe").update({ fecha: c.fecha }).eq("recuerdo_id", id);
    await supabase.from("hitos_bebe").update({ titulo_personal: c.titulo }).eq("recuerdo_id", id).is("hito_id", null);
  }
  if (tipo === "medida") {
    const { data: medida } = await supabase.from("medidas").select("id").eq("recuerdo_id", id).maybeSingle();
    const valores = { fecha: c.fecha, peso_kg: c.peso, talla_cm: c.talla };
    if (medida) await supabase.from("medidas").update(valores).eq("id", medida.id);
    else
      await supabase.from("medidas").insert({
        ...valores,
        familia_id: ctx.familiaId,
        bebe_id: ctx.bebe.id,
        recuerdo_id: id,
        creada_por: ctx.usuario.id,
      });
  }

  redirect(destinoPorTipo(tipo));
}

export async function borrarRecuerdo(fd: FormData) {
  const ctx = await obtenerContexto();
  if (ctx.rol === "lector" || MODO_DEMO) return;
  const id = texto(fd, "id");
  if (!esUuid(id)) return;
  const supabase = await crearClienteServidor();
  const { data: r } = await supabase
    .from("recuerdos")
    .select("tipo, recuerdo_fotos(storage_path)")
    .eq("id", id)
    .eq("familia_id", ctx.familiaId)
    .maybeSingle();
  if (!r) redirect("/historia");

  // El hito vuelve a "pendiente"; la medida se borra en cascada.
  await supabase.from("hitos_bebe").delete().eq("recuerdo_id", id);
  await supabase.from("recuerdos").delete().eq("id", id).eq("familia_id", ctx.familiaId);
  const rutas = (r.recuerdo_fotos as { storage_path: string }[]).map((f) => f.storage_path);
  if (rutas.length) await supabase.storage.from(BUCKET_RECUERDOS).remove(rutas);

  redirect(destinoPorTipo(r.tipo as TipoRecuerdo));
}
