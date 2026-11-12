import "server-only";
import { cache } from "react";
import { connection } from "next/server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { BUCKET_RECUERDOS, COOKIE_BEBE, MODO_DEMO } from "./config";
import {
  DEMO_CATALOGO,
  DEMO_CONTEXTO,
  DEMO_INVITACIONES,
  DEMO_LOGRADOS,
  DEMO_MEDIDAS,
  DEMO_MIEMBROS,
  DEMO_RECUERDOS,
} from "./demo";
import { crearClienteServidor } from "./supabase/server";
import type {
  Bebe,
  Contexto,
  HitoCatalogo,
  HitoLogrado,
  Invitacion,
  Medida,
  Miembro,
  Recuerdo,
  Rol,
  Usuario,
} from "./tipos";

/*
 * Capa de acceso a datos (DAL). Cada función verifica la sesión antes de leer.
 * La base de datos aplica además RLS, así que aunque algo fallara aquí, un
 * usuario nunca podría leer datos de otra familia.
 */

type Supa = Awaited<ReturnType<typeof crearClienteServidor>>;

/** Usuario actual o null. No redirige. */
export const obtenerUsuario = cache(async (): Promise<Usuario | null> => {
  if (MODO_DEMO) {
    await connection();
    return DEMO_CONTEXTO.usuario;
  }
  const supabase = await crearClienteServidor();
  const { data } = await supabase.auth.getUser();
  const u = data.user;
  if (!u) return null;
  const meta = u.user_metadata ?? {};
  const nombre = String(meta.nombre ?? meta.full_name ?? meta.name ?? u.email?.split("@")[0] ?? "");
  return { id: u.id, email: u.email ?? "", nombre: nombre.split(" ")[0] || "Hola" };
});

async function firmar(supabase: Supa, rutas: string[]) {
  if (!rutas.length) return new Map<string, string>();
  const { data } = await supabase.storage.from(BUCKET_RECUERDOS).createSignedUrls(rutas, 60 * 60);
  return new Map((data ?? []).filter((d) => d.signedUrl).map((d) => [d.path ?? "", d.signedUrl]));
}

/** Usuario + su familia + el bebé activo. Redirige si falta sesión o familia. */
export const obtenerContexto = cache(async (): Promise<Contexto> => {
  if (MODO_DEMO) {
    await connection();
    return DEMO_CONTEXTO;
  }
  const usuario = await obtenerUsuario();
  if (!usuario) redirect("/iniciar-sesion");

  const supabase = await crearClienteServidor();
  const { data: membresia } = await supabase
    .from("miembros")
    .select("familia_id, rol, familias(nombre)")
    .eq("user_id", usuario.id)
    .order("creado")
    .limit(1)
    .maybeSingle();
  if (!membresia) redirect("/onboarding");

  const { data: bebes } = await supabase
    .from("bebes")
    .select("id, familia_id, nombre, fecha_nacimiento, sexo, peso_nacer_kg, talla_nacer_cm, foto_path")
    .eq("familia_id", membresia.familia_id)
    .order("creado");
  if (!bebes?.length) redirect("/onboarding");

  // Bebé activo: el que se eligió (cookie) si sigue en este nido; si no, el primero.
  const elegido = (await cookies()).get(COOKIE_BEBE)?.value;
  const b = bebes.find((x) => x.id === elegido) ?? bebes[0];
  const urls = await firmar(supabase, b.foto_path ? [b.foto_path] : []);
  const bebe: Bebe = {
    id: b.id,
    familiaId: b.familia_id,
    nombre: b.nombre,
    fechaNacimiento: b.fecha_nacimiento,
    sexo: b.sexo,
    pesoNacerKg: b.peso_nacer_kg === null ? null : Number(b.peso_nacer_kg),
    tallaNacerCm: b.talla_nacer_cm === null ? null : Number(b.talla_nacer_cm),
    fotoUrl: b.foto_path ? (urls.get(b.foto_path) ?? null) : null,
  };
  const familia = membresia.familias as unknown as { nombre: string } | null;

  return {
    usuario,
    familiaId: membresia.familia_id,
    familiaNombre: familia?.nombre ?? "Mi nido",
    rol: membresia.rol as Rol,
    bebe,
    bebes: bebes.map((x) => ({ id: x.id, nombre: x.nombre })),
  };
});

