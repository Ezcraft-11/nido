"use server";

import { redirect } from "next/navigation";
import { BUCKET_RECUERDOS, MODO_DEMO } from "@/lib/config";
import { obtenerUsuario } from "@/lib/datos";
import { clienteAdmin } from "@/lib/supabase/admin";
import { crearClienteServidor } from "@/lib/supabase/server";
import type { EstadoForm } from "./auth";

/**
 * Borra la cuenta de la persona con sesión (derecho de cancelación, LFPDPPP).
 * - Nidos donde es la única persona: se borran completos, con sus fotos.
 * - Nidos con más familia: siguen existiendo; si era la única admin, la
 *   persona más antigua pasa a ser admin. Sus recuerdos quedan sin autor.
 */
export async function borrarCuenta(_: EstadoForm, fd: FormData): Promise<EstadoForm> {
  if (String(fd.get("confirmar") ?? "").trim().toUpperCase() !== "BORRAR") {
    return { error: "Escribe BORRAR para confirmar." };
  }
  if (MODO_DEMO) redirect("/");
  const usuario = await obtenerUsuario();
  if (!usuario) redirect("/iniciar-sesion");

  const admin = clienteAdmin();
  if (!admin) {
    console.error("[cuenta:borrar] falta SUPABASE_SECRET_KEY");
    return { error: "No pudimos borrar la cuenta en este momento. Escríbenos y lo hacemos por ti." };
  }

  const { data: membresias, error: e1 } = await admin.from("miembros").select("familia_id, rol").eq("user_id", usuario.id);
  if (e1) return { error: "No pudimos borrar la cuenta. Intenta de nuevo." };

  for (const m of membresias ?? []) {
    const { data: otros } = await admin
      .from("miembros")
      .select("user_id, rol")
      .eq("familia_id", m.familia_id)
      .neq("user_id", usuario.id)
      .order("creado");

    if (!otros?.length) {
      // Única persona del nido: se borran las fotos y luego el nido (en cascada).
      const [{ data: fotos }, { data: bebes }] = await Promise.all([
        admin.from("recuerdo_fotos").select("storage_path").eq("familia_id", m.familia_id),
        admin.from("bebes").select("foto_path").eq("familia_id", m.familia_id),
      ]);
      const rutas = [
        ...(fotos ?? []).map((f) => f.storage_path),
        ...(bebes ?? []).map((b) => b.foto_path).filter((p): p is string => Boolean(p)),
      ];
      for (let i = 0; i < rutas.length; i += 100) {
        await admin.storage.from(BUCKET_RECUERDOS).remove(rutas.slice(i, i + 100));
      }
      const { error } = await admin.from("familias").delete().eq("id", m.familia_id);
      if (error) {
        console.error("[cuenta:borrar] familia", error);
        return { error: "No pudimos borrar tu nido. Intenta de nuevo." };
      }
    } else if (m.rol === "admin" && !otros.some((o) => o.rol === "admin")) {
      // Que el nido no se quede sin administrador.
      await admin.from("miembros").update({ rol: "admin" }).eq("familia_id", m.familia_id).eq("user_id", otros[0].user_id);
    }
  }

  const { error } = await admin.auth.admin.deleteUser(usuario.id);
  if (error) {
    console.error("[cuenta:borrar] usuario", error);
    return { error: "No pudimos borrar la cuenta. Intenta de nuevo." };
  }

  // Limpia las cookies de sesión de este navegador.
  const supabase = await crearClienteServidor();
  await supabase.auth.signOut({ scope: "local" }).catch(() => {});
  redirect("/cuenta-borrada");
}
