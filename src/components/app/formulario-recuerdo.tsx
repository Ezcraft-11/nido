"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { crearRecuerdo, editarRecuerdo } from "@/acciones/recuerdos";
import type { EstadoForm } from "@/acciones/auth";
import { Boton, clasesBoton } from "@/components/ui/boton";
import { AreaTexto, Aviso, Campo, Selector } from "@/components/ui/campo";
import { IconoCamara, IconoCandado, IconoCerrar, IconoCrecimiento, IconoEstrella, IconoMas, IconoNota } from "@/components/ui/iconos";
import { BUCKET_RECUERDOS, MODO_DEMO } from "@/lib/config";
import { prepararFoto } from "@/lib/fotos";
import { clienteNavegador } from "@/lib/supabase/client";
import type { RecuerdoEditable } from "@/lib/datos";
import type { HitoCatalogo, Rol, TipoRecuerdo } from "@/lib/tipos";

type Props = {
  familiaId: string;
  bebeId: string;
  rol: Rol;
  hoy: string;
  nacimiento: string;
  catalogo: HitoCatalogo[];
  inicial: { tipo: TipoRecuerdo; hito: string | null; cumplemes: number | null; titulo: string };
  /** Si viene, el formulario edita este recuerdo en lugar de crear uno nuevo. */
  editar?: RecuerdoEditable;
};

const TIPOS: { v: TipoRecuerdo; t: string; Icono: typeof IconoCamara }[] = [
  { v: "momento", t: "Momento", Icono: IconoCamara },
  { v: "hito", t: "Hito", Icono: IconoEstrella },
  { v: "medida", t: "Medida", Icono: IconoCrecimiento },
  { v: "nota", t: "Nota", Icono: IconoNota },
];

const MAX_MB = 15;

