/**
 * Katalog šablon alba – jen metadata (bez komponent), aby ho mohl použít i klientský výběr šablony
 * v Edit Mode bez stahování všech šablon. id = Wedding.templateId (BE: AlbumTemplates.IDS).
 * `ready` = šablona už umí data z API/S3 (musí odpovídat COMPONENTS v registry.tsx).
 * `demo` = náhled se schválenými ukázkovými fotkami.
 */
export const TEMPLATES = [
  { id: "tm-svetlo", label: "Světlo", description: "Vzdušné, světlé, velké fotky", demo: "/album?t=tm-svetlo", ready: true },
  { id: "tm-zlato", label: "Zlato", description: "Tmavé pozadí se zlatými akcenty", demo: "/album?t=tm-zlato", ready: true },
  { id: "tm-louka", label: "Louka", description: "Přírodní tóny, pravidelná mřížka", demo: "/album?t=tm-louka", ready: true },
  { id: "klasicky", label: "Klasický", description: "Elegantní klasika", demo: "/album?t=klasicky", ready: false },
  { id: "moderni", label: "Moderní", description: "Čisté linie, výrazná typografie", demo: "/album?t=moderni", ready: false },
  { id: "romanticke", label: "Romantické", description: "Jemné růžové tóny", demo: "/album?t=romanticke", ready: false },
  { id: "kniha", label: "Kniha", description: "Listování jako ve fotoknize", demo: "/album?t=kniha", ready: false },
  { id: "kniha-2", label: "Kniha tmavá", description: "Fotokniha v tmavém provedení", demo: "/album?t=kniha-2", ready: false },
  { id: "kniha-3", label: "Zápisník", description: "Ručně psaný zápisník", demo: "/album?t=kniha-3", ready: false },
  { id: "casova-osa", label: "Časová osa", description: "Den chronologicky", demo: "/album?t=casova-osa", ready: false },
  { id: "casova-osa-2", label: "Časová osa 2", description: "Časová osa – varianta 2", demo: "/album?t=casova-osa-2", ready: false },
  { id: "casova-osa-3", label: "Časová osa 3", description: "Časová osa – varianta 3", demo: "/album?t=casova-osa-3", ready: false },
  { id: "editorial", label: "Editorial", description: "Jako časopis", demo: "/album?t=editorial", ready: false },
  { id: "prani", label: "Přání", description: "Fotky s přáními hostů", demo: "/album?t=prani", ready: false },
  { id: "hostovnicek", label: "Vzkazník", description: "Kartičky se vzkazy", demo: "/album?t=hostovnicek", ready: false },
  { id: "redlichovi-klasicky", label: "Klasický II", description: "Klasika s velkými fotkami", demo: "/album/r50", ready: false },
  { id: "redlichovi-editorial", label: "Editorial II", description: "Časopisecký styl", demo: "/album/r100", ready: false },
  { id: "redlichovi-casova-osa", label: "Časová osa II", description: "Chronologický příběh dne", demo: "/album/r200", ready: false },
] as const;

export type TemplateId = (typeof TEMPLATES)[number]["id"];

export const TEMPLATE_IDS: readonly TemplateId[] = TEMPLATES.map((t) => t.id);

export const DEFAULT_TEMPLATE: TemplateId = "tm-svetlo";

export type TemplateMeta = (typeof TEMPLATES)[number];

/** Historické hodnoty templateId / photoSetKey → id šablony. */
const LEGACY: Record<string, TemplateId> = {
  "tm-svetlo-176": "tm-svetlo",
  "tm-zlato-100": "tm-zlato",
  "tm-louka-50": "tm-louka",
  classic: "klasicky",
  modern: "moderni",
  romantic: "romanticke",
};

export function isTemplateId(id: string | undefined | null): id is TemplateId {
  return !!id && (TEMPLATE_IDS as readonly string[]).includes(id);
}

/** Normalizované id šablony (bez ohledu na to, zda už umí data z API). */
export function normalizeTemplateId(id?: string | null): TemplateId {
  if (isTemplateId(id)) return id;
  if (id && LEGACY[id]) return LEGACY[id];
  return DEFAULT_TEMPLATE;
}
