"use client";

/**
 * Upravit album – živý editor nad skutečnou šablonou.
 *
 * Vykreslí zvolenou šablonu (themes/registry) přesně s daty, která uvidí hosté (toAlbumData),
 * a nad ní editační vrstvu. Šablony se kvůli tomu nemění: editor najde fotky ve vykresleném DOM
 * podle src <img> (buildSrcIndex / photoForImg) a zachytává události v capture fázi, takže
 * lightbox ani odkazy šablony se v editoru neotevřou. Veřejné /[slug] tuto komponentu nepoužívá.
 *
 * Ovládání (vychází z původního prototypu /edit – PhotoSlot, PhotoLibrary, EditorToolbar):
 *  - klik / klepnutí na fotku → vybrat; panel dole: ohnisko (výřez), kapitola, titulní fotka
 *  - tažení vybrané fotky → posun výřezu přímo v rámečku šablony
 *  - tažení jiné fotky (myš) → prohození s fotkou, na kterou ji pustíte (i mezi kapitolami)
 *  - mobil: vybrat → „Prohodit s…“ → klepnout na druhou fotku
 *  - titulní fotka: klik na ni → „Vybrat jinou“ nebo upravit výřez
 * Vše se hned ukládá přes stejné endpointy jako správa (PUT /photos/order, PATCH /photos/{id}, PATCH /album).
 */

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { ArrangeResult } from "@/app/[slug]/sprava/actions";
import type { BoardChapter, BoardPhoto } from "@/components/sprava/ArrangeBoard";
import type { WeddingContext } from "@/types/wedding";
import { resolveTheme } from "@/themes/registry";
import { TEMPLATES, normalizeTemplateId, type TemplateId } from "@/themes/catalog";
import { chapterFrames } from "@/themes/frames";
import { toAlbumData } from "@/lib/albumPhotos";
import { effectiveFocus, formatFocus, parseFocus, type Focus } from "@/lib/photoFocus";
import { buildSrcIndex, markHero, moveToChapter, orderItems, patchPhoto, photoForImg, swapPhotos } from "@/lib/albumEdit";

type Actions = {
  saveOrder: (items: { id: string; chapter: string }[]) => Promise<ArrangeResult>;
  savePhoto: (id: string, patch: { objectPosition?: string }) => Promise<ArrangeResult>;
  saveAlbum: (patch: { templateId?: string; heroPhotoId?: string }) => Promise<ArrangeResult>;
};

export interface AlbumLiveEditorProps extends Actions {
  slug: string;
  wedding: WeddingContext;
  apiUrl?: string;
  initialChapters: BoardChapter[];
  initialHeroPhotoId?: string | null;
  initialTemplateId?: string | null;
}

type Sel = { id: string; hero: boolean };
type Pick = { mode: "swap"; id: string } | { mode: "hero" };
type Gesture = {
  pointerId: number; pointerType: string; x: number; y: number; sel: Sel | null; fromLibrary?: string;
  el: HTMLElement | null; kind: "pending" | "pan" | "drag" | "none"; startFocus?: Focus; rect?: DOMRect; focus?: string;
};

const ATTR = "data-edit-photo-id";
const HERO_ATTR = "data-edit-hero";
const SEL_ATTR = "data-edit-selected";
const DROP_ATTR = "data-edit-drop";

function useSaver() {
  const [st, setSt] = useState<{ pending: number; error: string | null; saved: boolean }>({ pending: 0, error: null, saved: false });
  const chain = useRef<Promise<unknown>>(Promise.resolve());
  const run = useCallback((job: () => Promise<ArrangeResult>) => {
    setSt((s) => ({ ...s, pending: s.pending + 1 }));
    chain.current = chain.current.then(job).then(
      (r) => setSt((s) => ({ pending: s.pending - 1, error: r.ok ? null : r.error, saved: r.ok })),
      () => setSt((s) => ({ pending: s.pending - 1, error: "Uložení se nezdařilo.", saved: false })),
    );
  }, []);
  return { ...st, run };
}

