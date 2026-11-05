/**
 * Rozložení rámečků (slotů) pro editor rámečků v /sprava. Zrcadlí, jak jednotlivé šablony skládají
 * fotky kapitoly (components/themes/*): řádky, stránky knihy, mřížky, časová osa, sloupce.
 * Pořadí slotů = pořadí fotek v kapitole (to, co čte veřejné album), takže přetažení fotky do
 * rámečku = změna pořadí / kapitoly fotky. Při změně logiky v šabloně je potřeba upravit i tady.
 */
import { normalizeTemplateId, type TemplateId } from "./catalog";

export type FramePhoto = { id: string; portrait?: boolean; gift?: boolean };
export type Slot = { index: number; aspect: string };
export type FrameGroup = { label?: string; cols: number; slots: Slot[] };
export type ChapterFrames = { groups: FrameGroup[]; hidden: number[]; giftIndex?: number };

type Kind =
  | { k: "rows"; per: number }
  | { k: "pack"; target: number }
  | { k: "gridTrim"; cols: number }
  | { k: "grid"; cols: number }
  | { k: "pages"; size: number }
  | { k: "pattern"; pattern: number[] }
  | { k: "timeline" }
  | { k: "list" }
  | { k: "columns"; cycle: number[] };

/** Všech 18 šablon z themes/catalog.ts. */
export const LAYOUTS: Record<TemplateId, { kind: Kind; note: string }> = {
  "tm-svetlo": { kind: { k: "pack", target: 3.5 }, note: "Řádky podle orientace fotek (na šířku zabírá víc místa)" },
  "tm-zlato": { kind: { k: "pack", target: 3.0 }, note: "Řádky podle orientace fotek" },
  "tm-louka": { kind: { k: "gridTrim", cols: 3 }, note: "Mřížka po 3, neúplný poslední řádek se nezobrazí" },
  klasicky: { kind: { k: "rows", per: 3 }, note: "Řádky po 3 fotkách" },
  moderni: { kind: { k: "rows", per: 3 }, note: "Řádky po 3 fotkách" },
  romanticke: { kind: { k: "rows", per: 3 }, note: "Řádky po 3 fotkách" },
  "redlichovi-klasicky": { kind: { k: "rows", per: 3 }, note: "Řádky po 3 fotkách" },
  kniha: { kind: { k: "pages", size: 5 }, note: "Stránky knihy po 5 fotkách" },
  "kniha-2": { kind: { k: "pages", size: 5 }, note: "Stránky knihy po 5 fotkách" },
  "kniha-3": { kind: { k: "pattern", pattern: [2, 2, 3, 2, 3] }, note: "Stránky zápisníku po 2 a 3 fotkách" },
  "casova-osa": { kind: { k: "timeline" }, note: "Časová osa, fotky střídavě vlevo a vpravo" },
  "casova-osa-2": { kind: { k: "timeline" }, note: "Časová osa, fotky střídavě vlevo a vpravo" },
  "redlichovi-casova-osa": { kind: { k: "timeline" }, note: "Časová osa, fotky střídavě vlevo a vpravo" },
  "casova-osa-3": { kind: { k: "grid", cols: 3 }, note: "Mřížka po 3 fotkách" },
  editorial: { kind: { k: "columns", cycle: [3, 2, 3, 2, 3] }, note: "Časopisecké sloupce (čte se po sloupcích)" },
  "redlichovi-editorial": { kind: { k: "columns", cycle: [3, 2, 3, 2, 3] }, note: "Časopisecké sloupce (čte se po sloupcích)" },
  prani: { kind: { k: "grid", cols: 2 }, note: "Karty s přáními po 2" },
  hostovnicek: { kind: { k: "list" }, note: "Kartičky pod sebou" },
};

const ratio = (p: FramePhoto) => (p.portrait ? 2 / 3 : 3 / 2);
const aspectOf = (p?: FramePhoto) => (p?.portrait ? "2/3" : "3/2");

/**
 * Rámečky pro všechny kapitoly. `pageOffset` u kniha-3 pokračuje přes kapitoly (jako v BookTheme3).
 */
