import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { FormularioBebe } from "@/components/app/formulario-bebe";
import { Esqueleto, SelloPrivado } from "@/components/ui/basicos";
import { IconoCamara, Logo } from "@/components/ui/iconos";
import { hoyISO } from "@/lib/edad";
import { obtenerUsuario, tieneFamilia } from "@/lib/datos";

export const metadata: Metadata = { title: "Cuéntanos de tu bebé" };

async function Contenido() {
  const usuario = await obtenerUsuario();
  if (!usuario) redirect("/iniciar-sesion");
  if (await tieneFamilia()) redirect("/inicio");
  return (
    <>
      <div>
        <p className="t-small">Hola, {usuario.nombre} 👋</p>
        <h1 className="t-h1 mt-1">Cuéntanos de tu bebé</h1>
        <p className="mt-2 text-[15px] text-tinta-2">Con esto calculamos su edad exacta y te avisamos de cada cumplemes.</p>
      </div>
      <FormularioBebe hoy={hoyISO()} />
    </>
  );
}

export default function Onboarding() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-[480px] flex-col gap-6 px-6 pb-10 pt-8">
      <div className="flex items-center justify-between">
        <Logo tam={36} />
        <span className="t-small font-bold">Paso 2 de 2</span>
      </div>
      <div className="flex gap-2" aria-hidden="true">
        <span className="h-2 flex-1 rounded-full bg-durazno" />
        <span className="h-2 flex-1 rounded-full bg-durazno" />
      </div>
      <div className="mx-auto grid size-28 place-items-center rounded-full border-4 border-superficie foto-3 text-sobre-acento shadow-tarjeta" aria-hidden="true">
        <IconoCamara tam={36} />
      </div>
      <Suspense fallback={<Esqueleto className="h-[520px]" />}>
        <Contenido />
      </Suspense>
      <div className="mt-auto flex justify-center"><SelloPrivado /></div>
    </main>
  );
}