/** ¿El usuario ya tiene familia? (para el onboarding) */
export async function tieneFamilia(): Promise<boolean> {
  if (MODO_DEMO) return true;
  const usuario = await obtenerUsuario();
  if (!usuario) return false;
  const supabase = await crearClienteServidor();
  const { count } = await supabase
    .from("miembros")
    .select("familia_id", { count: "exact", head: true })
    .eq("user_id", usuario.id);
  return (count ?? 0) > 0;
}

type FilaRecuerdo = {
  id: string;
  tipo: Recuerdo["tipo"];
  titulo: string;
  texto: string | null;
  fecha: string;
  cumplemes: number | null;
  autor_id: string | null;
  recuerdo_fotos: { storage_path: string; orden: number }[];
};

async function leerRecuerdos(ctx: Contexto, limite?: number): Promise<Recuerdo[]> {
  if (MODO_DEMO) return limite ? DEMO_RECUERDOS.slice(0, limite) : DEMO_RECUERDOS;
  const supabase = await crearClienteServidor();
  let consulta = supabase
    .from("recuerdos")
    .select("id, tipo, titulo, texto, fecha, cumplemes, autor_id, recuerdo_fotos(storage_path, orden)")
    .eq("bebe_id", ctx.bebe.id)
    .order("fecha", { ascending: false })
    .order("creado", { ascending: false });
  if (limite) consulta = consulta.limit(limite);
  const { data } = await consulta.returns<FilaRecuerdo[]>();
  const filas = data ?? [];

  const autores = [...new Set(filas.map((f) => f.autor_id).filter(Boolean))] as string[];
  const { data: perfiles } = autores.length
    ? await supabase.from("perfiles").select("id, nombre").in("id", autores)
    : { data: [] as { id: string; nombre: string }[] };
  const nombres = new Map((perfiles ?? []).map((p) => [p.id, p.nombre.split(" ")[0]]));

  const rutas = filas.flatMap((f) => f.recuerdo_fotos.map((x) => x.storage_path));
  const urls = await firmar(supabase, rutas);

  return filas.map((f) => ({
    id: f.id,
    tipo: f.tipo,
    titulo: f.titulo,
    texto: f.texto,
    fecha: f.fecha,
    cumplemes: f.cumplemes ?? undefined,
    autor: f.autor_id === ctx.usuario.id ? "Tú" : (nombres.get(f.autor_id ?? "") || "Alguien de la familia"),
    fotos: [...f.recuerdo_fotos]
      .sort((a, b) => a.orden - b.orden)
      .map((x) => urls.get(x.storage_path))
      .filter((u): u is string => Boolean(u)),
  }));
}

async function leerMedidas(ctx: Contexto): Promise<Medida[]> {
  if (MODO_DEMO) return DEMO_MEDIDAS;
  const supabase = await crearClienteServidor();
  const { data } = await supabase
    .from("medidas")
    .select("id, fecha, peso_kg, talla_cm")
    .eq("bebe_id", ctx.bebe.id)
    .order("fecha");
  return (data ?? []).map((m) => ({
    id: m.id,
    fecha: m.fecha,
    pesoKg: m.peso_kg === null ? null : Number(m.peso_kg),
    tallaCm: m.talla_cm === null ? null : Number(m.talla_cm),
  }));
}

