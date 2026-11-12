import type { Metadata } from "next";
import { FormularioRecuperar } from "@/components/auth/formularios";
import { BotonIcono } from "@/components/ui/boton";
import { IconoAtras } from "@/components/ui/iconos";

export const metadata: Metadata = { title: "Recuperar contraseña" };

export default function Recuperar() {
  return (
    <div className="aparecer flex flex-col gap-6">
      <BotonIcono href="/iniciar-sesion" aria-label="Regresar"><IconoAtras /></BotonIcono>
      <div>
        <h1 className="t-h1">¿Olvidaste tu contraseña?</h1>
        <p className="mt-2 text-[15px] text-tinta-2">Te enviaremos un enlace para crear una nueva.</p>
      </div>
      <FormularioRecuperar />
    </div>
  );
}
