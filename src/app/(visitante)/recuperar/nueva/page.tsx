import type { Metadata } from "next";
import { FormularioNuevaContrasena } from "@/components/auth/formularios";

export const metadata: Metadata = { title: "Nueva contraseña" };

export default function NuevaContrasena() {
  return (
    <div className="aparecer flex flex-col gap-6 pt-6">
      <div>
        <h1 className="t-h1">Crea una nueva contraseña</h1>
        <p className="mt-2 text-[15px] text-tinta-2">Usa al menos 8 caracteres. Al guardar, entrarás directo a tu nido.</p>
      </div>
      <FormularioNuevaContrasena />
    </div>
  );
}