async function leerHitos(ctx: Contexto): Promise<{ catalogo: HitoCatalogo[]; logrados: HitoLogrado[] }> {
  if (MODO_DEMO) return { catalogo: DEMO_CATALOGO, logrados: DEMO_LOGRADOS };
  const supabase = await crearClienteServidor();
  const [{ data: cat }, { data: hechos }] = await Promise.all([
    supabase.from("hitos_catalogo").select("id, titulo, categoria, desde_mes, hasta_mes").order("orden"),
    supabase
      .from("hitos_bebe")
      .select("hito_id, titulo_personal, fecha, recuerdo_id")
      .eq("bebe_id", ctx.bebe.id)
      .order("fecha"),
  ]);
  const catalogo: HitoCatalogo[] = (cat ?? []).map((h) => ({
    id: h.id,
    titulo: h.titulo,
    categoria: h.categoria,
    desdeMes: h.desde_mes,
    hastaMes: h.hasta_mes,
  }));
  const titulos = new Map(catalogo.map((h) => [h.id, h.titulo]));

  // Primera foto del recuerdo asociado a cada hito
  const recuerdoIds = (hechos ?? []).map((h) => h.recuerdo_id).filter(Boolean) as string[];
  const { data: fotos } = recuerdoIds.length
    ? await supabase.from("recuerdo_fotos").select("recuerdo_id, storage_path, orden").in("recuerdo_id", recuerdoIds).order("orden")
    : { data: [] as { recuerdo_id: string; storage_path: string; orden: number }[] };
  const primera = new Map<string, string>();
  for (const f of fotos ?? []) if (!primera.has(f.recuerdo_id)) primera.set(f.recuerdo_id, f.storage_path);
  const urls = await firmar(supabase, [...primera.values()]);

  const logrados: HitoLogrado[] = (hechos ?? []).map((h) => {
    const ruta = h.recuerdo_id ? primera.get(h.recuerdo_id) : undefined;
    return {
      hitoId: h.hito_id,
      titulo: h.titulo_personal ?? titulos.get(h.hito_id ?? "") ?? "Hito",
      fecha: h.fecha,
      fotoUrl: ruta ? (urls.get(ruta) ?? null) : null,
    };
  });
  return { catalogo, logrados };
}

// ---------------------------------------------------------------------
// Datos por pantalla
// ---------------------------------------------------------------------

export async function obtenerInicio() {
  const ctx = await obtenerContexto();
  const [recientes, medidas, hitos] = await Promise.all([leerRecuerdos(ctx, 4), leerMedidas(ctx), leerHitos(ctx)]);
  return { ctx, recientes, medidas, ...hitos };
}

export async function obtenerHistoria() {
  const ctx = await obtenerContexto();
  return { ctx, recuerdos: await leerRecuerdos(ctx) };
}

export type RecuerdoEditable = {
  id: string;
  tipo: Recuerdo["tipo"];
  titulo: string;
  texto: string;
  fecha: string;
  soloAdmins: boolean;
  cumplemes: number | null;
  fotos: { id: string; url: string | null }[];
  pesoKg: number | null;
  tallaCm: number | null;
  hitoTitulo: string | null;
};

/** Un recuerdo con lo necesario para editarlo. null si no existe o no es visible. */
export async function obtenerRecuerdoEditable(id: string): Promise<{ ctx: Contexto; recuerdo: RecuerdoEditable | null }> {
  const ctx = await obtenerContexto();
  if (MODO_DEMO) {
    const r = DEMO_RECUERDOS.find((x) => x.id === id);
    return {
      ctx,
      recuerdo: r
        ? { id: r.id, tipo: r.tipo, titulo: r.titulo, texto: r.texto ?? "", fecha: r.fecha, soloAdmins: false, cumplemes: r.cumplemes ?? null, fotos: [], pesoKg: null, tallaCm: null, hitoTitulo: null }
        : null,
    };
  }
  if (!/^[0-9a-f-]{36}$/i.test(id)) return { ctx, recuerdo: null };
  const supabase = await crearClienteServidor();
  const { data: r } = await supabase
    .from("recuerdos")
    .select("id, tipo, titulo, texto, fecha, solo_admins, cumplemes, recuerdo_fotos(id, storage_path, orden), medidas(peso_kg, talla_cm), hitos_bebe(hito_id, hitos_catalogo(titulo))")
    .eq("id", id)
    .eq("bebe_id", ctx.bebe.id)
    .maybeSingle();
  if (!r) return { ctx, recuerdo: null };

  type Foto = { id: string; storage_path: string; orden: number };
  const fotos = [...((r.recuerdo_fotos ?? []) as Foto[])].sort((a, b) => a.orden - b.orden);
  const urls = await firmar(supabase, fotos.map((f) => f.storage_path));
  const medida = ((r.medidas ?? []) as { peso_kg: number | null; talla_cm: number | null }[])[0];
  const hito = ((r.hitos_bebe ?? []) as unknown as { hito_id: string | null; hitos_catalogo: { titulo: string } | null }[])[0];

  return {
    ctx,
    recuerdo: {
      id: r.id,
      tipo: r.tipo as Recuerdo["tipo"],
      titulo: r.titulo,
      texto: r.texto ?? "",
      fecha: r.fecha,
      soloAdmins: r.solo_admins,
      cumplemes: r.cumplemes,
      fotos: fotos.map((f) => ({ id: f.id, url: urls.get(f.storage_path) ?? null })),
      pesoKg: medida?.peso_kg != null ? Number(medida.peso_kg) : null,
      tallaCm: medida?.talla_cm != null ? Number(medida.talla_cm) : null,
      hitoTitulo: hito ? (hito.hitos_catalogo?.titulo ?? "Hito personalizado") : null,
    },
  };
}