export function chapterFrames(templateId: string | null | undefined, chapters: { photos: FramePhoto[] }[]): ChapterFrames[] {
  const id = normalizeTemplateId(templateId);
  const { kind } = LAYOUTS[id];
  let pageNum = 0;
  let pageNo = 1;
  return chapters.map(({ photos }, chIdx) => {
    const all = photos.map((p, index) => ({ p, index }));
    const groups: FrameGroup[] = [];
    const hidden: number[] = [];
    let giftIndex: number | undefined;
    const slot = (x: { p: FramePhoto; index: number }, aspect?: string): Slot => ({ index: x.index, aspect: aspect ?? aspectOf(x.p) });
    switch (kind.k) {
      case "rows":
        for (let i = 0; i < all.length; i += kind.per) groups.push({ cols: kind.per, slots: all.slice(i, i + kind.per).map((x) => slot(x)) });
        break;
      case "pack": {
        let row: typeof all = [];
        let sum = 0;
        for (const x of all) {
          const r = ratio(x.p);
          if (row.length > 0 && sum + r > kind.target + 0.1) { groups.push({ cols: row.length, slots: row.map((y) => slot(y)) }); row = [x]; sum = r; }
          else { row.push(x); sum += r; }
        }
        if (row.length) groups.push({ cols: row.length, slots: row.map((y) => slot(y)) });
        break;
      }
      case "gridTrim": {
        const gift = all.find((x) => x.p.gift);
        if (gift) giftIndex = gift.index;
        const normal = all.filter((x) => !x.p.gift);
        const keep = normal.length - (normal.length % kind.cols);
        normal.slice(keep).forEach((x) => hidden.push(x.index));
        for (let i = 0; i < keep; i += kind.cols) groups.push({ cols: kind.cols, slots: normal.slice(i, i + kind.cols).map((x) => slot(x, "1/1")) });
        break;
      }
      case "grid":
        for (let i = 0; i < all.length; i += kind.cols) groups.push({ cols: kind.cols, slots: all.slice(i, i + kind.cols).map((x) => slot(x)) });
        break;
      case "pages":
        for (let i = 0; i < all.length; i += kind.size) {
          const page = all.slice(i, i + kind.size);
          groups.push({ label: `Strana ${pageNo++}`, cols: Math.min(3, page.length), slots: page.map((x, j) => slot(x, j === 0 ? "3/2" : "1/1")) });
        }
        break;
      case "pattern": {
        let i = 0;
        while (i < all.length) {
          const n = kind.pattern[pageNum % kind.pattern.length];
          const page = all.slice(i, i + n);
          groups.push({ label: `Strana ${pageNo++}`, cols: page.length, slots: page.map((x) => slot(x)) });
          i += page.length;
          pageNum++;
        }
        break;
      }
      case "timeline":
      case "list":
        all.forEach((x) => groups.push({ cols: 1, slots: [slot(x)] }));
        break;
      case "columns": {
        // CSS columns (počet sloupců se střídá po kapitolách): čte se shora dolů po sloupcích; prohlížeč
        // vyrovnává sloupce podle výšky, takže rozdělení je přibližné
        const cols = kind.cycle[chIdx % kind.cycle.length];
        const per = Math.ceil(all.length / cols) || 0;
        for (let c = 0; c < cols && per > 0; c++) {
          const col = all.slice(c * per, (c + 1) * per);
          if (col.length) groups.push({ label: `Sloupec ${c + 1}`, cols: 1, slots: col.map((x) => slot(x)) });
        }
        break;
      }
    }
    return { groups, hidden, giftIndex };
  });
}

export function layoutNote(templateId: string | null | undefined): string {
  return LAYOUTS[normalizeTemplateId(templateId)].note;
}

/** Přesun fotky do rámečku: prohození s fotkou, která v rámečku je (nebo vložení na konec kapitoly). */
export function dropIntoFrame<P extends { id: string }>(
  chapters: { id: string; photos: P[] }[], photoId: string, toChapter: string, toIndex: number,
): { id: string; photos: P[] }[] {
  const next = chapters.map((c) => ({ ...c, photos: [...c.photos] }));
  const from = next.find((c) => c.photos.some((p) => p.id === photoId));
  const to = next.find((c) => c.id === toChapter);
  if (!from || !to) return chapters;
  const fi = from.photos.findIndex((p) => p.id === photoId);
  const moving = from.photos[fi];
  const occupant = to.photos[toIndex];
  if (occupant?.id === photoId) return chapters;
  if (occupant) {
    to.photos[toIndex] = moving;
    from.photos[fi] = occupant;
  } else {
    from.photos.splice(fi, 1);
    to.photos.push(moving);
  }
  return next;
}
