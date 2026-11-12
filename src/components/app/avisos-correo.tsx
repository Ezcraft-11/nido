"use client";

import { useActionState } from "react";
import { cambiarAvisos, darDeBaja, enviarPrueba } from "@/acciones/avisos";
import type { EstadoForm } from "@/acciones/auth";
import { Boton } from "@/components/ui/boton";
import { Aviso } from "@/components/ui/campo";
import { IconoCampana } from "@/components/ui/iconos";

/** Tarjeta en Familia: interruptor de avisos + correo de prueba. */
export function AvisosCorreo({ activos }: { activos: boolean }) {
  const [estado, accionPrueba, enviando] = useActionState<EstadoForm, FormData>(enviarPrueba, null);
  return (
    <section className="tarjeta p-5" aria-labelledby="avisos">
      <div className="flex items-start gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-mantequilla-suave text-mantequilla-texto">
          <IconoCampana />
        </span>
        <div className="min-w-0 flex-1">
          <h2 id="avisos" className="t-h3 text-[15px]">Avisos de cumplemes</h2>
          <p className="t-small mt-1">Te escribimos un día antes y el mismo día de cada cumplemes, por la mañana.</p>
        </div>
      </div>
      <form action={cambiarAvisos} className="mt-4">
        <input type="hidden" name="activar" value={activos ? "no" : "si"} />
        <button
          role="switch"
          aria-checked={activos}
          className="flex w-full items-center justify-between gap-3 rounded-[16px] bg-hundido px-4 py-3 text-left text-sm font-bold"
        >
          <span>Recibir avisos por correo</span>
          <span className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${activos ? "bg-salvia-fuerte" : "bg-borde"}`}>
            <span className={`absolute top-1 size-5 rounded-full bg-superficie shadow-suave transition-all ${activos ? "left-6" : "left-1"}`} />
          </span>
        </button>
      </form>
      {activos && (
        <form action={accionPrueba} className="mt-3 flex flex-col gap-3">
          <Boton variante="texto" tamano="chico" type="submit" disabled={enviando} className="self-start">
            {enviando ? "Enviando…" : "Enviarme un correo de prueba"}
          </Boton>
          {estado?.error && <Aviso>{estado.error}</Aviso>}
          {estado?.exito && <Aviso tipo="exito">{estado.exito}</Aviso>}
        </form>
      )}
    </section>
  );
}

/** Página de baja: confirma con un botón (los lectores de correo no la activan solos). */
export function FormularioBaja({ token }: { token: string }) {
  const [estado, accion, pendiente] = useActionState<EstadoForm, FormData>(darDeBaja, null);
  if (estado?.exito) {
    return (
      <div className="flex flex-col gap-3 text-center">
        <h1 className="t-h1">Listo, ya no te escribiremos</h1>
        <p className="text-[15px] text-tinta-2">Puedes volver a activar los avisos cuando quieras desde la pantalla Familia.</p>
      </div>
    );
  }
  return (
    <form action={accion} className="flex flex-col gap-4 text-center">
      <input type="hidden" name="t" value={token} />
      <h1 className="t-h1">¿Dejar de recibir avisos?</h1>
      <p className="text-[15px] text-tinta-2">Ya no te mandaremos correos de cumplemes. Tus recuerdos siguen intactos.</p>
      {estado?.error && <Aviso>{estado.error}</Aviso>}
      <Boton ancho type="submit" disabled={pendiente}>{pendiente ? "Guardando…" : "Sí, dejar de recibirlos"}</Boton>
    </form>
  );
}
