export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
  "";

/**
 * Sin credenciales de Supabase la app corre en "modo demo": muestra datos de
 * ejemplo y no guarda nada. Útil para revisar el diseño sin configurar nada.
 */
export const MODO_DEMO = !SUPABASE_URL || !SUPABASE_KEY;

/** Zona horaria con la que se calcula "hoy" (edad, cumplemes). */
export const ZONA_HORARIA = process.env.NEXT_PUBLIC_ZONA_HORARIA ?? "America/Mexico_City";

export const BUCKET_RECUERDOS = "recuerdos";

/** Cookie con el bebé que se está viendo (cuando el nido tiene varios). */
export const COOKIE_BEBE = "nido_bebe";

/**
 * Proveedores de inicio de sesión externos activos, separados por coma.
 * Para activar Apple más adelante: NEXT_PUBLIC_PROVEEDORES_OAUTH=google,apple
 */
export const PROVEEDORES_OAUTH = (process.env.NEXT_PUBLIC_PROVEEDORES_OAUTH ?? "google")
  .split(",")
  .map((p) => p.trim())
  .filter((p): p is "google" | "apple" => p === "google" || p === "apple");

/** Rutas que requieren sesión iniciada. */
export const RUTAS_PRIVADAS = [
  "/inicio",
  "/historia",
  "/hitos",
  "/crecimiento",
  "/familia",
  "/recuerdo",
  "/onboarding",
  "/cuenta",
  "/bebe",
];

/** Rutas solo para visitantes; con sesión se redirige a /inicio. */
export const RUTAS_VISITANTE = ["/", "/iniciar-sesion", "/crear-cuenta"];
