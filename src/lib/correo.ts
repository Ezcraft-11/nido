import "server-only";

/**
 * Envío de correos con Resend (API HTTP, sin dependencias).
 * Sin dominio propio, Resend solo entrega a la dirección dueña de la cuenta
 * y el remitente debe ser onboarding@resend.dev.
 */
const REMITENTE = process.env.AVISOS_REMITENTE || "Nido <onboarding@resend.dev>";

export const CORREO_ACTIVO = Boolean(process.env.RESEND_API_KEY);

export type Correo = { para: string; asunto: string; html: string; texto: string; urlBaja?: string };

export async function enviarCorreo(c: Correo): Promise<{ ok: true } | { ok: false; error: string }> {
  const clave = process.env.RESEND_API_KEY;
  if (!clave) return { ok: false, error: "Falta RESEND_API_KEY" };
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${clave}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: REMITENTE,
      to: [c.para],
      subject: c.asunto,
      html: c.html,
      text: c.texto,
      headers: c.urlBaja
        ? { "List-Unsubscribe": `<${c.urlBaja}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" }
        : undefined,
    }),
  });
  if (res.ok) return { ok: true };
  const cuerpo = await res.json().catch(() => ({}));
  return { ok: false, error: `${res.status} ${(cuerpo as { message?: string }).message ?? ""}`.trim() };
}

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]!);

/** Texto del cumplemes: "5 meses", "1 año", "2 años". */
export function textoNumero(numero: number) {
  if (numero % 12 === 0) {
    const a = numero / 12;
    return a === 1 ? "1 año" : `${a} años`;
  }
  return numero === 1 ? "1 mes" : `${numero} meses`;
}

export function correoCumplemes(o: {
  para: string;
  nombrePersona: string;
  bebe: string;
  numero: number;
  tipo: "hoy" | "manana";
  sitio: string;
  urlBaja: string;
}): Correo {
  const cuanto = textoNumero(o.numero);
  const esAnio = o.numero % 12 === 0;
  const emoji = esAnio ? "🎉" : "🎂";
  const titulo = o.tipo === "hoy" ? `¡Hoy ${o.bebe} cumple ${cuanto}!` : `Mañana ${o.bebe} cumple ${cuanto}`;
  const cuerpo =
    o.tipo === "hoy"
      ? `Es un día para guardar. Toma una foto, anota cómo está y qué hizo hoy: dentro de unos años lo vas a agradecer.`
      : `Prepara la cámara: mañana es un buen día para la foto del mes, el peso y la talla.`;
  const saludo = o.nombrePersona ? `Hola, ${o.nombrePersona.split(" ")[0]}:` : "Hola:";
  const urlBoton = `${o.sitio}/recuerdo/nuevo`;
  const boton = o.tipo === "hoy" ? "Guardar el recuerdo de hoy" : "Abrir Nido";

  const html = `<!doctype html><html lang="es"><body style="margin:0;background:#fbf7f2;font-family:Nunito,Segoe UI,Helvetica,Arial,sans-serif;color:#3d3a47">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fbf7f2;padding:32px 16px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border-radius:24px;padding:32px 28px">
<tr><td style="font-size:15px;font-weight:800;color:#c9776a">● Nido</td></tr>
<tr><td style="padding-top:24px;font-size:44px;line-height:1">${emoji}</td></tr>
<tr><td style="padding-top:16px;font-family:Georgia,serif;font-size:26px;line-height:32px;font-weight:600">${esc(titulo)}</td></tr>
<tr><td style="padding-top:14px;font-size:15px;line-height:24px;color:#6e6a78">${esc(saludo)}<br>${esc(cuerpo)}</td></tr>
<tr><td style="padding-top:24px"><a href="${esc(urlBoton)}" style="display:inline-block;background:#c9776a;color:#ffffff;text-decoration:none;font-weight:800;font-size:15px;padding:14px 22px;border-radius:16px">${esc(boton)}</a></td></tr>
<tr><td style="padding-top:28px;font-size:12px;line-height:18px;color:#a39fab">Recibes este aviso porque eres parte del nido de ${esc(o.bebe)}. Solo tu familia ve sus recuerdos.<br><a href="${esc(o.urlBaja)}" style="color:#a39fab">Dejar de recibir estos avisos</a></td></tr>
</table></td></tr></table></body></html>`;

  const texto = `${titulo}\n\n${saludo}\n${cuerpo}\n\n${boton}: ${urlBoton}\n\nDejar de recibir estos avisos: ${o.urlBaja}`;
  return { para: o.para, asunto: `${emoji} ${titulo}`, html, texto, urlBaja: o.urlBaja };
}
