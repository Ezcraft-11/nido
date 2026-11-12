import { correoCumplemes, enviarCorreo } from "@/lib/correo";
import { hoyISO, proximoCumplemes } from "@/lib/edad";
import { clienteAdmin } from "@/lib/supabase/admin";

/**
 * Cron diario (vercel.json): avisa por correo un día antes y el mismo día
 * de cada cumplemes. Vercel manda "Authorization: Bearer <CRON_SECRET>".
 */
type Fila = {
  bebe_id: string;
  bebe_nombre: string;
  fecha_nacimiento: string;
  user_id: string;
  email: string;
  nombre: string;
  token_baja: string;
};

const pausa = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function GET(request: Request) {
  const secreto = process.env.CRON_SECRET;
  if (!secreto || request.headers.get("authorization") !== `Bearer ${secreto}`) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  const admin = clienteAdmin();
  if (!admin || !process.env.RESEND_API_KEY) {
    return Response.json({ error: "Faltan SUPABASE_SECRET_KEY o RESEND_API_KEY" }, { status: 500 });
  }
  const sitio = (process.env.NEXT_PUBLIC_SITIO_URL ?? new URL(request.url).origin).replace(/\/$/, "");
  const hoy = hoyISO();

  const { data, error } = await admin.rpc("avisos_destinatarios");
  if (error) {
    console.error("[cron:cumplemes] destinatarios", error);
    return Response.json({ error: "No se pudo leer la lista" }, { status: 500 });
  }

  // Qué avisos tocan hoy.
  const pendientes = (data as Fila[]).flatMap((f): { f: Fila; c: ReturnType<typeof proximoCumplemes>; tipo: "hoy" | "manana" }[] => {
    const c = proximoCumplemes(f.fecha_nacimiento, hoy);
    // Después de los 2 años, solo avisamos los cumpleaños.
    if (c.numero > 24 && c.numero % 12 !== 0) return [];
    if (c.esHoy) return [{ f, c, tipo: "hoy" }];
    if (c.enDias === 1) return [{ f, c, tipo: "manana" }];
    return [];
  });

  // Quita los que ya se enviaron (por si el cron corre dos veces).
  const yaEnviados = new Set<string>();
  if (pendientes.length) {
    const { data: env } = await admin
      .from("avisos_enviados")
      .select("bebe_id, user_id, fecha, tipo")
      .in("fecha", [...new Set(pendientes.map((p) => p.c.fecha))]);
    for (const e of env ?? []) yaEnviados.add(`${e.bebe_id}|${e.user_id}|${e.fecha}|${e.tipo}`);
  }

  let enviados = 0;
  const fallidos: string[] = [];
  for (const { f, c, tipo } of pendientes) {
    if (yaEnviados.has(`${f.bebe_id}|${f.user_id}|${c.fecha}|${tipo}`)) continue;
    const r = await enviarCorreo(
      correoCumplemes({
        para: f.email,
        nombrePersona: f.nombre,
        bebe: f.bebe_nombre,
        numero: c.numero,
        tipo,
        sitio,
        urlBaja: `${sitio}/avisos/baja?t=${f.token_baja}`,
      }),
    );
    if (r.ok) {
      enviados++;
      await admin.from("avisos_enviados").insert({ bebe_id: f.bebe_id, user_id: f.user_id, fecha: c.fecha, tipo });
    } else {
      // Sin dominio propio, Resend rechaza (403) a quien no sea dueño de la cuenta.
      console.error("[cron:cumplemes] envío", f.user_id, r.error);
      fallidos.push(r.error);
    }
    await pausa(600); // Resend gratis: máx. 2 envíos por segundo.
  }

  return Response.json({ hoy, pendientes: pendientes.length, enviados, fallidos: fallidos.length });
}
