/**
 * Data svatby načtená z backendu — přepisují hardcoded weddingInfoTM.
 */
export interface WeddingContext {
  id: string;
  slug: string;
  coupleNames: string;       // "Tomáš & Míša"
  date: string;              // "13. června 2026" (formátované pro zobrazení)
  photographerName?: string;
  closingQuote?: string;
  thanksforgifts?: string;
  giftThanksLocked?: boolean;
  photoSetKey?: string;      // "tm-svetlo-176" | "tm-zlato-100" | "tm-louka-50"
}

/** Shape vrácený z GET /api/weddings/{slug} */
export interface WeddingApiResponse {
  id: string;
  slug: string;
  partner1Name: string;
  partner2Name: string;
  weddingDate: string;        // ISO date: "2026-06-13"
  photographerName?: string;
  closingQuote?: string;
  thanksforgifts?: string;
  templateId: string;
  photoSetKey?: string;
  photoBaseUrl?: string;
  giftThanksLocked: boolean;
}

/** Převede API response na WeddingContext pro themes. */
export function toWeddingContext(api: WeddingApiResponse): WeddingContext {
  // ISO date-only string "2026-06-13" parsovat jako lokální čas (ne UTC),
  // jinak new Date("2026-06-13") = UTC půlnoc → timezone shift → špatný den.
  const [y, m, d] = api.weddingDate.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  const formatted = date.toLocaleDateString("cs-CZ", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return {
    id: api.id,
    slug: api.slug,
    coupleNames: `${api.partner1Name} & ${api.partner2Name}`,
    date: formatted,
    photographerName: api.photographerName,
    closingQuote: api.closingQuote,
    thanksforgifts: api.thanksforgifts,
    giftThanksLocked: api.giftThanksLocked,
    photoSetKey: api.photoSetKey,
  };
}
