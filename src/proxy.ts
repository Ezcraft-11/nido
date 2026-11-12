import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import {
  MODO_DEMO,
  RUTAS_PRIVADAS,
  RUTAS_VISITANTE,
  SUPABASE_KEY,
  SUPABASE_URL,
} from "@/lib/config";

/**
 * Refresca la sesión de Supabase en cada petición y hace redirecciones
 * optimistas. La autorización real ocurre en la capa de datos y en las
 * políticas RLS de la base de datos.
 */
export async function proxy(request: NextRequest) {
  if (MODO_DEMO) return NextResponse.next();

  let respuesta = NextResponse.next({ request });

  const supabase = createServerClient(SUPABASE_URL, SUPABASE_KEY, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(lista) {
        for (const { name, value } of lista) request.cookies.set(name, value);
        respuesta = NextResponse.next({ request });
        for (const { name, value, options } of lista) respuesta.cookies.set(name, value, options);
      },
    },
  });

  const { data } = await supabase.auth.getClaims();
  const conSesion = Boolean(data?.claims?.sub);
  const ruta = request.nextUrl.pathname;

  const redirigir = (destino: string) => {
    const url = request.nextUrl.clone();
    url.pathname = destino;
    url.search = "";
    if (destino === "/iniciar-sesion") url.searchParams.set("siguiente", ruta);
    const r = NextResponse.redirect(url);
    for (const c of respuesta.cookies.getAll()) r.cookies.set(c);
    return r;
  };

  const esPrivada = RUTAS_PRIVADAS.some((p) => ruta === p || ruta.startsWith(`${p}/`));
  if (esPrivada && !conSesion) return redirigir("/iniciar-sesion");
  if (RUTAS_VISITANTE.includes(ruta) && conSesion) return redirigir("/inicio");

  return respuesta;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
