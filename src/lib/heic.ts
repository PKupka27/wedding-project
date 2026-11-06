/**
 * HEIC/HEIF (iPhone) → JPEG v prohlížeči.
 * Safari umí HEIC dekódovat sám; jinde heic2any (načte se jen když je potřeba).
 */

export const isHeic = (f: File) => /image\/hei[cf]/i.test(f.type) || /\.(heic|heif)$/i.test(f.name);

/** Vrátí Blob, který createImageBitmap/canvas umí otevřít. HEIC → JPEG. */
export async function toDecodableImage(file: File): Promise<Blob> {
  if (!isHeic(file)) return file;
  try {
    await createImageBitmap(file);
    return file;
  } catch {
    const { default: heic2any } = await import("heic2any");
    const out = await heic2any({ blob: file, toType: "image/jpeg", quality: 0.92 });
    return Array.isArray(out) ? out[0] : out;
  }
}

export const HEIC_FAIL_MSG =
  "Fotku HEIC se nepodařilo převést – exportujte ji prosím jako JPEG (v iPhonu: Nastavení → Fotoaparát → Formáty → Nejkompatibilnější).";
