import Link from "next/link";
import type { ComponentProps } from "react";

export type VarianteBoton = "primario" | "secundario" | "texto";

const base =
  "inline-flex items-center justify-center gap-2.5 font-extrabold transition-[transform,background-color,box-shadow] duration-150 active:scale-[0.98] disabled:opacity-60 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-durazno-suave";

const variantes: Record<VarianteBoton, string> = {
  primario: "bg-durazno-fuerte text-sobre-acento shadow-boton hover:brightness-105",
  secundario: "bg-superficie text-tinta border-[1.5px] border-borde hover:bg-hundido",
  texto: "bg-transparent text-durazno-fuerte hover:bg-durazno-suave",
};

const tamanos = {
  normal: "h-[52px] rounded-[26px] px-6 text-base",
  chico: "h-10 rounded-[20px] px-[18px] text-sm",
};

export function clasesBoton(variante: VarianteBoton = "primario", tamano: keyof typeof tamanos = "normal", ancho = false) {
  return `${base} ${variantes[variante]} ${tamanos[tamano]} ${ancho ? "w-full" : ""}`;
}

type Comun = { variante?: VarianteBoton; tamano?: keyof typeof tamanos; ancho?: boolean };

export function Boton({ variante, tamano, ancho, className = "", ...p }: ComponentProps<"button"> & Comun) {
  return <button className={`${clasesBoton(variante, tamano, ancho)} ${className}`} {...p} />;
}

export function BotonLink({ variante, tamano, ancho, className = "", ...p }: ComponentProps<typeof Link> & Comun) {
  return <Link className={`${clasesBoton(variante, tamano, ancho)} ${className}`} {...p} />;
}

/** Botón redondo de 44px (regresar, cerrar, campana). */
export function BotonIcono({ className = "", ...p }: ComponentProps<typeof Link>) {
  return (
    <Link
      className={`grid size-11 shrink-0 place-items-center rounded-full bg-superficie text-tinta shadow-suave hover:bg-hundido ${className}`}
      {...p}
    />
  );
}
