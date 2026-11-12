/**
 * Datos del responsable para el Aviso de Privacidad y los Términos.
 * Complétalos en .env.local (y en Vercel al publicar). Mientras falten,
 * las páginas legales muestran un aviso de "plantilla pendiente".
 *
 * IMPORTANTE: estos textos son una base redactada según lo que la app hace;
 * no sustituyen la revisión de un abogado.
 */
export const LEGAL = {
  responsable: process.env.NEXT_PUBLIC_LEGAL_RESPONSABLE ?? "",
  domicilio: process.env.NEXT_PUBLIC_LEGAL_DOMICILIO ?? "",
  correo: process.env.NEXT_PUBLIC_LEGAL_CORREO ?? "",
  actualizado: "11 de noviembre de 2026",
};

export const LEGAL_COMPLETO = Boolean(LEGAL.responsable && LEGAL.correo);

export const dato = (valor: string, marcador: string) => valor || `[${marcador}]`;