export async function obtenerHitos() {
  const ctx = await obtenerContexto();
  return { ctx, ...(await leerHitos(ctx)) };
}

export async function obtenerCrecimiento() {
  const ctx = await obtenerContexto();
  return { ctx, medidas: await leerMedidas(ctx) };
}

/** ¿La persona con sesión recibe avisos de cumplemes por correo? */
export async function obtenerPreferenciaAvisos(): Promise<boolean> {
  const { usuario } = await obtenerContexto();
  if (MODO_DEMO) return true;
  const supabase = await crearClienteServidor();
  const { data } = await supabase.from("perfiles").select("avisos_correo").eq("id", usuario.id).maybeSingle();
  return data?.avisos_correo ?? true;
}

/** Datos de un bebé del nido para editarlo. */
export async function obtenerBebe(id: string) {
  const ctx = await obtenerContexto();
  if (MODO_DEMO || id === ctx.bebe.id) return { ctx, bebe: id === ctx.bebe.id ? ctx.bebe : null };
  if (!ctx.bebes.some((b) => b.id === id)) return { ctx, bebe: null };
  const supabase = await crearClienteServidor();
  const { data: b } = await supabase
    .from("bebes")
    .select("id, nombre, fecha_nacimiento, sexo, peso_nacer_kg, talla_nacer_cm")
    .eq("id", id)
    .maybeSingle();
  return {
    ctx,
    bebe: b
      ? {
          id: b.id,
          nombre: b.nombre,
          fechaNacimiento: b.fecha_nacimiento,
          sexo: b.sexo as "f" | "m" | null,
          pesoNacerKg: b.peso_nacer_kg === null ? null : Number(b.peso_nacer_kg),
          tallaNacerCm: b.talla_nacer_cm === null ? null : Number(b.talla_nacer_cm),
        }
      : null,
  };
}

export async function obtenerFamilia(): Promise<{ ctx: Contexto; miembros: Miembro[]; invitaciones: Invitacion[] }> {
  const ctx = await obtenerContexto();
  if (MODO_DEMO) return { ctx, miembros: DEMO_MIEMBROS, invitaciones: DEMO_INVITACIONES };

  const supabase = await crearClienteServidor();
  const [{ data: filas }, { data: invs }] = await Promise.all([
    supabase.from("miembros").select("user_id, rol, parentesco").eq("familia_id", ctx.familiaId).order("creado"),
    ctx.rol === "admin"
      ? supabase
          .from("invitaciones")
          .select("id, email, rol, parentesco, expira")
          .eq("familia_id", ctx.familiaId)
          .is("aceptada", null)
          .gt("expira", new Date().toISOString())
          .order("creada", { ascending: false })
      : Promise.resolve({ data: [] as { id: string; email: string; rol: Rol; parentesco: string | null; expira: string }[] }),
  ]);
  const ids = (filas ?? []).map((f) => f.user_id);
  const { data: perfiles } = await supabase.from("perfiles").select("id, nombre").in("id", ids);
  const nombres = new Map((perfiles ?? []).map((p) => [p.id, p.nombre]));

  return {
    ctx,
    miembros: (filas ?? []).map((f) => ({
      userId: f.user_id,
      nombre: nombres.get(f.user_id) || (f.user_id === ctx.usuario.id ? ctx.usuario.nombre : "Miembro"),
      // Por privacidad, el correo de otros miembros no se expone al cliente.
      email: f.user_id === ctx.usuario.id ? ctx.usuario.email : "",
      parentesco: f.parentesco,
      rol: f.rol as Rol,
      esTu: f.user_id === ctx.usuario.id,
    })),
    invitaciones: (invs ?? []).map((i) => ({
      id: i.id,
      email: i.email,
      rol: i.rol as Rol,
      parentesco: i.parentesco,
      expira: i.expira.slice(0, 10),
    })),
  };
}
