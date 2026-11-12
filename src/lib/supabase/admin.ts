import "server-only";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL } from "@/lib/config";

/**
 * Cliente con la clave SECRETA de Supabase: se salta RLS. Úsalo solo en
 * tareas del servidor sin usuario (el cron de avisos). Nunca en páginas.
 */
export function clienteAdmin() {
  const clave = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
  if (!SUPABASE_URL || !clave) return null;
  return createClient(SUPABASE_URL, clave, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
