import type { ComponentType } from "react";
import type { ThemeProps } from "./types";
import { TomasMisaSvetlo } from "@/components/themes/TomasMisaSvetlo";
import { TomasMisaZlato } from "@/components/themes/TomasMisaZlato";
import { TomasMisaLouka } from "@/components/themes/TomasMisaLouka";

/**
 * Registr šablon alba. id = Wedding.templateId (BE validuje proti stejnému seznamu, AlbumTemplates.IDS).
 * `Component: null` = šablona zatím neumí data z API (převádí se po dávkách) → /[slug] použije DEFAULT_TEMPLATE.
 * `demo` = náhled šablony s ukázkovými fotkami (schválená demo data Tomáš & Míša / Redlichovi).
 */
export const TEMPLATE_IDS = [
  "tm-svetlo", "tm-zlato", "tm-louka",
  "klasicky", "moderni", "romanticke",
  "kniha", "kniha-2", "kniha-3",
  "casova-osa", "casova-osa-2", "casova-osa-3",
  "editorial", "prani", "hostovnicek",
  "redlichovi-klasicky", "redlichovi-editorial", "redlichovi-casova-osa",
] as const;

export type TemplateId = (typeof TEMPLATE_IDS)[number];

export interface ThemeEntry {
  label: string;
  description: string;
  demo: string;
  Component: ComponentType<ThemeProps> | null;
}

export const THEMES: Record<TemplateId, ThemeEntry> = {
  "tm-svetlo":   { label: "Světlo",      description: "Vzdušné, světlé, velké fotky", demo: "/album?t=tm-svetlo", Component: TomasMisaSvetlo },
  "tm-zlato":    { label: "Zlato",       description: "Tmavé pozadí se zlatými akcenty", demo: "/album?t=tm-zlato", Component: TomasMisaZlato },
  "tm-louka":    { label: "Louka",       description: "Přírodní tóny, pravidelná mřížka", demo: "/album?t=tm-louka", Component: TomasMisaLouka },
  "klasicky":    { label: "Klasický",    description: "Elegantní klasika", demo: "/album?t=klasicky", Component: null },
  "moderni":     { label: "Moderní",     description: "Čisté linie, výrazná typografie", demo: "/album?t=moderni", Component: null },
  "romanticke":  { label: "Romantické",  description: "Jemné růžové tóny", demo: "/album?t=romanticke", Component: null },
  "kniha":       { label: "Kniha",       description: "Listování jako ve fotoknize", demo: "/album?t=kniha", Component: null },
  "kniha-2":     { label: "Kniha tmavá", description: "Fotokniha v tmavém provedení", demo: "/album?t=kniha-2", Component: null },
  "kniha-3":     { label: "Zápisník",    description: "Ručně psaný zápisník", demo: "/album?t=kniha-3", Component: null },
  "casova-osa":  { label: "Časová osa",  description: "Den chronologicky", demo: "/album?t=casova-osa", Component: null },
  "casova-osa-2": { label: "Časová osa 2", description: "Časová osa – varianta 2", demo: "/album?t=casova-osa-2", Component: null },
  "casova-osa-3": { label: "Časová osa 3", description: "Časová osa – varianta 3", demo: "/album?t=casova-osa-3", Component: null },
  "editorial":   { label: "Editorial",   description: "Jako časopis", demo: "/album?t=editorial", Component: null },
  "prani":       { label: "Přání",       description: "Fotky s přáními hostů", demo: "/album?t=prani", Component: null },
  "hostovnicek": { label: "Vzkazník",    description: "Kartičky se vzkazy", demo: "/album?t=hostovnicek", Component: null },
  "redlichovi-klasicky":   { label: "Klasický II",   description: "Klasika s velkými fotkami", demo: "/album/r50", Component: null },
  "redlichovi-editorial":  { label: "Editorial II",  description: "Časopisecký styl", demo: "/album/r100", Component: null },
  "redlichovi-casova-osa": { label: "Časová osa II", description: "Chronologický příběh dne", demo: "/album/r200", Component: null },
};

export const DEFAULT_TEMPLATE: TemplateId = "tm-svetlo";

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

/** Komponenta pro vykreslení alba z dat: zvolená šablona, pokud už je převedená, jinak výchozí. */
export function resolveTheme(id?: string | null): { id: TemplateId; Component: ComponentType<ThemeProps> } {
  const wanted = normalizeTemplateId(id);
  const entry = THEMES[wanted];
  if (entry.Component) return { id: wanted, Component: entry.Component };
  return { id: DEFAULT_TEMPLATE, Component: THEMES[DEFAULT_TEMPLATE].Component! };
}
