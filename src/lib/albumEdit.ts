/**
 * Čistá logika editoru alba (Upravit album): prohození fotek, přesun do kapitoly a mapování
 * <img> z vykreslené šablony zpět na id fotky. Bez importů, aby šla testovat přímo v Node.
 */

export type EditPhoto = { id: string; src: string; thumb?: string | null };
export type EditChapter<P extends EditPhoto = EditPhoto> = { id: string; photos: P[] };

/** Prohodí dvě fotky (i mezi kapitolami). Vrací stejný objekt, když není co měnit. */
export function swapPhotos<C extends EditChapter>(chapters: C[], a: string, b: string): C[] {
  if (a === b) return chapters;
  const pa = locate(chapters, a);
  const pb = locate(chapters, b);
  if (!pa || !pb) return chapters;
  const next = chapters.map((c) => ({ ...c, photos: [...c.photos] }));
  const A = next[pa.ci].photos[pa.pi];
  next[pa.ci].photos[pa.pi] = next[pb.ci].photos[pb.pi];
  next[pb.ci].photos[pb.pi] = A;
  return next;
}

/** Přesune fotku na konec jiné kapitoly. */
export function moveToChapter<C extends EditChapter>(chapters: C[], id: string, chapterId: string): C[] {
  const p = locate(chapters, id);
  const ti = chapters.findIndex((c) => c.id === chapterId);
  if (!p || ti < 0 || p.ci === ti) return chapters;
  const next = chapters.map((c) => ({ ...c, photos: [...c.photos] }));
  const [moving] = next[p.ci].photos.splice(p.pi, 1);
  next[ti].photos.push(moving);
  return next;
}

/** Tělo PUT /photos/order: všechny fotky v aktuálním pořadí s kapitolou. */
export function orderItems(chapters: EditChapter[]): { id: string; chapter: string }[] {
  return chapters.flatMap((c) => c.photos.map((p) => ({ id: p.id, chapter: c.id })));
}

/** Upraví jednu fotku (neměnně). */
export function patchPhoto<C extends EditChapter>(chapters: C[], id: string, patch: Partial<C["photos"][number]>): C[] {
  return chapters.map((c) => (c.photos.some((p) => p.id === id)
    ? { ...c, photos: c.photos.map((p) => (p.id === id ? { ...p, ...patch } : p)) }
    : c));
}

/**
 * Klíč URL fotky bez query (podepsané S3 URL se liší podpisem, cesta ne).
 * Rozbalí i next/image adresu (/_next/image?url=…).
 */
export function srcKey(src: string, base = REL): string {
  try {
    const u = new URL(src, base);
    if (u.pathname.endsWith("/_next/image")) {
      const inner = u.searchParams.get("url");
      if (inner) return srcKey(inner);
    }
    // relativní cesta (/public) → jen cesta, ať nezáleží na doméně stránky
    return u.origin === REL_ORIGIN || u.origin === new URL(base).origin ? u.pathname : u.origin + u.pathname;
  } catch {
    return src.split("?")[0].split("#")[0];
  }
}

const REL = "http://relative.invalid/";
const REL_ORIGIN = "http://relative.invalid";

/** Mapa klíč URL (src i náhled) → id fotky. */
export function buildSrcIndex(chapters: EditChapter[], base?: string): Map<string, string> {
  const m = new Map<string, string>();
  for (const c of chapters) for (const p of c.photos) {
    m.set(srcKey(p.src, base), p.id);
    if (p.thumb) m.set(srcKey(p.thumb, base), p.id);
  }
  return m;
}

/**
 * Titulní fotka bývá zároveň v galerii. Aby editor poznal, které <img> je titulní, dostane šablona
 * v editoru src titulní fotky s fragmentem (#…) – fragment se na server neposílá, podpis S3 platí dál.
 */
export const HERO_MARK = "#dzn-hero";

export function markHero(src: string | undefined): string | undefined {
  return src ? src.split("#")[0] + HERO_MARK : src;
}

function isHeroSrc(src: string, base = REL): boolean {
  try {
    const u = new URL(src, base);
    if (u.pathname.endsWith("/_next/image")) {
      const inner = u.searchParams.get("url");
      if (inner) return isHeroSrc(inner);
    }
    return u.hash === HERO_MARK;
  } catch {
    return src.endsWith(HERO_MARK);
  }
}

/** Fotka pro <img> ze šablony (podle src, případně prvního kandidáta srcset) a zda jde o titulní. */
export function photoForImg(img: { src?: string; currentSrc?: string; getAttribute?: (n: string) => string | null },
  index: Map<string, string>, base?: string): { id: string; hero: boolean } | null {
  const cands = [img.getAttribute?.("src") ?? undefined, img.src, img.currentSrc,
    img.getAttribute?.("srcset")?.split(",")[0]?.trim().split(/\s+/)[0]];
  for (const s of cands) {
    if (!s) continue;
    const id = index.get(srcKey(s, base));
    if (id) return { id, hero: isHeroSrc(s, base) };
  }
  return null;
}

function locate(chapters: EditChapter[], id: string): { ci: number; pi: number } | null {
  for (let ci = 0; ci < chapters.length; ci++) {
    const pi = chapters[ci].photos.findIndex((p) => p.id === id);
    if (pi >= 0) return { ci, pi };
  }
  return null;
}
