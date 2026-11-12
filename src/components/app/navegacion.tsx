"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  IconoCrecimiento,
  IconoEstrella,
  IconoFamilia,
  IconoHistoria,
  IconoInicio,
  IconoMas,
} from "@/components/ui/iconos";

const SECCIONES = [
  { href: "/inicio", texto: "Inicio", corto: "Inicio", Icono: IconoInicio },
  { href: "/historia", texto: "Su historia", corto: "Historia", Icono: IconoHistoria },
  { href: "/hitos", texto: "Hitos", corto: "Hitos", Icono: IconoEstrella },
  { href: "/crecimiento", texto: "Crecimiento", corto: "Crecer", Icono: IconoCrecimiento },
  { href: "/familia", texto: "Familia", corto: "Familia", Icono: IconoFamilia },
] as const;

function useActiva() {
  const ruta = usePathname();
  return (href: string) => ruta === href || ruta.startsWith(`${href}/`);
}

/** Menú lateral (escritorio). */
export function NavLateral() {
  const activa = useActiva();
  return (
    <nav aria-label="Secciones" className="flex flex-col gap-1.5">
      {SECCIONES.map(({ href, texto, Icono }) => {
        const on = activa(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={on ? "page" : undefined}
            className={`flex h-[46px] items-center gap-3 rounded-[14px] px-3.5 text-[15px] font-bold transition-colors ${
              on ? "bg-durazno-suave text-durazno-fuerte" : "text-tinta-2 hover:bg-hundido"
            }`}
          >
            <Icono />
            {texto}
          </Link>
        );
      })}
    </nav>
  );
}

/** Barra de pestañas inferior (móvil) con botón flotante para crear recuerdo. */
export function BarraPestanas() {
  const activa = useActiva();
  const pestanas = [SECCIONES[0], SECCIONES[1], null, SECCIONES[2], SECCIONES[4]];
  return (
    <nav
      aria-label="Secciones"
      className="fixed inset-x-4 bottom-[max(16px,env(safe-area-inset-bottom))] z-30 flex h-[72px] items-center justify-around rounded-full bg-superficie px-3 shadow-[0_10px_30px_rgb(61_58_71/0.12)] lg:hidden"
    >
      {pestanas.map((s) =>
        s === null ? (
          <Link
            key="nuevo"
            href="/recuerdo/nuevo"
            aria-label="Nuevo recuerdo"
            className="-mt-7 grid size-14 place-items-center rounded-full bg-durazno-fuerte text-sobre-acento shadow-[0_8px_18px_rgb(201_119_106/0.4)] active:scale-95"
          >
            <IconoMas tam={26} strokeWidth={2.6} />
          </Link>
        ) : (
          <Link
            key={s.href}
            href={s.href}
            aria-current={activa(s.href) ? "page" : undefined}
            className={`flex w-14 flex-col items-center gap-0.5 text-[11px] font-bold ${activa(s.href) ? "text-durazno-fuerte" : "text-tinta-3"}`}
          >
            <s.Icono tam={24} fill={activa(s.href) ? "var(--marca-durazno-suave)" : "none"} />
            {s.corto}
          </Link>
        ),
      )}
    </nav>
  );
}
