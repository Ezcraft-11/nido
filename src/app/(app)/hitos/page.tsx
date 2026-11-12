import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ListaHitos } from "@/components/app/listas";
import { Esqueleto, Progreso } from "@/components/ui/basicos";
import { BotonLink } from "@/components/ui/boton";
import { IconoEstrella, IconoMas } from "@/components/ui/iconos";
import { obtenerHitos } from "@/lib/datos";
import { edadExacta, hoyISO } from "@/lib/edad";

export const metadata: Metadata = { title: "Hitos" };

async function Contenido() {
  const { ctx, catalogo, logrados } = await obtenerHitos();
  const edad = edadExacta(ctx.bebe.fechaNacimiento, hoyISO());
  const hechos = new Set(logrados.map((l) => l.hitoId));
  const primerAnio = catalogo.filter((h) => h.desdeMes <= 12);
  const logradosAnio = primerAnio.filter((h) => hechos.has(h.id)).length;
  const paraSuEdad = catalogo
    .filter((h) => !hechos.has(h.id) && h.desdeMes <= edad.meses + 1 && h.hastaMes >= edad.meses)
    .slice(0, 4);
  const editable = ctx.rol !== "lector";

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_300px] lg:items-start">
      <div className="flex flex-col gap-5">
        <section className="tarjeta flex flex-col gap-3 p-5 lg:flex-row lg:items-center lg:gap-8 lg:px-7">
          <div className="lg:w-44">
            <p className="t-cap">Primer año</p>
            <p className="t-h1">{logradosAnio} <span className="font-sans text-[15px] font-normal text-tinta-2">de {primerAnio.length}</span></p>
          </div>
          <div className="flex-1">
            <Progreso valor={primerAnio.length ? logradosAnio / primerAnio.length : 0} color="bg-mantequilla" alto={12} />
            <p className="t-small mt-2.5">Cada bebé tiene su ritmo. Esto es una guía, no un examen 💛</p>
          </div>
        </section>
        <ListaHitos catalogo={catalogo} logrados={logrados} editable={editable} />
      </div>

      <aside className="flex flex-col gap-4">
        {paraSuEdad.length > 0 && (
          <section className="rounded-tarjeta bg-lavanda-suave p-5">
            <h2 className="t-cap text-lavanda-fuerte">Para su edad · {edad.meses}–{edad.meses + 1} meses</h2>
            <ul className="mt-3.5 flex flex-col gap-3">
              {paraSuEdad.map((h) => (
                <li key={h.id}>
                  <Link href={editable ? `/recuerdo/nuevo?tipo=hito&hito=${h.id}` : "/hitos"} className="flex items-center gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-superficie text-lavanda-fuerte">
                      <IconoEstrella tam={18} fill="currentColor" />
                    </span>
                    <span className="text-[15px]">{h.titulo}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        {editable && (
          <BotonLink href="/recuerdo/nuevo?tipo=hito" variante="secundario" ancho>
            <IconoMas tam={18} /> Hito personalizado
          </BotonLink>
        )}
      </aside>
    </div>
  );
}

export default function Hitos() {
  return (
    <div className="aparecer flex flex-col gap-5">
      <header>
        <h1 className="t-h1 lg:text-[32px] lg:leading-[38px]">Hitos</h1>
        <p className="mt-1 hidden text-[15px] text-tinta-2 lg:block">Cada bebé tiene su ritmo. Esto es una guía, no un examen.</p>
      </header>
      <Suspense fallback={<div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{[0, 1, 2, 3, 4, 5].map((i) => <Esqueleto key={i} className="h-[190px]" />)}</div>}>
        <Contenido />
      </Suspense>
    </div>
  );
}
