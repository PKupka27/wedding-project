import type { AlbumChapterData } from "@/themes/types";
import { effectiveFocus } from "@/lib/photoFocus";

/**
 * Fotky alba z BE (privátní S3, podepsané URL). Vrací null, když BE žádné fotky
 * nemá / S3 není nakonfigurované / album je zaheslované bez tokenu → stránka použije
 * výslovně nastavený statický foto-set, nebo „připravujeme“.
 */

/** Výchozí názvy pro starší BE, které ještě neposílá title/subtitle kapitol. */
const TITLES: Record<string, [string, string]> = {
  pripravy: ["Přípravy", "Ráno plné očekávání"],
  obrad: ["Obřad", "Ano"],
  portrety: ["Portréty", "Jen my dva"],
  hostina: ["Hostina", "S těmi nejbližšími"],
  vecer: ["Večer", "Tanec do noci"],
};

type ApiPhoto = { id: string; src: string; thumb?: string; portrait: boolean; caption?: string | null; objectPosition?: string | null; gift?: boolean };
type ApiChapter = { id: string; title?: string; subtitle?: string | null; photos: ApiPhoto[] };

export interface AlbumData {
  chapters: AlbumChapterData[];
  heroPhotoId?: string;
  /** src titulní fotky: zvolená (heroPhotoId), jinak první na šířku */
  heroSrc?: string;
  /** ohnisko titulní fotky (objectPosition) */
  heroPosition?: string;
}

export function toAlbumData(api: { chapters: ApiChapter[]; heroPhotoId?: string | null }): AlbumData | null {
  const chapters: AlbumChapterData[] = api.chapters.filter((c) => c.photos.length > 0).map((c) => {
    const [t, st] = TITLES[c.id] ?? [c.id.charAt(0).toUpperCase() + c.id.slice(1), ""];
    return {
      id: c.id,
      title: c.title ?? t,
      subtitle: c.subtitle ?? (c.title ? "" : st),
      photos: c.photos.map((p) => ({
        id: p.id, src: p.src, thumb: p.thumb, portrait: p.portrait,
        caption: p.caption ?? undefined,
        // bez ručního ohniska míříme výš (hlavy), viz lib/photoFocus
        objectPosition: effectiveFocus(p.objectPosition, p.portrait),
        ...(p.gift ? { isGift: true } : {}),
      })),
    };
  });
  if (!chapters.length) return null;
  const all = api.chapters.flatMap((c) => c.photos);
  const hero = (api.heroPhotoId && all.find((p) => p.id === api.heroPhotoId)) || all.find((p) => !p.portrait) || all[0];
  // titulní fotka: jen ručně nastavené ohnisko, jinak si výchozí určí šablona (každá má jiný výřez)
  return { chapters, heroPhotoId: api.heroPhotoId ?? undefined, heroSrc: hero?.src, heroPosition: hero?.objectPosition ?? undefined };
}

export async function fetchAlbumPhotos(slug: string, albumToken?: string): Promise<AlbumData | null> {
  const base = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5002/api";
  try {
    const res = await fetch(`${base}/weddings/${encodeURIComponent(slug)}/photos`, {
      cache: "no-store",
      headers: albumToken ? { "X-Album-Token": albumToken } : {},
    });
    if (!res.ok) return null;
    return toAlbumData(await res.json());
  } catch {
    return null;
  }
}
