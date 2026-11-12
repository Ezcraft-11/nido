"use client";

import { useActionState, useState } from "react";
import { invitar, type EstadoInvitacion } from "@/acciones/familia";
import { Boton } from "@/components/ui/boton";
import { Aviso, Campo, Selector } from "@/components/ui/campo";
import { IconoCheck, IconoCopiar } from "@/components/ui/iconos";

export function FormularioInvitar() {
  const [estado, accion, pendiente] = useActionState<EstadoInvitacion, FormData>(invitar, null);
  const [copiado, setCopiado] = useState(false);

  async function copiar(enlace: string) {
    try {
      await navigator.clipboard.writeText(enlace);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      /* el usuario puede seleccionar el texto a mano */
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <form action={accion} className="grid gap-3 lg:grid-cols-[1fr_170px_150px] lg:items-end">
        <Campo etiqueta="Correo electrónico" name="email" type="email" required placeholder="nombre@correo.com" />
        <Selector etiqueta="Rol" name="rol" defaultValue="lector">
          <option value="lector">Lector</option>
          <option value="editor">Editor</option>
          <option value="admin">Admin</option>
        </Selector>
        <Campo etiqueta="Parentesco" name="parentesco" placeholder="Abuela, tío…" maxLength={40} />
        <Boton type="submit" disabled={pendiente} ancho className="lg:col-span-3">
          {pendiente ? "Creando invitación…" : "Crear invitación"}
        </Boton>
      </form>
      {estado?.error && <Aviso>{estado.error}</Aviso>}
      {estado?.enlace && (
        <div className="flex flex-col gap-2 rounded-campo bg-salvia-suave p-4">
          <p className="text-sm font-bold text-salvia-fuerte">
            Invitación lista para {estado.email}. Compártele este enlace (vence en 7 días):
          </p>
          <div className="flex items-center gap-2">
            <code className="min-w-0 flex-1 truncate rounded-xl bg-superficie px-3 py-2.5 text-[13px]">{estado.enlace}</code>
            <button
              type="button"
              onClick={() => copiar(estado.enlace!)}
              className="grid size-10 shrink-0 place-items-center rounded-xl bg-superficie text-salvia-fuerte"
              aria-label="Copiar enlace"
            >
              {copiado ? <IconoCheck tam={18} /> : <IconoCopiar tam={18} />}
            </button>
          </div>
          <a
            href={`https://wa.me/?text=${encodeURIComponent(`Te invito a nuestro nido familiar 💛 ${estado.enlace}`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[13px] font-extrabold text-salvia-fuerte underline-offset-2 hover:underline"
          >
            Enviar por WhatsApp
          </a>
        </div>
      )}
    </div>
  );
}
