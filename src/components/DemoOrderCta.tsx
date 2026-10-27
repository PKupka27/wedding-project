import { isTemplateId, type TemplateId } from "@/themes/catalog";

/** Hlavní web (formulář poptávky). Lokálně lze přepsat NEXT_PUBLIC_MAIN_SITE_URL. */
const MAIN_SITE_URL = process.env.NEXT_PUBLIC_MAIN_SITE_URL ?? "https://dneszitranavzdy.cz";

/** Odkaz na formulář poptávky s předvyplněnou šablonou (`?sablona=<id>`, čte ho ContactForm hlavního webu). */
export function orderUrl(templateId: TemplateId | string): string {
  const q = isTemplateId(templateId) ? `?sablona=${encodeURIComponent(templateId)}` : "";
  return `${MAIN_SITE_URL}/${q}#kontakt`;
}

/**
 * Plovoucí tlačítko „Chci tuhle šablonu“ na ukázkových albech (demo). Vede na formulář poptávky
 * na hlavním webu s předvyplněnou šablonou. Nepoužívat u skutečných alb párů.
 */
export function DemoOrderCta({ templateId }: { templateId: TemplateId }) {
  return (
    <a
      href={orderUrl(templateId)}
      aria-label="Chci tuhle šablonu – přejít na nezávaznou poptávku"
      className="fixed bottom-4 right-4 z-40 rounded-full bg-amber-700 px-5 py-3 text-sm font-medium tracking-wide text-white shadow-lg ring-1 ring-white/30 transition-colors hover:bg-amber-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
      style={{ fontFamily: "var(--font-lato)" }}
    >
      Chci tuhle šablonu →
    </a>
  );
}
