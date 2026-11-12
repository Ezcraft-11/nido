import type { ReactNode } from "react";
import type { Rol, TipoRecuerdo } from "@/lib/tipos";
import { IconoCandado } from "./iconos";

export type ColorEtiqueta = "durazno" | "salvia" | "lavanda" | "mantequilla" | "neutra";

const coloresEtiqueta: Record<ColorEtiqueta, string> = {
  durazno: "bg-durazno-suave text-durazno-fuerte",
  salvia: "bg-salvia-suave text-salvia-fuerte",
  lavanda: "bg-lavanda-suave text-lavanda-fuerte",
  mantequilla: "bg-mantequilla-suave text-mantequilla-texto",
  neutra: "bg-superficie text-tinta-2 border-[1.5px] border-borde",
};

export function Etiqueta({ color = "neutra", children, className = "" }: { color?: ColorEtiqueta; children: ReactNode; className?: string }) {
  return (
    <span className={`inline-flex h-[30px] shrink-0 items-center gap-1.5 rounded-full px-3 text-[13px] font-bold ${coloresEtiqueta[color]} ${className}`}>
      {children}
    </span>
  );
}

export const etiquetaTipo: Record<TipoRecuerdo, { texto: string; color: ColorEtiqueta }> = {
  momento: { texto: "Momento", color: "durazno" },
  hito: { texto: "Hito", color: "mantequilla" },
  medida: { texto: "Crecimiento", color: "salvia" },
  nota: { texto: "Nota", color: "neutra" },
};

export const etiquetaRol: Record<Rol, { texto: string; color: ColorEtiqueta; descripcion: string }> = {
  admin: { texto: "Admin", color: "durazno", descripcion: "Todo, incluido invitar y quitar miembros" },
  editor: { texto: "Editor", color: "salvia", descripcion: "Agregar y editar recuerdos" },
  lector: { texto: "Lector", color: "neutra", descripcion: "Ver los recuerdos de la familia" },
};

const coloresAvatar = ["bg-durazno", "bg-salvia", "bg-lavanda", "bg-mantequilla"];

export function Avatar({ nombre, tam = 40, url, indice = 0 }: { nombre: string; tam?: number; url?: string | null; indice?: number }) {
  if (url) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- URL firmada temporal de Storage
      <img src={url} alt="" width={tam} height={tam} className="shrink-0 rounded-full border-2 border-superficie object-cover" style={{ width: tam, height: tam }} />
    );
  }
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-full font-extrabold text-sobre-acento ${coloresAvatar[indice % coloresAvatar.length]}`}
      style={{ width: tam, height: tam, fontSize: tam * 0.38 }}
      aria-hidden="true"
    >
      {nombre.trim()[0]?.toUpperCase() ?? "?"}
    </span>
  );
}

/** Foto real o un degradado pastel como marcador. */
export function Foto({ url, indice = 0, className = "", children, alt = "" }: { url?: string | null; indice?: number; className?: string; children?: ReactNode; alt?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-[18px] ${url ? "bg-hundido" : `foto-${(indice % 4) + 1}`} ${className}`}>
      {url && (
        // eslint-disable-next-line @next/next/no-img-element -- URL firmada temporal de Storage
        <img src={url} alt={alt} className="absolute inset-0 size-full object-cover" loading="lazy" />
      )}
      {children}
    </div>
  );
}

export function Progreso({ valor, color = "bg-salvia", alto = 8 }: { valor: number; color?: string; alto?: number }) {
  const pct = Math.max(0, Math.min(100, valor * 100));
  return (
    <div className="overflow-hidden rounded-full bg-hundido" style={{ height: alto }} role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
      <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function SelloPrivado({ texto = "Privado por defecto · Solo tu familia" }: { texto?: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-salvia-fuerte">
      <IconoCandado tam={14} strokeWidth={2.4} />
      {texto}
    </span>
  );
}

export function Esqueleto({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-tarjeta bg-hundido ${className}`} />;
}
