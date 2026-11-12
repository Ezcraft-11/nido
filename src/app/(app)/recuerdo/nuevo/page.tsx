import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { FormularioRecuerdo } from "@/components/app/formulario-recuerdo";
import { Esqueleto } from "@/components/ui/basicos";
import { BotonIcono } from "@/components/ui/boton";
import { IconoCerrar } from "@/components/ui/iconos";
import { obtenerHitos } from "@/lib/datos";
import { hoyISO } from "@/lib/edad";
import type { TipoRecuerdo } from "@/lib/tipos";

export const metadata: Metadata = { title: "Nuevo recuerdo" };

const TIPOS: TipoRecuerdo[] = ["momento", "hito", "medida", "nota"];

async function Contenido({ searchParams }: PageProps<"/recuerdo/nuevo">) {
  const [{ ctx, catalogo, logrados }, sp] = await Promise.all([obtenerHitos(), searchParams]);
  if (ctx.rol === "lector") redirect("/inicio");

  const tipoParam = typeof sp.tipo === "string" ? sp.tipo : "";
  const hitoParam = typeof sp.hito === "string" ? sp.hito : null;
  const cumplemes = typeof sp.cumplemes === "string" ? Number(sp.cumplemes) || null : null;
  const hecho = new Set(logrados.map((l) => l.hitoId));
  const hito = hitoParam && catalogo.some((h) => h.id === hitoParam) ? hitoParam : null;

  const tituloInicial = cumplemes
    ? `¡${cumplemes % 12 === 0 ? `${cumplemes / 12} ${cumplemes === 12 ? "año" : "años"}` : `${cumplemes} ${cumplemes === 1 ? "mes" : "meses"}`}, ${ctx.bebe.nombre}!`
    : hito
      ? (catalogo.find((h) => h.id === hito)?.titulo ?? "")
      : "";

  return (
    <FormularioRecuerdo
      familiaId={ctx.familiaId}
      bebeId={ctx.bebe.id}
      rol={ctx.rol}
      hoy={hoyISO()}
      nacimiento={ctx.bebe.fechaNacimiento}
      catalogo={catalogo.filter((h) => !hecho.has(h.id) || h.id === hito)}
      inicial={{
        tipo: TIPOS.includes(tipoParam as TipoRecuerdo) ? (tipoParam as TipoRecuerdo) : hito ? "hito" : "momento",
        hito,
        cumplemes,
        titulo: tituloInicial,
      }}
    />
  );
}

export default function NuevoRecuerdo(props: PageProps<"/recuerdo/nuevo">) {
  return (
    <div className="aparecer mx-auto max-w-[880px] lg:pt-4">
      <div className="lg:rounded-[32px] lg:bg-superficie lg:p-7 lg:shadow-tarjeta">
        <header className="mb-6 flex items-center justify-between">
          <h1 className="t-h2">Nuevo recuerdo</h1>
          <BotonIcono href="/inicio" aria-label="Cerrar" className="lg:bg-hundido lg:shadow-none"><IconoCerrar /></BotonIcono>
        </header>
        <Suspense fallback={<Esqueleto className="h-[460px]" />}>
          <Contenido {...props} />
        </Suspense>
      </div>
    </div>
  );
}