export function FormularioRecuerdo({ familiaId, bebeId, rol, hoy, nacimiento, catalogo, inicial, editar }: Props) {
  const [tipo, setTipo] = useState<TipoRecuerdo>(editar?.tipo ?? inicial.tipo);
  const [quitadas, setQuitadas] = useState<string[]>([]);
  const previas = (editar?.fotos ?? []).filter((f) => !quitadas.includes(f.id));
  const [hito, setHito] = useState(inicial.hito ?? "");
  const [titulo, setTitulo] = useState(editar?.titulo ?? inicial.titulo);
  const [archivos, setArchivos] = useState<{ file: File; url: string }[]>([]);
  const [subiendo, setSubiendo] = useState(false);
  const [preparando, setPreparando] = useState(0);
  const [avisoFotos, setAvisoFotos] = useState<string | null>(null);
  const entradaFotos = useRef<HTMLInputElement>(null);
  const urlsCreadas = useRef(new Set<string>());

  // Libera las vistas previas solo al salir de la pantalla.
  useEffect(() => {
    const urls = urlsCreadas.current;
    return () => urls.forEach((u) => URL.revokeObjectURL(u));
  }, []);

  const [estado, accion, pendiente] = useActionState<EstadoForm, FormData>(async (prev, fd) => {
    if (archivos.length && !MODO_DEMO) {
      setSubiendo(true);
      try {
        const supabase = clienteNavegador();
        const rutas = await Promise.all(
          archivos.map(async ({ file }) => {
            const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
            const ruta = `${familiaId}/${bebeId}/${crypto.randomUUID()}.${ext}`;
            const { error } = await supabase.storage.from(BUCKET_RECUERDOS).upload(ruta, file, { contentType: file.type, upsert: false });
            if (error) throw error;
            return ruta;
          }),
        );
        for (const r of rutas) fd.append("rutas", r);
      } catch {
        return { error: "No pudimos subir las fotos. Revisa tu conexión e intenta de nuevo." };
      } finally {
        setSubiendo(false);
      }
    }
    return editar ? editarRecuerdo(prev, fd) : crearRecuerdo(prev, fd);
  }, null);

  async function agregar(lista: FileList | null) {
    if (!lista) return;
    // Windows a veces no reconoce el tipo de los HEIC: también los aceptamos por extensión.
    const elegidos = [...lista]
      .filter((f) => f.type.startsWith("image/") || /\.hei[cf]$/i.test(f.name))
      .slice(0, 20 - archivos.length - previas.length);
    if (!elegidos.length) return;
    setAvisoFotos(null);
    setPreparando((n) => n + elegidos.length);
    let fallidas = 0;
    const nuevos: { file: File; url: string }[] = [];
    for (const original of elegidos) {
      try {
        const file = await prepararFoto(original);
        if (file.size > MAX_MB * 1024 * 1024) throw new Error("muy grande");
        const url = URL.createObjectURL(file);
        urlsCreadas.current.add(url);
        nuevos.push({ file, url });
      } catch {
        fallidas++;
      } finally {
        setPreparando((n) => n - 1);
      }
    }
    setArchivos((a) => [...a, ...nuevos].slice(0, 20 - previas.length));
    if (fallidas) setAvisoFotos(fallidas === 1 ? "Una foto no se pudo abrir. Prueba con otra o haz una captura de pantalla de ella." : `${fallidas} fotos no se pudieron abrir. Prueba con otras.`);
  }

  function quitar(i: number) {
    const url = archivos[i]?.url;
    setArchivos((a) => a.filter((_, j) => j !== i));
    if (url) {
      URL.revokeObjectURL(url);
      urlsCreadas.current.delete(url);
    }
  }

  const ocupado = pendiente || subiendo || preparando > 0;

  return (
    <form action={accion} className="flex flex-col gap-0">
      <input type="hidden" name="tipo" value={tipo} />
      {editar && <input type="hidden" name="id" value={editar.id} />}
      {quitadas.map((id) => <input key={id} type="hidden" name="quitar_foto" value={id} />)}
      {inicial.cumplemes && <input type="hidden" name="cumplemes" value={inicial.cumplemes} />}

      <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
        {/* Fotos */}
        <div className="flex flex-col gap-2">
          <input
            ref={entradaFotos}
            type="file"
            accept="image/*,.heic,.heif"
            multiple
            className="sr-only"
            id="fotos"
            onChange={(e) => {
              agregar(e.target.files);
              e.target.value = "";
            }}
          />
          {archivos.length + previas.length === 0 ? (
            <label
              htmlFor="fotos"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                agregar(e.dataTransfer.files);
              }}
              className="flex h-[200px] cursor-pointer flex-col items-center justify-center gap-2 rounded-[18px] border-[1.5px] border-dashed border-borde bg-hundido text-durazno-fuerte transition hover:border-durazno lg:h-[260px]"
            >
              <IconoCamara tam={32} />
              <span className="text-sm font-extrabold">Agregar fotos</span>
              <span className="t-small hidden lg:block">o arrástralas aquí</span>
            </label>
          ) : (
            <ul className="grid grid-cols-3 gap-2">
              {[
                ...previas.map((f) => ({ clave: f.id, url: f.url, alQuitar: () => setQuitadas((q) => [...q, f.id]) })),
                ...archivos.map((a, j) => ({ clave: a.url, url: a.url as string | null, alQuitar: () => quitar(j) })),
              ].map((a, i) => (
                <li key={a.clave} className={`relative overflow-hidden rounded-[18px] bg-hundido ${i === 0 ? "col-span-2 row-span-2 h-[200px] lg:h-[230px]" : "h-[96px] lg:h-[111px]"}`}>
                  {a.url && (
                    // eslint-disable-next-line @next/next/no-img-element -- vista previa local o URL firmada
                    <img src={a.url} alt={`Foto ${i + 1}`} className="size-full object-cover" />
                  )}
                  <button
                    type="button"
                    onClick={a.alQuitar}
                    aria-label={`Quitar foto ${i + 1}`}
                    className="absolute right-2 top-2 grid size-7 place-items-center rounded-full bg-superficie text-tinta shadow-suave"
                  >
                    <IconoCerrar tam={14} strokeWidth={3} />
                  </button>
                </li>
              ))}
              {archivos.length + previas.length < 20 && (
                <li>
                  <label htmlFor="fotos" className="grid h-[96px] cursor-pointer place-items-center rounded-[18px] border-[1.5px] border-dashed border-borde bg-hundido text-durazno-fuerte lg:h-[111px]">
                    <IconoMas tam={24} />
                    <span className="sr-only">Agregar más fotos</span>
                  </label>
                </li>
              )}
            </ul>
          )}
          {preparando > 0 && <p className="t-small text-center font-bold">Preparando {preparando === 1 ? "1 foto" : `${preparando} fotos`}…</p>}
          {avisoFotos && <Aviso>{avisoFotos}</Aviso>}
          <p className="t-small text-center">{archivos.length + previas.length ? `${archivos.length + previas.length} de 20 fotos` : `JPG, PNG o HEIC · hasta ${MAX_MB} MB cada una`}</p>
        </div>

        {/* Datos */}
        <div className="flex flex-col gap-5">
          {editar ? (
            <p className="t-small">
              {TIPOS.find((t) => t.v === tipo)?.t}
              {editar.hitoTitulo ? ` · ${editar.hitoTitulo}` : ""}
              {editar.cumplemes ? " · Cumplemes" : ""}
            </p>
          ) : (
          <fieldset>
            <legend className="t-cap mb-2">Tipo de recuerdo</legend>
            <div className="grid grid-cols-4 gap-2">
              {TIPOS.map(({ v, t, Icono }) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setTipo(v)}
                  aria-pressed={tipo === v}
                  className={`flex h-[76px] flex-col items-center justify-center gap-1.5 rounded-[18px] border-[1.5px] text-xs font-extrabold transition ${
                    tipo === v ? "border-durazno bg-durazno-suave text-durazno-fuerte" : "border-borde bg-superficie text-tinta-2 hover:bg-hundido"
                  }`}
                >
                  <Icono tam={22} />
                  {t}
                </button>
              ))}
            </div>
          </fieldset>
          )}

          {tipo === "hito" && !editar && (
            <Selector
              etiqueta="¿Qué hito?"
              name="hito"
              value={hito}
              onChange={(e) => {
                setHito(e.target.value);
                const h = catalogo.find((c) => c.id === e.target.value);
                if (h && !titulo) setTitulo(h.titulo);
              }}
            >
              <option value="">Uno personalizado</option>
              {catalogo.map((h) => (
                <option key={h.id} value={h.id}>{h.titulo}</option>
              ))}
            </Selector>
          )}

          <Campo
            etiqueta="Título"
            name="titulo"
            required
            maxLength={120}
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            placeholder={tipo === "medida" ? "Control pediátrico" : "Primera vez que se sienta"}
          />

          {tipo === "medida" && (
            <div className="grid grid-cols-2 gap-3">
              <Campo etiqueta="Peso (kg)" name="peso" inputMode="decimal" placeholder="6.9" defaultValue={editar?.pesoKg ?? undefined} />
              <Campo etiqueta="Talla (cm)" name="talla" inputMode="decimal" placeholder="63" defaultValue={editar?.tallaCm ?? undefined} />
            </div>
          )}

          <AreaTexto etiqueta={tipo === "medida" ? "Notas (opcional)" : "¿Qué pasó?"} name="texto" maxLength={4000} defaultValue={editar?.texto} placeholder="Cuéntalo como te gustaría recordarlo…" />

          <div className="grid grid-cols-2 gap-3">
            <Campo etiqueta="Fecha" name="fecha" type="date" required defaultValue={editar?.fecha ?? hoy} min={nacimiento} max={hoy} />
            {rol === "admin" ? (
              <Selector etiqueta="Quién lo ve" name="solo_admins" defaultValue={editar?.soloAdmins ? "si" : "no"}>
                <option value="no">Toda la familia</option>
                <option value="si">Solo administradores</option>
              </Selector>
            ) : (
              <div className="flex flex-col gap-1.5">
                <span className="text-[13px] font-bold text-tinta-2">Quién lo ve</span>
                <span className="flex h-[52px] items-center gap-1.5 text-sm font-bold text-salvia-fuerte">
                  <IconoCandado tam={14} strokeWidth={2.4} /> Toda la familia
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {estado?.error && <div className="mt-5"><Aviso>{estado.error}</Aviso></div>}

      <div className="sticky bottom-0 -mx-5 mt-6 flex items-center justify-between gap-3 border-t border-borde bg-superficie px-5 py-4 lg:static lg:mx-0 lg:rounded-b-tarjeta lg:bg-transparent lg:px-0 lg:pb-0">
        <Link href={editar ? "/historia" : "/inicio"} className={`${clasesBoton("secundario", "chico")} h-12 px-6`}>Cancelar</Link>
        <Boton type="submit" disabled={ocupado} className="h-12 flex-1 px-6 lg:flex-none">
          {preparando ? "Preparando fotos…" : subiendo ? "Subiendo fotos…" : pendiente ? "Guardando…" : editar ? "Guardar cambios" : "Guardar recuerdo"}
        </Boton>
      </div>
    </form>
  );
}
