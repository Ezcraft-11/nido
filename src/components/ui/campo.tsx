import type { ComponentProps, ReactNode } from "react";

const entrada =
  "w-full rounded-campo border-[1.5px] border-borde bg-superficie px-4 text-[15px] text-tinta placeholder:text-tinta-3 outline-none transition focus:border-durazno focus:ring-4 focus:ring-durazno-suave aria-[invalid=true]:border-durazno-fuerte";

type Envoltura = { etiqueta: string; ayuda?: ReactNode; error?: string; className?: string };

function Envoltorio({ etiqueta, ayuda, error, className = "", id, children }: Envoltura & { id: string; children: ReactNode }) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label htmlFor={id} className="text-[13px] font-bold text-tinta-2">
        {etiqueta}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-[13px] font-semibold text-durazno-fuerte">
          {error}
        </p>
      ) : ayuda ? (
        <div className="t-small">{ayuda}</div>
      ) : null}
    </div>
  );
}

export function Campo({ etiqueta, ayuda, error, className, id, name, ...p }: ComponentProps<"input"> & Envoltura) {
  const cid = id ?? name ?? etiqueta;
  return (
    <Envoltorio etiqueta={etiqueta} ayuda={ayuda} error={error} className={className} id={cid}>
      <input
        id={cid}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${cid}-error` : undefined}
        className={`${entrada} h-[52px]`}
        {...p}
      />
    </Envoltorio>
  );
}

export function AreaTexto({ etiqueta, ayuda, error, className, id, name, ...p }: ComponentProps<"textarea"> & Envoltura) {
  const cid = id ?? name ?? etiqueta;
  return (
    <Envoltorio etiqueta={etiqueta} ayuda={ayuda} error={error} className={className} id={cid}>
      <textarea id={cid} name={name} className={`${entrada} min-h-24 resize-y py-3.5`} {...p} />
    </Envoltorio>
  );
}

export function Selector({ etiqueta, ayuda, error, className, id, name, children, ...p }: ComponentProps<"select"> & Envoltura) {
  const cid = id ?? name ?? etiqueta;
  return (
    <Envoltorio etiqueta={etiqueta} ayuda={ayuda} error={error} className={className} id={cid}>
      <select id={cid} name={name} className={`${entrada} h-[52px] appearance-none`} {...p}>
        {children}
      </select>
    </Envoltorio>
  );
}

/** Mensaje de error o éxito de un formulario. */
export function Aviso({ tipo = "error", children }: { tipo?: "error" | "exito" | "info"; children: ReactNode }) {
  const estilos = {
    error: "bg-durazno-suave text-durazno-fuerte",
    exito: "bg-salvia-suave text-salvia-fuerte",
    info: "bg-lavanda-suave text-lavanda-fuerte",
  };
  return (
    <p role={tipo === "error" ? "alert" : "status"} className={`rounded-campo px-4 py-3 text-sm font-semibold ${estilos[tipo]}`}>
      {children}
    </p>
  );
}