export function AlbumLiveEditor({ slug, wedding, apiUrl, initialChapters, initialHeroPhotoId, initialTemplateId, saveOrder, savePhoto, saveAlbum }: AlbumLiveEditorProps) {
  const [chapters, setChapters] = useState<BoardChapter[]>(initialChapters);
  const [heroId, setHeroId] = useState<string | null>(initialHeroPhotoId || null);
  const [templateId, setTemplateId] = useState<TemplateId>(normalizeTemplateId(initialTemplateId));
  const [sel, setSel] = useState<Sel | null>(null);
  const [pick, setPick] = useState<Pick | null>(null);
  const [drawer, setDrawer] = useState(false);
  const [ghost, setGhost] = useState<{ x: number; y: number; src: string } | null>(null);
  /** skutečné object-position vybrané fotky v šabloně (titulní fotky mají výchozí výřez podle šablony) */
  const [selDomFocus, setSelDomFocus] = useState<string | null>(null);
  const [heroRect, setHeroRect] = useState<{ top: number; left: number } | null>(null);
  const saver = useSaver();
  const rootRef = useRef<HTMLDivElement>(null);
  const selBoxRef = useRef<HTMLDivElement>(null);
  const dropBoxRef = useRef<HTMLDivElement>(null);
  const gesture = useRef<Gesture | null>(null);
  const cropTimers = useRef(new Map<string, ReturnType<typeof setTimeout>>());

  // ── data pro šablonu: stejná cesta jako veřejné album ──────────────────────
  const album = useMemo(() => toAlbumData({
    chapters: chapters.map((c) => ({ ...c, photos: c.photos.map((p) => ({ ...p, portrait: !!p.portrait })) })),
    heroPhotoId: heroId,
  }), [chapters, heroId]);
  const { Component } = resolveTheme(templateId);
  const allPhotos = useMemo(() => chapters.flatMap((c) => c.photos.map((p) => ({ ...p, chapterId: c.id, chapterTitle: c.title }))), [chapters]);
  const byId = useMemo(() => new Map(allPhotos.map((p) => [p.id, p])), [allPhotos]);
  const srcIndex = useMemo(() => buildSrcIndex(chapters), [chapters]);
  const heroPhoto = useMemo(() => album?.heroSrc ? allPhotos.find((p) => p.src === album.heroSrc) ?? null : null, [album, allPhotos]);
  const heroAuto = !heroId || !byId.has(heroId);
  const hidden = useMemo(() => {
    const frames = chapterFrames(templateId, chapters);
    return chapters.flatMap((c, ci) => frames[ci].hidden.map((i) => c.photos[i]).filter(Boolean));
  }, [templateId, chapters]);

  // ── označení <img> ve vykreslené šabloně ───────────────────────────────────
  const selRef = useRef(sel);
  selRef.current = sel;
  /** Rámeček nad fotkou ve vrstvě editoru (outline na <img> by zakryly překryvy šablony). */
  const placeBox = useCallback((box: HTMLDivElement | null, el: Element | null) => {
    const root = rootRef.current;
    if (!box || !root) return;
    const r = el?.getBoundingClientRect();
    if (!r || r.width === 0) { box.style.display = "none"; return; }
    const rr = root.getBoundingClientRect();
    Object.assign(box.style, { display: "block", top: `${r.top - rr.top}px`, left: `${r.left - rr.left}px`, width: `${r.width}px`, height: `${r.height}px` });
  }, []);

  const tag = useCallback(() => {
    const root = rootRef.current;
    if (!root) return;
    let heroEl: Element | null = null;
    let selEl: Element | null = null;
    root.querySelectorAll("img").forEach((img) => {
      const hit = photoForImg(img, srcIndex, location.href);
      if (!hit) { img.removeAttribute(ATTR); img.removeAttribute(HERO_ATTR); img.removeAttribute(SEL_ATTR); return; }
      if (img.getAttribute(ATTR) !== hit.id) img.setAttribute(ATTR, hit.id);
      if (hit.hero) img.setAttribute(HERO_ATTR, ""); else img.removeAttribute(HERO_ATTR);
      img.draggable = false;
      const s = selRef.current;
      if (s && s.id === hit.id && s.hero === hit.hero) {
        img.setAttribute(SEL_ATTR, "");
        if (!selEl && img.getBoundingClientRect().width > 0) selEl = img;
      } else img.removeAttribute(SEL_ATTR);
      if (hit.hero && !heroEl && img.getBoundingClientRect().width > 0) heroEl = img;
    });
    placeBox(selBoxRef.current, selEl);
    const dom = selEl ? getComputedStyle(selEl as Element).objectPosition : null;
    setSelDomFocus((prev) => (prev === dom ? prev : dom));
    if (heroEl) {
      const r = (heroEl as Element).getBoundingClientRect();
      const rr = root.getBoundingClientRect();
      setHeroRect((prev) => {
        const next = { top: Math.max(0, r.top - rr.top), left: Math.max(0, r.left - rr.left) };
        return prev && prev.top === next.top && prev.left === next.left ? prev : next;
      });
    } else setHeroRect(null);
  }, [srcIndex, placeBox]);

  useLayoutEffect(() => { tag(); });
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    let raf = 0;
    const schedule = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(tag); };
    const mo = new MutationObserver(schedule);
    mo.observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ["src", "srcset", "class", "style"] });
    const ro = new ResizeObserver(schedule);
    ro.observe(root);
    return () => { mo.disconnect(); ro.disconnect(); cancelAnimationFrame(raf); };
  }, [tag]);

  // ── akce ───────────────────────────────────────────────────────────────────
  const commitOrder = useCallback((next: BoardChapter[]) => {
    setChapters(next);
    saver.run(() => saveOrder(orderItems(next)));
  }, [saveOrder, saver]);

  const swap = useCallback((a: string, b: string) => {
    if (a === b) return;
    commitOrder(swapPhotos(chapters, a, b));
  }, [chapters, commitOrder]);

  const setFocus = useCallback((id: string, op: string) => {
    setChapters((cs) => patchPhoto(cs, id, { objectPosition: op }));
    const t = cropTimers.current.get(id);
    if (t) clearTimeout(t);
    cropTimers.current.set(id, setTimeout(() => saver.run(() => savePhoto(id, { objectPosition: op })), 400));
  }, [savePhoto, saver]);

  const chooseHero = useCallback((id: string | null) => {
    setHeroId(id);
    saver.run(() => saveAlbum({ heroPhotoId: id ?? "" }));
  }, [saveAlbum, saver]);

  const chooseTemplate = (id: TemplateId) => {
    setTemplateId(id);
    saver.run(() => saveAlbum({ templateId: id }));
  };

  const applyPick = useCallback((target: Sel) => {
    if (!pick) return false;
    if (pick.mode === "swap") {
      swap(pick.id, target.id);
      setSel({ id: pick.id, hero: false });
    } else {
      chooseHero(target.id);
      setSel({ id: target.id, hero: true });
    }
    setPick(null);
    return true;
  }, [pick, swap, chooseHero]);

  // ── hledání fotky pod ukazatelem (i pod popisky a gradienty šablony) ───────
  const hitAt = useCallback((x: number, y: number): { sel: Sel; el: HTMLElement } | null => {
    const root = rootRef.current;
    if (!root) return null;
    for (const el of document.elementsFromPoint(x, y)) {
      if (!root.contains(el)) continue;
      if ((el as HTMLElement).closest?.("[data-editor-ui]")) return null;
      const id = el.getAttribute(ATTR);
      if (id && el instanceof HTMLElement) return { sel: { id, hero: el.hasAttribute(HERO_ATTR) }, el };
    }
    return null;
  }, []);

  const elementsFor = (s: Sel) => Array.from(rootRef.current?.querySelectorAll<HTMLElement>(`img[${ATTR}="${CSS.escape(s.id)}"]`) ?? []);

  const clearDrop = () => {
    rootRef.current?.querySelectorAll(`[${DROP_ATTR}]`).forEach((e) => e.removeAttribute(DROP_ATTR));
    placeBox(dropBoxRef.current, null);
  };

  // ── gesta: pointer události ve window, start v capture fázi ────────────────
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const g = gesture.current;
      if (!g || e.pointerId !== g.pointerId) return;
      const dx = e.clientX - g.x, dy = e.clientY - g.y;
      if (g.kind === "pending" && Math.hypot(dx, dy) > 6) {
        const s = selRef.current;
        if (!g.fromLibrary && g.sel && s && s.id === g.sel.id && s.hero === g.sel.hero && g.el) {
          g.kind = "pan";
          g.rect = g.el.getBoundingClientRect();
          g.startFocus = parseFocus(g.el.style.objectPosition || effectiveFocus(byId.get(g.sel.id)?.objectPosition, byId.get(g.sel.id)?.portrait));
        } else if (g.pointerType !== "touch" || g.fromLibrary) {
          g.kind = "drag";
        } else {
          g.kind = "none"; // na dotyku tažením nevybrané fotky se jen scrolluje
        }
      }
      if (g.kind === "pan" && g.sel && g.rect && g.startFocus) {
        e.preventDefault();
        const op = formatFocus({ x: g.startFocus.x - (dx / g.rect.width) * 100, y: g.startFocus.y - (dy / g.rect.height) * 100 });
        g.focus = op;
        elementsFor(g.sel).forEach((el) => { el.style.objectPosition = op; });
      }
      if (g.kind === "drag") {
        e.preventDefault();
        const id = g.fromLibrary ?? g.sel?.id;
        const p = id ? byId.get(id) : undefined;
        setGhost(p ? { x: e.clientX, y: e.clientY, src: p.thumb ?? p.src } : null);
        clearDrop();
        const t = hitAt(e.clientX, e.clientY);
        if (t && t.sel.id !== id) { t.el.setAttribute(DROP_ATTR, ""); placeBox(dropBoxRef.current, t.el); }
        // během posunu výřezu drží rámeček výběru pozici
      } else if (g.kind === "pan") {
        placeBox(selBoxRef.current, g.el);
      }
    };
    const onUp = (e: PointerEvent) => {
      const g = gesture.current;
      if (!g || e.pointerId !== g.pointerId) return;
      gesture.current = null;
      setGhost(null);
      clearDrop();
      if (g.kind === "pan" && g.sel && g.focus) setFocus(g.sel.id, g.focus);
      else if (g.kind === "drag") {
        const id = g.fromLibrary ?? g.sel?.id;
        const t = hitAt(e.clientX, e.clientY);
        if (id && t) {
          if (t.sel.hero) { chooseHero(id); setSel({ id, hero: true }); }
          else { swap(id, t.sel.id); setSel({ id, hero: false }); }
        }
      } else if (g.kind === "pending" && g.sel && !g.fromLibrary) {
        if (!applyPick(g.sel)) setSel(g.sel);
      }
    };
    window.addEventListener("pointermove", onMove, { passive: false });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, [byId, hitAt, setFocus, swap, chooseHero, applyPick]);

  const onPointerDownCapture = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    const t = hitAt(e.clientX, e.clientY);
    if (!t) return;
    e.preventDefault();
    e.stopPropagation();
    gesture.current = { pointerId: e.pointerId, pointerType: e.pointerType, x: e.clientX, y: e.clientY, sel: t.sel, el: t.el, kind: "pending" };
  };
  const onClickCapture = (e: React.MouseEvent) => {
    const t = hitAt(e.clientX, e.clientY);
    const link = (e.target as HTMLElement).closest?.("a");
    if (t || link) { e.preventDefault(); e.stopPropagation(); }
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") { setPick(null); setSel(null); }
  };

  // vybraná fotka → do zorného pole (z knihovny nebo po prohození)
  const scrollTo = (id: string) => {
    const el = elementsFor({ id, hero: false }).find((x) => !x.hasAttribute(HERO_ATTR) && x.getBoundingClientRect().width > 0);
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
    return !!el;
  };

  // vybraná fotka nesmí zůstat pod panelem dole ani pod lištou nahoře
  const selKey = sel ? `${sel.id}:${sel.hero}` : "";
  useEffect(() => {
    if (!selKey) return;
    const t = setTimeout(() => {
      const s = selRef.current;
      if (!s) return;
      const el = elementsFor(s).find((x) => x.hasAttribute(HERO_ATTR) === s.hero && x.getBoundingClientRect().width > 0);
      if (!el) return;
      const r = el.getBoundingClientRect();
      const top = 90, panel = window.innerWidth >= 640 ? 290 : 470;
      const room = window.innerHeight - panel - top;
      if (r.top >= top && r.bottom <= window.innerHeight - panel) return;
      const delta = r.height >= room ? r.top - top : r.top - top - (room - r.height) / 2;
      window.scrollBy({ top: delta, behavior: "smooth" });
    }, 60);
    return () => clearTimeout(t);
  }, [selKey]);

  const selPhoto = sel ? byId.get(sel.id) : undefined;
  const label = TEMPLATES.find((t) => t.id === templateId)?.label ?? templateId;

  if (allPhotos.length === 0 || !album) {
    return (
      <div className="mx-auto max-w-xl px-6 py-24 text-center text-stone-600">
        <p className="mb-4">V albu zatím nejsou žádné fotky.</p>
        <a href={`/${slug}/sprava?tab=fotky`} className="rounded-full bg-stone-800 px-5 py-2.5 text-sm text-white">Nahrát fotky</a>
      </div>
    );
  }

  return (
    <div onKeyDown={onKeyDown} className={`min-h-screen bg-stone-100 ${sel ? "pb-[26rem] sm:pb-72" : ""}`}>
      <style>{`
        .album-edit-root img[${ATTR}] { cursor: grab; }
        .album-edit-root.picking img[${ATTR}] { cursor: copy; }
        .album-edit-root img[${SEL_ATTR}] { cursor: move; touch-action: none; }
      `}</style>

      {/* ── horní lišta ── */}
      <header data-editor-ui className="sticky top-0 z-[100] border-b border-stone-200 bg-white/95 px-3 py-2 text-sm shadow-sm backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2">
          <a href={`/${slug}/sprava?tab=upravit`} className="text-stone-500 hover:text-stone-800">← Správa alba</a>
          <p className="font-medium text-stone-800">Upravit album</p>
          <label className="flex items-center gap-2 text-stone-600">Šablona
            <select value={templateId} onChange={(e) => chooseTemplate(e.target.value as TemplateId)}
              className="rounded-full border border-stone-300 bg-white px-3 py-1 text-stone-800">
              {TEMPLATES.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
            </select>
          </label>
          <button type="button" onClick={() => setDrawer((d) => !d)} aria-expanded={drawer}
            className="rounded-full border border-stone-300 px-3 py-1 text-stone-700 hover:bg-stone-50">
            Všechny fotky ({allPhotos.length}){hidden.length > 0 && <span className="ml-1 text-amber-700">· {hidden.length} skryto</span>}
          </button>
          <a href={`/${slug}`} target="_blank" rel="noreferrer" className="text-stone-500 underline hover:text-stone-800">Zobrazit jako host</a>
          <p aria-live="polite" className={`ml-auto ${saver.error ? "text-red-700" : "text-stone-500"}`}>
            {saver.error ?? (saver.pending > 0 ? "Ukládám…" : saver.saved ? "Uloženo ✓" : "Změny se ukládají hned")}
          </p>
        </div>
        <p className="mx-auto mt-1 max-w-6xl text-xs text-stone-500">
          {pick
            ? <>
                <span className="font-medium text-amber-800">
                  {pick.mode === "swap" ? "Klepněte na fotku, se kterou se má vybraná fotka prohodit." : "Klepněte na fotku, která bude titulní."}
                </span>{" "}
                <button type="button" onClick={() => setPick(null)} className="underline">Zrušit</button>
              </>
            : <>Takhle album uvidí hosté (šablona {label}). Klikněte na fotku a upravte výřez, nebo ji přetáhněte na jinou fotku a prohodí se. Na mobilu fotku vyberte a dejte „Prohodit s…“.</>}
        </p>
        {drawer && (
          <div className="mx-auto mt-2 max-w-6xl">
            {hidden.length > 0 && (
              <p className="mb-1 text-xs text-amber-800">
                Šablona {label} teď nezobrazí {hidden.length} {hidden.length === 1 ? "fotku" : hidden.length < 5 ? "fotky" : "fotek"} (označené).
                Přetáhněte je na fotku v albu, nebo zvolte jinou šablonu.
              </p>
            )}
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {allPhotos.map((p) => {
                const isHidden = hidden.some((h) => h.id === p.id);
                return (
                  <button key={p.id} type="button" title={p.chapterTitle}
                    onPointerDown={(e) => {
                      if (e.button !== 0) return;
                      gesture.current = { pointerId: e.pointerId, pointerType: e.pointerType, x: e.clientX, y: e.clientY, sel: null, el: null, kind: "pending", fromLibrary: p.id };
                    }}
                    onClick={() => {
                      if (applyPick({ id: p.id, hero: false })) return;
                      setSel({ id: p.id, hero: false });
                      scrollTo(p.id);
                    }}
                    aria-label={`Fotka z kapitoly ${p.chapterTitle}${isHidden ? " (šablona ji nezobrazí)" : ""}`}
                    className={`relative h-14 w-14 shrink-0 touch-pan-x overflow-hidden rounded-md ${sel?.id === p.id ? "ring-2 ring-amber-500" : ""} ${isHidden ? "ring-2 ring-dashed ring-amber-400" : ""}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.thumb ?? p.src} alt="" draggable={false} loading="lazy" className={`h-full w-full object-cover ${isHidden ? "opacity-60" : ""}`} />
                    {heroPhoto?.id === p.id && <span className="absolute left-0.5 top-0.5 rounded bg-white/90 px-1 text-[9px]">titulní</span>}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </header>

      {/* ── skutečná šablona ── */}
      <div ref={rootRef} className={`album-edit-root relative ${pick ? "picking" : ""}`}
        style={{ transform: "translateZ(0)" }} /* fixed prvky šablony (navigace) zůstanou uvnitř náhledu */
        onPointerDownCapture={onPointerDownCapture} onClickCapture={onClickCapture}
        onDragStartCapture={(e) => e.preventDefault()}>
        <div ref={selBoxRef} data-editor-ui aria-hidden className="pointer-events-none absolute z-[80] hidden rounded-sm border-4 border-amber-500" />
        <div ref={dropBoxRef} data-editor-ui aria-hidden className="pointer-events-none absolute z-[81] hidden rounded-sm border-4 border-dashed border-sky-500 bg-sky-500/15" />
        <Component chapters={album.chapters} wedding={wedding} apiUrl={apiUrl} heroSrc={markHero(album.heroSrc)} heroPosition={album.heroPosition} />
        {heroRect && heroPhoto && (
          <div data-editor-ui className="pointer-events-none absolute z-[90] m-3 max-w-[16rem] rounded-lg bg-white/95 px-3 py-2 text-xs text-stone-700 shadow"
            style={{ top: heroRect.top, left: heroRect.left }}>
            <p className="font-medium text-stone-800">Titulní fotka</p>
            <p>{heroAuto ? `Vybrána automaticky (${heroPhoto.portrait ? "první fotka" : "první fotka na šířku"}). Klikněte na ni a vyberte jinou.` : "Vybraná vámi. Klikněte na ni pro změnu nebo výřez."}</p>
          </div>
        )}
      </div>

      {ghost && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={ghost.src} alt="" className="pointer-events-none fixed z-[200] h-20 w-20 -translate-x-1/2 -translate-y-1/2 rounded-lg object-cover opacity-90 shadow-2xl ring-2 ring-white"
          style={{ left: ghost.x, top: ghost.y }} />
      )}

      {sel && selPhoto && !pick && (
        <SelectionPanel
          photo={selPhoto} shownFocus={selDomFocus} hero={sel.hero} heroAuto={heroAuto} heroAutoNote={heroPhoto?.portrait ? "první fotka" : "první fotka na šířku"} isHeroPhoto={heroPhoto?.id === selPhoto.id}
          chapters={chapters} chapterId={selPhoto.chapterId}
          onFocus={(op) => setFocus(selPhoto.id, op)}
          onSwap={() => setPick({ mode: "swap", id: selPhoto.id })}
          onPickHero={() => setPick({ mode: "hero" })}
          onMakeHero={() => chooseHero(selPhoto.id)}
          onAutoHero={() => chooseHero(null)}
          onMove={(cid) => { commitOrder(moveToChapter(chapters, selPhoto.id, cid)); setTimeout(() => scrollTo(selPhoto.id), 50); }}
          onClose={() => setSel(null)} />
      )}
    </div>
  );
}

// ── panel vybrané fotky ──────────────────────────────────────────────────────

function SelectionPanel({ photo, shownFocus, hero, heroAuto, heroAutoNote, isHeroPhoto, chapters, chapterId, onFocus, onSwap, onPickHero, onMakeHero, onAutoHero, onMove, onClose }: {
  photo: BoardPhoto & { chapterId: string; chapterTitle: string }; shownFocus: string | null; hero: boolean; heroAuto: boolean; heroAutoNote: string; isHeroPhoto: boolean;
  chapters: BoardChapter[]; chapterId: string;
  onFocus: (op: string) => void; onSwap: () => void; onPickHero: () => void; onMakeHero: () => void; onAutoHero: () => void;
  onMove: (chapterId: string) => void; onClose: () => void;
}) {
  const manual = !!photo.objectPosition?.trim();
  const f = parseFocus(manual ? photo.objectPosition : shownFocus && /%/.test(shownFocus) ? shownFocus : effectiveFocus(photo.objectPosition, photo.portrait));
  const boxRef = useRef<HTMLDivElement>(null);
  const setFromPointer = (e: React.PointerEvent) => {
    const r = boxRef.current?.getBoundingClientRect();
    if (!r) return;
    onFocus(formatFocus({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 }));
  };
  return (
    <div data-editor-ui role="dialog" aria-label={hero ? "Titulní fotka" : "Upravit fotku"}
      className="fixed inset-x-0 bottom-0 z-[110] mx-auto max-w-3xl rounded-t-2xl bg-white p-4 text-sm shadow-2xl">
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="shrink-0">
          <p className="mb-1 text-xs text-stone-500">Klepněte, kde jsou obličeje</p>
          <div ref={boxRef} className="relative h-40 w-full cursor-crosshair touch-none overflow-hidden rounded-lg bg-stone-900 sm:w-56"
            onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); setFromPointer(e); }}
            onPointerMove={(e) => { if (e.buttons) setFromPointer(e); }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo.thumb ?? photo.src} alt="" draggable={false} className="h-full w-full object-contain" />
            <span aria-hidden className="pointer-events-none absolute h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_2px_rgba(245,158,11,.9)]"
              style={{ left: `${f.x}%`, top: `${f.y}%` }} />
          </div>
        </div>
        <div className="flex-1 space-y-3">
          <div>
            <p className="font-medium text-stone-800">
              {hero ? "Titulní fotka" : `Fotka v kapitole „${photo.chapterTitle}“`}
            </p>
            <p className="text-xs text-stone-500">
              {hero
                ? (heroAuto ? `Vybraná automaticky (${heroAutoNote}). ` : "Vybraná vámi. ")
                : ""}
              {manual ? "Výřez jste nastavili ručně." : hero ? "Výřez je zatím výchozí podle šablony." : "Výřez je zatím automatický (míří k horní části fotky)."}
              {" "}Výsledek vidíte rovnou v albu. Fotku můžete posouvat i tažením přímo v albu.
            </p>
          </div>
          <label className="flex items-center gap-2">Vodorovně
            <input type="range" min={0} max={100} value={Math.round(f.x)} onChange={(e) => onFocus(formatFocus({ ...f, x: +e.target.value }))} className="flex-1" />
          </label>
          <label className="flex items-center gap-2">Svisle
            <input type="range" min={0} max={100} value={Math.round(f.y)} onChange={(e) => onFocus(formatFocus({ ...f, y: +e.target.value }))} className="flex-1" />
          </label>
          <div className="flex flex-wrap gap-2 text-xs">
            <button type="button" onClick={() => onFocus(formatFocus({ x: f.x, y: 10 }))} className="rounded-full border border-stone-300 px-3 py-1">Výš (hlavy)</button>
            <button type="button" onClick={() => onFocus("50% 50%")} className="rounded-full border border-stone-300 px-3 py-1">Na střed</button>
          </div>
          <div className="flex flex-wrap items-center gap-2 border-t border-stone-100 pt-3 text-xs">
            {hero ? (
              <>
                <button type="button" onClick={onPickHero} className="rounded-full bg-stone-800 px-3 py-1.5 text-white">Vybrat jinou titulní fotku</button>
                {!heroAuto && <button type="button" onClick={onAutoHero} className="rounded-full border border-stone-300 px-3 py-1.5">Vybírat automaticky</button>}
              </>
            ) : (
              <>
                <button type="button" onClick={onSwap} className="rounded-full bg-stone-800 px-3 py-1.5 text-white">Prohodit s…</button>
                <label className="flex items-center gap-1">Kapitola
                  <select value={chapterId} onChange={(e) => onMove(e.target.value)} className="rounded-full border border-stone-300 px-2 py-1">
                    {chapters.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
                  </select>
                </label>
                {!isHeroPhoto && <button type="button" onClick={onMakeHero} className="rounded-full border border-stone-300 px-3 py-1.5">Použít jako titulní</button>}
              </>
            )}
            <button type="button" onClick={onClose} className="ml-auto rounded-full bg-amber-500 px-4 py-1.5 font-medium text-white">Hotovo</button>
          </div>
          {isHeroPhoto && (
            <p className="text-[11px] text-stone-400">Titulní fotka je zároveň v galerii a výřez je u obou společný.</p>
          )}
        </div>
      </div>
    </div>
  );
}
