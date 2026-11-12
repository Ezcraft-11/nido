import { NextResponse, type NextRequest } from "next/server";
import { MODO_DEMO } from "@/lib/config";
import { crearClienteServidor } from "@/lib/supabase/server";

/**
 * Destino de los enlaces de Supabase (confirmar correo, recuperar contraseña)
 * y del regreso de Google/Apple. Intercambia el código por una sesión.
 */
export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const codigo = url.searchParams.get("code");
  const sig = url.searchParams.get("siguiente") ?? "/inicio";
  const destino = sig.startsWith("/") && !sig.startsWith("//") ? sig : "/inicio";

  if (MODO_DEMO) return NextResponse.redirect(new URL(destino, url.origin));

  if (codigo) {
    const supabase = await crearClienteServidor();
    const { error } = await supabase.auth.exchangeCodeForSession(codigo);
    if (!error) return NextResponse.redirect(new URL(destino, url.origin));
  }
  return NextResponse.redirect(new URL("/iniciar-sesion?error=enlace", url.origin));
}
