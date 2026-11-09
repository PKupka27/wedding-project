/**
 * Ohnisko ořezu fotky (CSS object-position) – sdílené veřejným albem i editorem alba.
 * Šablony skládají fotky do pevných rámečků (často širokých pásů), takže fotka bez nastaveného
 * ohniska se ořízne kolem středu a lidem chybí hlavy. Výchozí ohnisko proto míří výš:
 * u fotky na výšku k horní pětině, u fotky na šířku k horní třetině (pravidlo z CLAUDE.md).
 * Ruční nastavení páru (Upravit album) má vždy přednost.
 */

export type Focus = { x: number; y: number };

export const PORTRAIT_DEFAULT = "50% 20%";
export const LANDSCAPE_DEFAULT = "50% 35%";

/** Výchozí ohnisko podle orientace fotky. */
export function defaultFocus(portrait?: boolean | null): string {
  return portrait ? PORTRAIT_DEFAULT : LANDSCAPE_DEFAULT;
}

/** Ohnisko, se kterým se fotka skutečně vykreslí: ruční, jinak výchozí podle orientace. */
export function effectiveFocus(objectPosition: string | null | undefined, portrait?: boolean | null): string {
  const op = objectPosition?.trim();
  return op ? op : defaultFocus(portrait);
}

const KEYWORDS: Record<string, number> = { left: 0, top: 0, center: 50, right: 100, bottom: 100 };

/** CSS object-position → procenta (podporuje „x% y%“, „top“, „left top“, „center“…). */
export function parseFocus(op?: string | null): Focus {
  const parts = (op ?? "").trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { x: 50, y: 50 };
  const val = (s: string): number | null => {
    if (s in KEYWORDS) return KEYWORDS[s];
    const m = s.match(/^(-?\d+(?:\.\d+)?)%$/);
    return m ? clamp(parseFloat(m[1])) : null;
  };
  if (parts.length === 1) {
    const p = parts[0];
    if (p === "top" || p === "bottom") return { x: 50, y: KEYWORDS[p] };
    const v = val(p);
    return { x: v ?? 50, y: 50 };
  }
  let [a, b] = parts;
  // „top left“ → prohodit na „left top“
  if ((a === "top" || a === "bottom") && (b === "left" || b === "right" || b === "center")) [a, b] = [b, a];
  return { x: val(a) ?? 50, y: val(b) ?? 50 };
}

export function formatFocus(f: Focus): string {
  return `${Math.round(clamp(f.x))}% ${Math.round(clamp(f.y))}%`;
}

function clamp(n: number): number {
  return Math.min(100, Math.max(0, n));
}
