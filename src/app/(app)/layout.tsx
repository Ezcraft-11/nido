import Link from "next/link";
import { Suspense } from "react";
import { cerrarSesion } from "@/acciones/auth";
import { CambiarBebe } from "@/components/app/cambiar-bebe";
import { BarraPestanas, NavLateral } from "@/components/app/navegacion";
import { Avatar, Esqueleto } from "@/components/ui/basicos";
import { IconoCandado, IconoSalir, Logo } from "@/components/ui/iconos";
import { MODO_DEMO } from "@/lib/config";
import { edadExacta, hoyISO, textoEdad } from "@/lib/edad";
import { obtenerContexto } from "@/lib/datos";

async function TarjetaBebe() {
  const { bebe, bebes } = await obtenerContexto();
  const edad = textoEdad(edadExacta(bebe.fechaNacimiento, hoyISO()));
  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-center gap-3 rounded-[18px] bg-lienzo p-3">
        <Avatar nombre={bebe.nombre} url={bebe.fotoUrl} tam={40} indice={2} />
        <div className="min-w-0">
          <p className="t-h3 truncate text-[15px]">{bebe.nombre}</p>
          <p className="t-small truncate">{edad}</p>
        </div>
      </div>
      <CambiarBebe bebes={bebes} activo={bebe.id} className="px-1" />
    </div>
  );
}

export default function LayoutApp({ children }: LayoutProps<"/">) {
  return (
    <div className="min-h-dvh lg:pl-[260px]">
      <aside className="fixed inset-y-0 left-0 hidden w-[260px] flex-col gap-1.5 border-r border-borde bg-superficie px-5 py-8 lg:flex">
        <div className="px-1.5 pb-7"><Logo tam={40} /></div>
        <div className="mb-4">
          <Suspense fallback={<Esqueleto className="h-16 rounded-[18px]" />}>
            <TarjetaBebe />
          </Suspense>
        </div>
        <Suspense fallback={<div className="h-[260px]" />}>
          <NavLateral />
        </Suspense>
        <div className="flex-1" />
        <div className="rounded-tarjeta bg-salvia-suave p-4">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold text-salvia-fuerte">
            <IconoCandado tam={14} strokeWidth={2.4} /> Nido privado
          </p>
          <p className="t-small mt-1.5">Solo tu familia ve lo que guardas aquí.</p>
        </div>
        <form action={cerrarSesion}>
          <button className="mt-2 flex h-11 w-full items-center gap-3 rounded-[14px] px-3.5 text-sm font-bold text-tinta-3 hover:bg-hundido hover:text-tinta-2">
            <IconoSalir tam={18} /> Cerrar sesión
          </button>
        </form>
        <nav className="flex gap-3 px-3.5 text-xs font-bold text-tinta-3">
          <Link href="/terminos" className="hover:text-tinta-2">Términos</Link>
          <Link href="/privacidad" className="hover:text-tinta-2">Privacidad</Link>
        </nav>
      </aside>

      {MODO_DEMO && (
        <p className="bg-lavanda-suave px-4 py-2 text-center text-xs font-bold text-lavanda-fuerte">
          Modo demo · Datos de ejemplo. Configura Supabase en <code>.env.local</code> para guardar de verdad.
        </p>
      )}

      <main className="mx-auto max-w-[1180px] px-5 pb-36 pt-6 lg:px-12 lg:pb-12 lg:pt-9">{children}</main>
      <Suspense fallback={null}>
        <BarraPestanas />
      </Suspense>
    </div>
  );
}
