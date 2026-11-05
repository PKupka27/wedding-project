/**
 * Data svatby načtená z backendu — přepisují hardcoded weddingInfoTM.
 */
export interface WeddingContext {
  id: string;
  slug: string;
  coupleNames: string;       // "Tomáš & Míša"
  date: string;              // "13. června 2026" (formátované pro zobrazení)
  photographerName?: string;
  photographerUrl?: string;
  closingQuote?: string;
  thanksforgifts?: string;
  giftThanksLocked?: boolean;
  photoSetKey?: string;      // "tm-svetlo-176" | "tm-zlato-100" | "tm-louka-50"
  /** STANDARD/PREMIUM: skrýt logo a značku platformy (white-label). */
  whiteLabel?: boolean;
}

/** Shape vrácený z GET /api/weddings/{slug} */
export interface WeddingApiResponse {
  id: string;
  slug: string;
  partner1Name: string;
  partner2Name: string;
  weddingDate: string;        // ISO date: "2026-06-13"
  photographerName?: string;
  photographerUrl?: string;
  closingQuote?: string;
  thanksforgifts?: string;
  templateId: string;
  photoSetKey?: string;
  photoBaseUrl?: string;
  giftThanksLocked: boolean;
  /** Album má nastavené heslo (Standard/Premium). */
  passwordProtected?: boolean;
  /** STANDARD/PREMIUM → veřejné album bez značky platformy. */
  whiteLabel?: boolean;
  /** true = request nemá platný token → zobrazit lock screen (id a obsah chybí). */
  locked?: boolean;
  /** PRE_EVENT | PUBLISHED | LOCKED (staré BE bez pole = PUBLISHED) */
  status?: "PRE_EVENT" | "PUBLISHED" | "LOCKED";
}

const MONTHS_CS = [
  "ledna","února","března","dubna","května","června",
  "července","srpna","září","října","listopadu","prosince",
];

/** Převede API response na WeddingContext pro themes. */
/** Formát data „13. června 2026“ bez timezone posunů. */
export function formatWeddingDate(iso?: string): string {
  if (!iso) return "";
  const [y, m, d] = iso.split("-").map(Number);
  return `${d}. ${MONTHS_CS[m - 1]} ${y}`;
}

export function toWeddingContext(api: WeddingApiResponse): WeddingContext {
  // Ruční formátování — obchází timezone problémy na Lambda (toLocaleDateString
  // s "cs-CZ" + Date parsing může posunout den při UTC půlnoci).
  // Datum může chybět (čerstvě založené album) → prázdný řetězec místo pádu stránky.
  const [y, m, d] = (api.weddingDate ?? "").split("-").map(Number);
  const formatted = y && m && d ? `${d}. ${MONTHS_CS[m - 1]} ${y}` : "";

  return {
    id: api.id,
    slug: api.slug,
    coupleNames: `${api.partner1Name} & ${api.partner2Name}`,
    date: formatted,
    photographerName: api.photographerName,
    photographerUrl: api.photographerUrl,
    closingQuote: api.closingQuote,
    thanksforgifts: api.thanksforgifts,
    giftThanksLocked: api.giftThanksLocked,
    whiteLabel: api.whiteLabel === true,
    photoSetKey: api.photoSetKey,
  };
}
