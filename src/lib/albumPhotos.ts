import type { TmChapter } from "@/data/tomasMisaPhotos";

/**
 * Fotky alba z BE (privátní S3, podepsané URL). Vrací null, když BE žádné fotky
 * nemá / S3 není nakonfigurované / album je zaheslované → stránka použije
 * statický foto-set (zachová živá alba, dokud jejich fotky nejsou v S3).
 */
const TITLES: Record<string, [string, string]> = {
  pripravy: ["Přípravy", "Ráno plné očekávání"],
  obrad: ["Obřad", "Ano"],
  portrety: ["Portréty", "Jen my dva"],
  hostina: ["Hostina", "S těmi nejbližšími"],
  vecer: ["Večer", "Tanec do noci"],
};

type ApiPhoto = { id: string; src: string; thumb?: string; portrait: boolean; caption?: string };
type ApiChapter = { id: string; photos: ApiPhoto[] };

export async function fetchAlbumPhotos(slug: string, albumToken?: string): Promise<TmChapter[] | null> {
  const base = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5002/api";
  try {
    const res = await fetch(`${base}/weddings/${encodeURIComponent(slug)}/photos`, {
      cache: "no-store",
      headers: albumToken ? { "X-Album-Token": albumToken } : {},
    });
    if (!res.ok) return null;
    const { chapters } = (await res.json()) as { chapters: ApiChapter[] };
    const out = chapters.filter((c) => c.photos.length > 0).map((c) => {
      const [title, subtitle] = TITLES[c.id] ?? [c.id.charAt(0).toUpperCase() + c.id.slice(1), ""];
      return {
        id: c.id, title, subtitle,
        photos: c.photos.map((p) => ({ id: p.id, src: p.src, portrait: p.portrait, caption: p.caption })),
      };
    });
    return out.length ? out : null;
  } catch {
    return null;
  }
}
