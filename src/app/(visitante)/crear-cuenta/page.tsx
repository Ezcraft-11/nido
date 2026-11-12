import type { Metadata } from "next";
import { Suspense } from "react";
import { BotonesSociales, FormularioCuenta, Separador } from "@/components/auth/formularios";
import { BotonIcono } from "@/components/ui/boton";
import { IconoAtras } from "@/components/ui/iconos";
import { Esqueleto } from "@/components/ui/basicos";

export const metadata: Metadata = { title: "Crear cuenta" };

async function Formularios({ searchParams }: PageProps<"/crear-cuenta">) {
  const sp = await searchParams;
  const siguiente = typeof sp.siguiente === "string" ? sp.siguiente : "";
  return (
    <>
      <BotonesSociales textoPrefijo="Registrarme con" compacto siguiente={siguiente} />
      <Separador>o con tu correo</Separador>
      <FormularioCuenta siguiente={siguiente} />
    </>
  );
}

export default function CrearCuenta(props: PageProps<"/crear-cuenta">) {
  return (
    <div className="aparecer flex flex-col gap-6">
      <div className="flex items-center justify-between lg:hidden">
        <BotonIcono href="/" aria-label="Regresar"><IconoAtras /></BotonIcono>
        <span className="t-small font-bold">Paso 1 de 2</span>
      </div>
      <div>
        <h1 className="t-h1 lg:text-[34px] lg:leading-10">Crea tu cuenta</h1>
        <p className="mt-2 text-[15px] text-tinta-2">Tú serás quien administra el nido familiar.</p>
      </div>
      <Suspense fallback={<Esqueleto className="h-[420px]" />}>
        <Formularios {...props} />
      </Suspense>
    </div>
  );
}
