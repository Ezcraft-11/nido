"use client";

import { useActionState } from "react";
import { guardarBebe } from "@/acciones/bebes";
import { crearFamilia } from "@/acciones/familia";
import type { EstadoForm } from "@/acciones/auth";
import { Boton } from "@/components/ui/boton";
import { Aviso, Campo, Selector } from "@/components/ui/campo";

type BebeInicial = {
  id: string;
  nombre: string;
  fechaNacimiento: string;
  sexo: "f" | "m" | null;
  pesoNacerKg: number | null;
  tallaNacerCm: number | null;
};

/**
 * - onboarding: crea el nido con su primer bebé.
 * - nuevo: agrega otro bebé al nido.
 * - editar: corrige los datos de un bebé.
 */
export function FormularioBebe({ hoy, modo = "onboarding", bebe }: { hoy: string; modo?: "onboarding" | "nuevo" | "editar"; bebe?: BebeInicial }) {
  const [estado, accion, pendiente] = useActionState<EstadoForm, FormData>(modo === "onboarding" ? crearFamilia : guardarBebe, null);
  const boton =
    modo === "onboarding"
      ? pendiente ? "Creando tu nido…" : "Crear nuestro nido"
      : modo === "nuevo"
        ? pendiente ? "Agregando…" : "Agregar al nido"
        : pendiente ? "Guardando…" : "Guardar cambios";
  return (
    <form action={accion} className="flex flex-col gap-5">
      {bebe && <input type="hidden" name="id" value={bebe.id} />}
      <Campo etiqueta="Nombre o apodo" name="nombre" required maxLength={60} placeholder="Valentina" autoComplete="off" defaultValue={bebe?.nombre} />
      <Campo etiqueta="Fecha de nacimiento" name="fecha" type="date" required max={hoy} defaultValue={bebe?.fechaNacimiento} />
      <div className={modo === "onboarding" ? "grid grid-cols-2 gap-3" : "grid gap-3"}>
        <Selector etiqueta="Sexo (para las curvas OMS)" name="sexo" defaultValue={bebe?.sexo ?? ""}>
          <option value="">Prefiero no decir</option>
          <option value="f">Niña</option>
          <option value="m">Niño</option>
        </Selector>
        {modo === "onboarding" && <Campo etiqueta="Tú eres su…" name="parentesco" placeholder="Mamá, papá…" maxLength={40} />}
      </div>
      <fieldset className="flex flex-col gap-1.5">
        <legend className="mb-1.5 text-[13px] font-bold text-tinta-2">Peso y talla al nacer (opcional)</legend>
        <div className="grid grid-cols-2 gap-3">
          <Campo etiqueta="Peso (kg)" name="peso" inputMode="decimal" placeholder="3.2" defaultValue={bebe?.pesoNacerKg ?? undefined} className="[&_label]:sr-only" />
          <Campo etiqueta="Talla (cm)" name="talla" inputMode="decimal" placeholder="49" defaultValue={bebe?.tallaNacerCm ?? undefined} className="[&_label]:sr-only" />
        </div>
      </fieldset>
      {estado?.error && <Aviso>{estado.error}</Aviso>}
      <Boton ancho type="submit" disabled={pendiente} className="mt-2">
        {boton}
      </Boton>
    </form>
  );
}
