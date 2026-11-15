/**
 * Prepara una foto en el navegador antes de subirla:
 * - Convierte HEIC/HEIF (cámara de iPhone y algunos Android) a JPEG, porque
 *   Chrome, Android y Windows no saben mostrar HEIC.
 * - La reduce a un máximo de 2048 px de lado y la guarda como JPEG (~85 %),
 *   para ahorrar espacio y que suba rápido.
 */
const LADO_MAX = 2048;
const CALIDAD = 0.85;

function esHeic(f: File) {
  return /image\/hei[cf]/i.test(f.type) || /\.hei[cf]$/i.test(f.name);
}

async function decodificar(f: File): Promise<ImageBitmap> {
  // Safari (iPhone) sabe leer HEIC directamente; los demás necesitan ayuda.
  try {
    return await createImageBitmap(f, { imageOrientation: "from-image" });
  } catch (e) {
    if (!esHeic(f)) throw e;
    const { heicTo } = await import("heic-to/next");
    return heicTo({ blob: f, type: "bitmap", options: { imageOrientation: "from-image" } });
  }
}

export async function prepararFoto(f: File): Promise<File> {
  const bmp = await decodificar(f);
  const escala = Math.min(1, LADO_MAX / Math.max(bmp.width, bmp.height));
  const ancho = Math.round(bmp.width * escala);
  const alto = Math.round(bmp.height * escala);

  const lienzo = document.createElement("canvas");
  lienzo.width = ancho;
  lienzo.height = alto;
  const ctx = lienzo.getContext("2d");
  if (!ctx) throw new Error("Sin canvas");
  ctx.drawImage(bmp, 0, 0, ancho, alto);
  bmp.close();

  const blob = await new Promise<Blob | null>((ok) => lienzo.toBlob(ok, "image/jpeg", CALIDAD));
  if (!blob) throw new Error("No se pudo convertir");

  // Si ya era un JPEG/PNG chico y no cambió de tamaño, conserva el original.
  if (!esHeic(f) && escala === 1 && blob.size >= f.size && /image\/(jpeg|png|webp)/.test(f.type)) return f;

  const nombre = f.name.replace(/\.[^.]+$/, "") || "foto";
  return new File([blob], `${nombre}.jpg`, { type: "image/jpeg", lastModified: f.lastModified });
}
