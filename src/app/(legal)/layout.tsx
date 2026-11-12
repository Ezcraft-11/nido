import Link from "next/link";
import { Logo } from "@/components/ui/iconos";
import { LEGAL, LEGAL_COMPLETO } from "@/lib/legal";

export default function LayoutLegal({ children }: LayoutProps<"/">) {
  return (
    <div className="min-h-dvh">
      <header className="border-b border-borde bg-superficie">
        <div className="mx-auto flex max-w-[760px] items-center justify-between px-5 py-4">
          <Link href="/" aria-label="Ir al inicio"><Logo tam={36} /></Link>
          <nav className="flex gap-4 text-sm font-bold text-tinta-2">
            <Link href="/terminos" className="hover:text-durazno-fuerte">Términos</Link>
            <Link href="/privacidad" className="hover:text-durazno-fuerte">Privacidad</Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-[760px] px-5 pb-20 pt-10">
        {!LEGAL_COMPLETO && (
          <p className="mb-8 rounded-campo bg-lavanda-suave px-4 py-3 text-sm font-semibold text-lavanda-fuerte">
            Plantilla pendiente: faltan los datos del responsable (nombre y correo de contacto).
          </p>
        )}
        <article className="legal">{children}</article>
        <p className="t-small mt-12">Última actualización: {LEGAL.actualizado}</p>
      </main>
    </div>
  );
}
