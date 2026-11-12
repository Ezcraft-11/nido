import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { FormularioBebe } from "@/components/app/formulario-bebe";
import { Esqueleto } from "@/components/ui/basicos";
import { obtenerContexto } from "@/lib/datos";
import { hoyISO } from "@/lib/edad";

export const metadata: Metadata = { title: "Agregar bebé" };

async function Contenido() {
  const ctx = await obtenerContexto();
  if (ctx.rol === "lector") redirect("/familia");
  return <FormularioBebe hoy={hoyISO()} modo="nuevo" />;
}

export default function NuevoBebe() {
  return (
    <div className="aparecer mx-auto flex max-w-[520px] flex-col gap-5">
      <header>
        <h1 className="t-h1">Agregar bebé</h1>
        <p className="mt-1 text-[15px] text-tinta-2">Tendrá su propia historia, hitos y curva de crecimiento dentro del mismo nido.</p>
      </header>
      <Suspense fallback={<Esqueleto className="h-[420px]" />}>
        <Contenido />
      </Suspense>
    </div>
  );
}
