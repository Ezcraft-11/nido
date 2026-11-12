"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { MODO_DEMO, PROVEEDORES_OAUTH } from "@/lib/config";
import { crearClienteServidor } from "@/lib/supabase/server";

export type EstadoForm = { error?: string; exito?: string } | null;

/** Solo permite redirigir a rutas internas (evita redirecciones abiertas). */
function destinoSeguro(valor: FormDataEntryValue | null, porDefecto = "/inicio") {
  const s = typeof valor === "string" ? valor : "";
  return s.startsWith("/") && !s.startsWith("//") && !s.startsWith("/\\") ? s : porDefecto;
}

async function origen() {
  if (process.env.NEXT_PUBLIC_SITIO_URL) return process.env.NEXT_PUBLIC_SITIO_URL.replace(/\/$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

const texto = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

type ErrorAuth = { message: string; code?: string; status?: number; name?: string };

function traducirError(error: ErrorAuth, donde: string) {
  const c = error.code ?? "";
  const m = error.message.toLowerCase();
  if (c === "invalid_credentials" || m.includes("invalid login"))
    return "Correo o contraseña incorrectos. Si creaste tu cuenta con Google, entra con ese botón, o usa «¿Olvidaste tu contraseña?».";
  if (c === "email_not_confirmed" || m.includes("email not confirmed")) return "Confirma tu correo con el enlace que te enviamos antes de entrar.";
  if (c === "user_already_exists" || c === "email_exists" || m.includes("already registered")) return "Ya existe una cuenta con este correo. Intenta iniciar sesión.";
  if (c === "weak_password") return "Esa contraseña es muy débil. Usa al menos 8 caracteres con letras y números.";
  if (c.includes("rate_limit") || m.includes("rate limit") || m.includes("too many") || error.status === 429)
    return "Demasiados intentos seguidos. Espera unos minutos y vuelve a intentar.";
  // Error inesperado: queda en los registros del servidor (Vercel → Logs) para revisarlo.
  console.error(`[auth:${donde}]`, { name: error.name, code: error.code, status: error.status, message: error.message });
  return `Algo salió mal (${c || error.status || "sin conexión"}). Intenta de nuevo en un momento.`;
}

export async function iniciarSesion(_: EstadoForm, fd: FormData): Promise<EstadoForm> {
  const destino = destinoSeguro(fd.get("siguiente"));
  if (MODO_DEMO) redirect(destino);

  const email = texto(fd, "email").toLowerCase();
  const password = String(fd.get("password") ?? "");
  if (!email || !password) return { error: "Escribe tu correo y tu contraseña." };

  const supabase = await crearClienteServidor();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: traducirError(error, "entrar") };
  redirect(destino);
}

export async function crearCuenta(_: EstadoForm, fd: FormData): Promise<EstadoForm> {
  const destino = destinoSeguro(fd.get("siguiente"), "/onboarding");
  if (MODO_DEMO) redirect("/onboarding");

  const nombre = texto(fd, "nombre");
  const email = texto(fd, "email").toLowerCase();
  const password = String(fd.get("password") ?? "");
  if (!nombre) return { error: "Escribe tu nombre." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Revisa que el correo esté bien escrito." };
  if (password.length < 8) return { error: "La contraseña debe tener al menos 8 caracteres." };
  if (fd.get("acepto") !== "si") return { error: "Necesitas aceptar los términos y el aviso de privacidad." };

  const supabase = await crearClienteServidor();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { nombre },
      emailRedirectTo: `${await origen()}/auth/callback?siguiente=${encodeURIComponent(destino)}`,
    },
  });
  if (error) return { error: traducirError(error, "crear-cuenta") };
  if (data.session) redirect(destino);
  return { exito: `Te enviamos un correo a ${email}. Abre el enlace para confirmar tu cuenta.` };
}

export async function entrarCon(fd: FormData) {
  const destino = destinoSeguro(fd.get("siguiente"));
  if (MODO_DEMO) redirect(destino);

  const pedido = fd.get("proveedor");
  const proveedor = PROVEEDORES_OAUTH.find((p) => p === pedido);
  if (!proveedor) redirect("/iniciar-sesion?error=oauth");
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: proveedor,
    options: { redirectTo: `${await origen()}/auth/callback?siguiente=${encodeURIComponent(destino)}` },
  });
  if (error || !data.url) redirect(`/iniciar-sesion?error=oauth`);
  redirect(data.url);
}

export async function recuperarContrasena(_: EstadoForm, fd: FormData): Promise<EstadoForm> {
  const email = texto(fd, "email").toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Revisa que el correo esté bien escrito." };
  if (!MODO_DEMO) {
    const supabase = await crearClienteServidor();
    // No revelamos si el correo existe o no; solo avisamos del límite de envíos.
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${await origen()}/auth/callback?siguiente=/recuperar/nueva`,
    });
    if (error) {
      const msg = traducirError(error, "recuperar");
      if (msg.startsWith("Demasiados")) return { error: "Ya enviamos varios correos hace poco. Espera una hora y vuelve a pedirlo." };
    }
  }
  return { exito: email };
}

export async function nuevaContrasena(_: EstadoForm, fd: FormData): Promise<EstadoForm> {
  const password = String(fd.get("password") ?? "");
  if (password.length < 8) return { error: "La contraseña debe tener al menos 8 caracteres." };
  if (password !== String(fd.get("confirmar") ?? "")) return { error: "Las contraseñas no coinciden." };
  if (MODO_DEMO) redirect("/inicio");

  const supabase = await crearClienteServidor();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: "El enlace expiró o ya se usó. Pide uno nuevo." };
  redirect("/inicio");
}

export async function cerrarSesion() {
  if (!MODO_DEMO) {
    const supabase = await crearClienteServidor();
    await supabase.auth.signOut();
  }
  redirect("/");
}
