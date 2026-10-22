import type { ComponentType } from "react";
import type { ThemeProps } from "./types";
import { DEFAULT_TEMPLATE, TEMPLATES, normalizeTemplateId, type TemplateId } from "./catalog";
import { TomasMisaSvetlo } from "@/components/themes/TomasMisaSvetlo";
import { TomasMisaZlato } from "@/components/themes/TomasMisaZlato";
import { TomasMisaLouka } from "@/components/themes/TomasMisaLouka";
import { ClassicTheme } from "@/components/themes/ClassicTheme";
import { ModernTheme } from "@/components/themes/ModernTheme";
import { RomanticTheme } from "@/components/themes/RomanticTheme";
import { BookTheme } from "@/components/themes/BookTheme";
import { BookTheme2 } from "@/components/themes/BookTheme2";
import { BookTheme3 } from "@/components/themes/BookTheme3";
import { TimelineTheme } from "@/components/themes/TimelineTheme";
import { TimelineTheme2 } from "@/components/themes/TimelineTheme2";
import { TimelineTheme3 } from "@/components/themes/TimelineTheme3";
import { EditorialTheme } from "@/components/themes/EditorialTheme";
import { WishesTheme } from "@/components/themes/WishesTheme";
import { WishCardsTheme } from "@/components/themes/WishCardsTheme";
import { RedlichoviClassic } from "@/components/themes/RedlichoviClassic";
import { RedlichoviEditorial } from "@/components/themes/RedlichoviEditorial";
import { RedlichoviTimeline } from "@/components/themes/RedlichoviTimeline";

export * from "./catalog";

/**
 * Šablony, které už umí vykreslit album z dat (API/S3). Ostatní z katalogu se převádějí po dávkách;
 * do té doby /[slug] použije DEFAULT_TEMPLATE.
 */
export const COMPONENTS: Partial<Record<TemplateId, ComponentType<ThemeProps>>> = {
  "tm-svetlo": TomasMisaSvetlo,
  "tm-zlato": TomasMisaZlato,
  "tm-louka": TomasMisaLouka,
  klasicky: ClassicTheme,
  moderni: ModernTheme,
  romanticke: RomanticTheme,
  kniha: BookTheme,
  "kniha-2": BookTheme2,
  "kniha-3": BookTheme3,
  "casova-osa": TimelineTheme,
  "casova-osa-2": TimelineTheme2,
  "casova-osa-3": TimelineTheme3,
  editorial: EditorialTheme,
  prani: WishesTheme,
  hostovnicek: WishCardsTheme,
  "redlichovi-klasicky": RedlichoviClassic,
  "redlichovi-editorial": RedlichoviEditorial,
  "redlichovi-casova-osa": RedlichoviTimeline,
};

/** Komponenta pro vykreslení alba z dat: zvolená šablona, pokud už je převedená, jinak výchozí. */
export function resolveTheme(id?: string | null): { id: TemplateId; Component: ComponentType<ThemeProps> } {
  const wanted = normalizeTemplateId(id);
  const C = COMPONENTS[wanted];
  if (C) return { id: wanted, Component: C };
  return { id: DEFAULT_TEMPLATE, Component: COMPONENTS[DEFAULT_TEMPLATE]! };
}

// Kontrola konzistence katalogu a registru (spadne už při buildu/SSR, ne až u klienta).
for (const t of TEMPLATES) {
  if (t.ready !== Boolean(COMPONENTS[t.id])) {
    throw new Error(`Šablona ${t.id}: catalog.ready=${t.ready}, ale komponenta ${COMPONENTS[t.id] ? "existuje" : "chybí"}`);
  }
}
