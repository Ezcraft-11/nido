"use client";

import { cambiarRol } from "@/acciones/familia";
import { etiquetaRol } from "@/components/ui/basicos";
import type { Rol } from "@/lib/tipos";

/** Selector de rol que se guarda al cambiarlo (solo lo ve el admin). */
export function RolMiembro({ userId, nombre, rol, bloqueado }: { userId: string; nombre: string; rol: Rol; bloqueado: boolean }) {
  return (
    <form action={cambiarRol}>
      <input type="hidden" name="user_id" value={userId} />
      <label className="sr-only" htmlFor={`rol-${userId}`}>Rol de {nombre}</label>
      <select
        id={`rol-${userId}`}
        name="rol"
        defaultValue={rol}
        disabled={bloqueado}
        title={bloqueado ? "El nido necesita al menos un Admin" : undefined}
        onChange={(e) => e.currentTarget.form?.requestSubmit()}
        className="h-9 rounded-full border-[1.5px] border-borde bg-superficie px-3 text-[13px] font-extrabold text-tinta disabled:opacity-60"
      >
        {(Object.keys(etiquetaRol) as Rol[]).map((r) => (
          <option key={r} value={r}>{etiquetaRol[r].texto}</option>
        ))}
      </select>
    </form>
  );
}
