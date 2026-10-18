/**
 * Komprese fotky v prohlížeči před nahráním (bez závislostí).
 * Zmenší delší stranu na maxSide (default 1920 px) a uloží jako JPEG ~80 %.
 * Když je výsledek pořád větší než maxBytes, zkusí nižší kvalitu.
 */
export async function compressImage(
  file: File,
  { maxSide = 1920, quality = 0.8, maxBytes = 3 * 1024 * 1024 }: { maxSide?: number; quality?: number; maxBytes?: number } = {}
): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" } as ImageBitmapOptions);
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const w = Math.round(bitmap.width * scale);
  const h = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas není dostupný");
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close?.();

  let q = quality;
  for (let i = 0; i < 4; i++) {
    const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/jpeg", q));
    if (!blob) throw new Error("Kompresi se nepodařilo dokončit");
    if (blob.size <= maxBytes || q <= 0.45) return blob;
    q -= 0.12;
  }
  throw new Error("Fotka je i po kompresi příliš velká");
}

export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result));
    r.onerror = () => rej(r.error);
    r.readAsDataURL(blob);
  });
}
