"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import type { EstadoForm } from "@/acciones/auth";
import { borrarCuenta } from "@/acciones/cuenta";
import { Boton, clasesBoton } from "@/components/ui/boton";
import { Aviso, Campo } from "@/components/ui/campo";

export function FormularioBorrarCuenta() {
  const [estado, accion, pendiente] = useActionState<EstadoForm, FormData>(borrarCuenta, null);
  const [texto, setTexto] = useState("");
  const listo = texto.trim().toUpperCase() === "BORRAR";
  return (
    <form action={accion} className="flex flex-col gap-4">
      <Campo
        etiqueta="Para confirmar, escribe BORRAR"
        name="confirmar"
        autoComplete="off"
        autoCapitalize="characters"
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
      />
      {estado?.error && <Aviso>{estado.error}</Aviso>}
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link href="/familia" className={`${clasesBoton("secundario")} justify-center`}>Cancelar</Link>
        <Boton type="submit" disabled={!listo || pendiente} className="disabled:opacity-50">
          {pendiente ? "Borrando…" : "Borrar mi cuenta para siempre"}
        </Boton>
      </div>
    </form>
  );
}
