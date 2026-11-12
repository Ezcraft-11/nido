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

function traducirError(mensaje: string) {
  const m = mensaje.toLowerCase();
  if (m.includes("invalid login")) return "Correo o contraseña incorrectos.";
  if (m.includes("email not confirmed")) return "Confirma tu correo con el enlace que te enviamos antes de entrar.";
  if (m.includes("already registered") || m.includes("already been registered")) return "Ya existe una cuenta con este correo. Intenta iniciar sesión.";
  if (m.includes("password") && m.includes("6")) return "La contraseña es muy corta.";
  if (m.includes("rate limit") || m.includes("too many")) return "Demasiados intentos. Espera un momento y vuelve a intentar.";
  return "Algo salió mal. Intenta de nuevo en un momento.";
}

export async function iniciarSesion(_: EstadoForm, fd: FormData): Promise<EstadoForm> {
  const destino = destinoSeguro(fd.get("siguiente"));
  if (MODO_DEMO) redirect(destino);

  const email = texto(fd, "email").toLowerCase();
  const password = String(fd.get("password") ?? "");
  if (!email || !password) return { error: "Escribe tu correo y tu contraseña." };

  const supabase = await crearClienteServidor();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: traducirError(error.message) };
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
  if (error) return { error: traducirError(error.message) };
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
    // No revelamos si el correo existe o no.
    await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${await origen()}/auth/callback?siguiente=/recuperar/nueva`,
    });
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
