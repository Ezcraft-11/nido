"use client";

import { useFormStatus } from "react-dom";

function Boton({ texto, pendiente, className }: { texto: string; pendiente: string; className: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={className}>
      {pending ? pendiente : texto}
    </button>
  );
}

/** Formulario de un botón que pide confirmación antes de enviar (borrar, salir…). */
export function BotonConfirmar({
  accion,
  campos = {},
  texto,
  pendiente = "Un momento…",
  pregunta,
  className = "text-sm font-extrabold text-durazno-fuerte hover:underline",
}: {
  accion: (fd: FormData) => void | Promise<void>;
  campos?: Record<string, string>;
  texto: string;
  pendiente?: string;
  pregunta: string;
  className?: string;
}) {
  return (
    <form
      action={accion}
      onSubmit={(e) => {
        if (!window.confirm(pregunta)) e.preventDefault();
      }}
    >
      {Object.entries(campos).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      <Boton texto={texto} pendiente={pendiente} className={className} />
    </form>
  );
}
