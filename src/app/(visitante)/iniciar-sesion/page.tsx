import type { Metadata } from "next";
import { Suspense } from "react";
import { BotonesSociales, FormularioEntrar, Separador } from "@/components/auth/formularios";
import { BotonIcono } from "@/components/ui/boton";
import { IconoAtras } from "@/components/ui/iconos";
import { Esqueleto } from "@/components/ui/basicos";

export const metadata: Metadata = { title: "Iniciar sesión" };

async function Formularios({ searchParams }: PageProps<"/iniciar-sesion">) {
  const sp = await searchParams;
  const siguiente = typeof sp.siguiente === "string" ? sp.siguiente : "";
  const error = typeof sp.error === "string" ? sp.error : undefined;
  return (
    <>
      <BotonesSociales siguiente={siguiente} error={error} />
      <Separador>o con tu correo</Separador>
      <FormularioEntrar siguiente={siguiente} error={error} />
    </>
  );
}

export default function IniciarSesion(props: PageProps<"/iniciar-sesion">) {
  return (
    <div className="aparecer flex flex-col gap-6">
      <BotonIcono href="/" aria-label="Regresar" className="lg:hidden"><IconoAtras /></BotonIcono>
      <div>
        <h1 className="t-h1 lg:text-[34px] lg:leading-10">Hola de nuevo</h1>
        <p className="mt-2 text-[15px] text-tinta-2">Entra para ver los recuerdos de tu familia.</p>
      </div>
      <Suspense fallback={<Esqueleto className="h-[300px]" />}>
        <Formularios {...props} />
      </Suspense>
    </div>
  );
}
