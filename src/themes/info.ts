import type { WeddingContext } from "@/types/wedding";
import { weddingInfo } from "@/data/photos";

/**
 * Údaje páru pro šablony převedené z demo dat (Klasický, Moderní, Romantické, …):
 * s `wedding` z BE se použijí skutečné údaje, bez něj demo (Adam & Eva) – demo stránky
 * /album?t=… tak zůstávají beze změny.
 */
type DemoInfo = { coupleNames: string; bride: string; groom: string; date: string; siteTitle: string; tagline: string; closingQuote: string; photographer: string };

export function themeInfo(wedding: WeddingContext | undefined, apiUrl: string | undefined, demoId: string, demo: DemoInfo = weddingInfo) {
  const live = Boolean(wedding && apiUrl);
  const coupleNames = wedding?.coupleNames ?? demo.coupleNames;
  const [first, second] = wedding ? splitCouple(wedding.coupleNames) : [demo.groom, demo.bride];
  return {
    live,
    coupleNames,
    /** první a druhé jméno (pro šablony, které je sázejí zvlášť) */
    first,
    second,
    date: wedding?.date ?? demo.date,
    siteTitle: demo.siteTitle,
    tagline: demo.tagline,
    closingQuote: wedding?.closingQuote || demo.closingQuote,
    photographer: wedding ? wedding.photographerName ?? "" : demo.photographer,
    photographerUrl: wedding?.photographerUrl,
    thanksforgifts: wedding?.thanksforgifts,
    /** id pro vzkazník / poděkování: skutečné id svatby, v demu lokální demo klíč */
    weddingId: live ? wedding!.id : demoId,
    weddingSlug: live ? wedding!.slug : undefined,
    apiUrl: live ? apiUrl : undefined,
  };
}

function splitCouple(names: string): [string, string] {
  const [a, ...rest] = names.split(/\s+&\s+/);
  return [a ?? names, rest.join(" & ")];
}

/** Popisky: demo je schovává (generické texty), skutečné album ukáže ty od páru. */
export function galleryPhotos<P extends { caption?: string }>(photos: P[], live: boolean): P[] {
  return live ? photos : photos.map((p) => ({ ...p, caption: undefined }));
}

