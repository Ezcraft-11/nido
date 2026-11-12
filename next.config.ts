import type { NextConfig } from "next";

/**
 * Candado: la versión publicada (producción en Vercel) nunca debe arrancar en
 * "modo demo" con datos de ejemplo. Si faltan o están mal las variables de
 * Supabase, el build falla y Vercel deja en línea la versión anterior.
 */
if (process.env.VERCEL_ENV === "production") {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const clave =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
  const problemas: string[] = [];
  if (!/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(url)) problemas.push("NEXT_PUBLIC_SUPABASE_URL falta o no tiene la forma https://xxxx.supabase.co");
  if (!/^[A-Za-z0-9_.-]{20,}$/.test(clave))
    problemas.push("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY falta, está incompleta o tiene caracteres extraños (espacios, comillas, «…»). Cópiala completa con el botón de copiar de Supabase");
  if (!process.env.NEXT_PUBLIC_SITIO_URL?.startsWith("https://")) problemas.push("NEXT_PUBLIC_SITIO_URL falta o no empieza con https://");
  if (problemas.length) {
    throw new Error(
      `\n\nNido no se publica en modo demo. Revisa las variables en Vercel → Settings → Environment Variables:\n- ${problemas.join("\n- ")}\n`,
    );
  }
}

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
