"use client";

import { createBrowserClient } from "@supabase/ssr";
import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/config";

let cliente: ReturnType<typeof createBrowserClient> | null = null;

/** Cliente de Supabase para el navegador (subida de fotos directa a Storage). */
export function clienteNavegador() {
  cliente ??= createBrowserClient(SUPABASE_URL, SUPABASE_KEY);
  return cliente;
}
