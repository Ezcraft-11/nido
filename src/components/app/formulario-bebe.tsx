"use client";

import { useActionState } from "react";
import { crearFamilia } from "@/acciones/familia";
import type { EstadoForm } from "@/acciones/auth";
import { Boton } from "@/components/ui/boton";
import { Aviso, Campo, Selector } from "@/components/ui/campo";

export function FormularioBebe({ hoy }: { hoy: string }) {
  const [estado, accion, pendiente] = useActionState<EstadoForm, FormData>(crearFamilia, null);
  return (
    <form action={accion} className="flex flex-col gap-5">
      <Campo etiqueta="Nombre o apodo" name="nombre" required maxLength={60} placeholder="Valentina" autoComplete="off" />
      <Campo etiqueta="Fecha de nacimiento" name="fecha" type="date" required max={hoy} />
      <div className="grid grid-cols-2 gap-3">
        <Selector etiqueta="Sexo (para las curvas OMS)" name="sexo" defaultValue="">
          <option value="">Prefiero no decir</option>
          <option value="f">Niña</option>
          <option value="m">Niño</option>
        </Selector>
        <Campo etiqueta="Tú eres su…" name="parentesco" placeholder="Mamá, papá…" maxLength={40} />
      </div>
      <fieldset className="flex flex-col gap-1.5">
        <legend className="mb-1.5 text-[13px] font-bold text-tinta-2">Peso y talla al nacer (opcional)</legend>
        <div className="grid grid-cols-2 gap-3">
          <Campo etiqueta="Peso (kg)" name="peso" inputMode="decimal" placeholder="3.2" className="[&_label]:sr-only" />
          <Campo etiqueta="Talla (cm)" name="talla" inputMode="decimal" placeholder="49" className="[&_label]:sr-only" />
        </div>
      </fieldset>
      {estado?.error && <Aviso>{estado.error}</Aviso>}
      <Boton ancho type="submit" disabled={pendiente} className="mt-2">
        {pendiente ? "Creando tu nido…" : "Crear nuestro nido"}
      </Boton>
    </form>
  );
}
