"use client";

import Link from "next/link";
import { useState } from "react";
import { Foto } from "@/components/ui/basicos";
import { IconoEstrella } from "@/components/ui/iconos";
import { fechaCorta } from "@/lib/edad";
import type { HitoCatalogo, HitoLogrado, Recuerdo, TipoRecuerdo } from "@/lib/tipos";
import { TarjetaRecuerdo } from "./tarjeta-recuerdo";

function Chips<T extends string>({ opciones, valor, onCambio }: { opciones: { v: T; t: string }[]; valor: T; onCambio: (v: T) => void }) {
  return (
    <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 lg:mx-0 lg:px-0" role="group" aria-label="Filtrar">
      {opciones.map((o) => (
        <button
          key={o.v}
          onClick={() => onCambio(o.v)}
          aria-pressed={valor === o.v}
          className={`h-[34px] shrink-0 rounded-full px-4 text-[13px] font-bold transition ${
            valor === o.v ? "bg-inverso text-tinta-inversa" : "border-[1.5px] border-borde bg-superficie text-tinta-2 hover:bg-hundido"
          }`}
        >
          {o.t}
        </button>
      ))}
    </div>
  );
}

export type GrupoMes = { clave: string; titulo: string; recuerdos: Recuerdo[] };

export function ListaHistoria({ grupos, editable = false }: { grupos: GrupoMes[]; editable?: boolean }) {
  const [filtro, setFiltro] = useState<"todo" | "fotos" | TipoRecuerdo>("todo");
  const pasa = (r: Recuerdo) =>
    filtro === "todo" ? true : filtro === "fotos" ? r.fotos.length > 0 || Boolean(r.cumplemes) : r.tipo === filtro;
  const visibles = grupos.map((g) => ({ ...g, recuerdos: g.recuerdos.filter(pasa) })).filter((g) => g.recuerdos.length);

  return (
    <div className="flex flex-col gap-5">
      <Chips
        valor={filtro}
        onCambio={setFiltro}
        opciones={[
          { v: "todo", t: "Todo" },
          { v: "fotos", t: "Fotos" },
          { v: "hito", t: "Hitos" },
          { v: "medida", t: "Medidas" },
          { v: "nota", t: "Notas" },
        ]}
      />
      {visibles.length === 0 && <p className="t-small py-10 text-center">No hay recuerdos con este filtro todavía.</p>}
      {visibles.map((g) => (
        <section key={g.clave} aria-labelledby={`mes-${g.clave}`} className="flex flex-col gap-4">
          <h2 id={`mes-${g.clave}`} className="t-cap">{g.titulo}</h2>
          <ol className="relative flex flex-col gap-4 pl-7 before:absolute before:bottom-0 before:left-[9px] before:top-1.5 before:w-0.5 before:bg-salvia-suave">
            {g.recuerdos.map((r) => (
              <li key={r.id} className="relative">
                <span
                  className={`absolute -left-[26px] top-1 size-4 rounded-full border-[3px] border-lienzo ${
                    r.cumplemes ? "bg-lavanda" : r.tipo === "hito" ? "bg-mantequilla" : r.tipo === "medida" ? "bg-salvia" : "bg-durazno"
                  }`}
                  aria-hidden="true"
                />
                <TarjetaRecuerdo r={r} editable={editable} />
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}

const CATEGORIAS = [
  { v: "todos", t: "Todos" },
  { v: "motriz", t: "Motriz" },
  { v: "social", t: "Social" },
  { v: "lenguaje", t: "Lenguaje" },
  { v: "alimentacion", t: "Alimentación" },
] as const;

export function ListaHitos({ catalogo, logrados, editable }: { catalogo: HitoCatalogo[]; logrados: HitoLogrado[]; editable: boolean }) {
  const [cat, setCat] = useState<(typeof CATEGORIAS)[number]["v"]>("todos");
  const hechos = new Map(logrados.filter((l) => l.hitoId).map((l) => [l.hitoId!, l]));
  const personales = logrados.filter((l) => !l.hitoId);
  const lista = catalogo.filter((h) => cat === "todos" || h.categoria === cat);

  return (
    <div className="flex flex-col gap-5">
      <Chips valor={cat} onCambio={setCat} opciones={[...CATEGORIAS]} />
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4 lg:gap-4">
        {lista.map((h, i) => {
          const l = hechos.get(h.id);
          const rango = h.desdeMes === h.hastaMes ? `alrededor de ${h.desdeMes} meses` : `${h.desdeMes}–${h.hastaMes} meses`;
          const cuerpo = (
            <>
              {l ? (
                <Foto url={l.fotoUrl} indice={i} className="h-[90px] lg:h-[120px]" alt={h.titulo} />
              ) : (
                <div className="grid h-[90px] place-items-center rounded-[18px] bg-superficie text-lavanda lg:h-[120px]">
                  <IconoEstrella tam={32} />
                </div>
              )}
              <p className="t-h3 mt-2.5 text-[15px] leading-5">{h.titulo}</p>
              {l ? (
                <p className="t-small font-extrabold text-salvia-fuerte">✓ {fechaCorta(l.fecha)}</p>
              ) : (
                <p className="t-small">Suele ser {rango}</p>
              )}
            </>
          );
          return (
            <li key={h.id}>
              {l || !editable ? (
                <div className={l ? "tarjeta h-full p-3.5" : "h-full rounded-tarjeta border-[1.5px] border-dashed border-borde bg-hundido p-3.5"}>{cuerpo}</div>
              ) : (
                <Link
                  href={`/recuerdo/nuevo?tipo=hito&hito=${h.id}`}
                  className="block h-full rounded-tarjeta border-[1.5px] border-dashed border-borde bg-hundido p-3.5 transition hover:border-lavanda"
                  aria-label={`Registrar: ${h.titulo}`}
                >
                  {cuerpo}
                </Link>
              )}
            </li>
          );
        })}
        {cat === "todos" &&
          personales.map((l, i) => (
            <li key={`p${i}`} className="tarjeta p-3.5">
              <Foto url={l.fotoUrl} indice={i + 1} className="h-[90px] lg:h-[120px]" alt={l.titulo} />
              <p className="t-h3 mt-2.5 text-[15px] leading-5">{l.titulo}</p>
              <p className="t-small font-extrabold text-salvia-fuerte">✓ {fechaCorta(l.fecha)} · Personal</p>
            </li>
          ))}
      </ul>
    </div>
  );
}
