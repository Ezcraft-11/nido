import Link from "next/link";
import { Logo } from "@/components/ui/iconos";
import { Foto, SelloPrivado } from "@/components/ui/basicos";

/** Pantallas de acceso: dividida en escritorio (D01), completa en móvil. */
export default function LayoutVisitante({ children }: LayoutProps<"/">) {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden bg-durazno-suave lg:block" aria-hidden="true">
        <div className="absolute left-14 top-12"><Logo /></div>
        <div className="absolute -bottom-32 -left-20 size-[520px] rounded-full bg-superficie/55" />
        <div className="absolute left-[15%] top-[22%] w-[300px] -rotate-4 rounded-[28px] bg-superficie p-4 shadow-tarjeta">
          <Foto indice={0} className="h-[260px]" />
          <p className="t-h3 mt-3.5">Primera sonrisa</p>
          <p className="t-small">12 jul · 1 mes y 4 días</p>
        </div>
        <div className="absolute left-[46%] top-[32%] w-[280px] rotate-5 rounded-[28px] bg-superficie p-4 shadow-tarjeta">
          <Foto indice={1} className="h-[220px]" />
          <p className="t-h3 mt-3.5">¡5 meses!</p>
          <p className="t-small">8 nov · 6.9 kg · 63 cm</p>
        </div>
        <p className="t-display absolute bottom-16 left-14 max-w-[560px]">Cada pequeño momento, guardado con cariño.</p>
      </aside>

      <main className="flex min-h-dvh flex-col px-6 pb-10 pt-6 lg:items-center lg:justify-center lg:px-12">
        <div className="flex w-full max-w-[400px] flex-1 flex-col lg:flex-none">{children}</div>
        <div className="mt-8 flex flex-col items-center gap-2">
          <SelloPrivado texto="Privado por defecto · Fotos cifradas y solo para tu familia" />
          <nav className="flex gap-4 text-xs font-bold text-tinta-3">
            <Link href="/terminos" className="hover:text-tinta-2">Términos</Link>
            <Link href="/privacidad" className="hover:text-tinta-2">Privacidad</Link>
          </nav>
        </div>
      </main>
    </div>
  );
}
