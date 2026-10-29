"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  DndContext, DragOverlay, KeyboardSensor, PointerSensor, TouchSensor, closestCorners, pointerWithin,
  useDroppable, type CollisionDetection, useSensor, useSensors, type DragEndEvent, type DragOverEvent, type DragStartEvent,
} from "@dnd-kit/core";
import {
  SortableContext, arrayMove, rectSortingStrategy, sortableKeyboardCoordinates, useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { ArrangeResult, ChapterInput, SavedChapter } from "@/app/[slug]/sprava/actions";
import { TEMPLATES, normalizeTemplateId, type TemplateId } from "@/themes/catalog";

/** Kde je kurzor, tam to patří: nejdřív fotka/kapitola pod ukazatelem (fotka má přednost),
 *  jinak (klávesnice, mezery mezi kapitolami) nejbližší rohy. */
const photoCollision: CollisionDetection = (args) => {
  const hits = pointerWithin(args);
  if (hits.length) {
    const photos = hits.filter((h) => !String(h.id).startsWith("chapter:"));
    return photos.length ? photos : hits;
  }
  return closestCorners(args);
};

// ── typy ─────────────────────────────────────────────────────────────────────

export type BoardPhoto = { id: string; src: string; thumb?: string; caption?: string | null; objectPosition?: string | null; portrait?: boolean; gift?: boolean };
export type BoardChapter = { id: string; title: string; subtitle?: string | null; photos: BoardPhoto[] };

type Actions = {
  saveChapters: (c: ChapterInput[]) => Promise<ArrangeResult<SavedChapter[]>>;
  saveOrder: (items: { id: string; chapter: string }[]) => Promise<ArrangeResult>;
  savePhoto: (id: string, patch: { caption?: string; objectPosition?: string; gift?: boolean }) => Promise<ArrangeResult>;
  saveAlbum: (patch: { templateId?: string; heroPhotoId?: string }) => Promise<ArrangeResult>;
  deletePhoto: (id: string) => Promise<ArrangeResult<null>>;
};

interface Props extends Actions {
  slug: string;
  initialChapters: BoardChapter[];
  initialHeroPhotoId?: string | null;
  initialTemplateId?: string | null;
}

const NEW_PREFIX = "new-";
const CONTAINER = "chapter:";

// ── autosave: jedna fronta, kapitoly vždy před pořadím ──────────────────────

function useSaver() {
  const [pending, setPending] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const chain = useRef<Promise<unknown>>(Promise.resolve());
  const run = useCallback(<T,>(job: () => Promise<ArrangeResult<T>>) => {
    setPending((n) => n + 1);
    const p = chain.current.then(job).then((r) => {
      if (r.ok) { setError(null); setSavedAt(Date.now()); } else setError(r.error);
      return r;
    }).catch(() => { setError("Uložení se nezdařilo."); return { ok: false as const, error: "x" }; })
      .finally(() => setPending((n) => n - 1));
    chain.current = p;
    return p;
  }, []);
  return { run, pending, error, savedAt };
}

function useDebounced(fn: () => void, ms: number) {
  const t = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fnRef = useRef(fn);
  fnRef.current = fn;
  const schedule = useCallback(() => {
    if (t.current) clearTimeout(t.current);
    t.current = setTimeout(() => { t.current = null; fnRef.current(); }, ms);
  }, [ms]);
  const flush = useCallback(() => {
    if (t.current) { clearTimeout(t.current); t.current = null; fnRef.current(); }
  }, []);
  // při odchodu ze stránky / remountu nic neztratit
  useEffect(() => () => flush(), [flush]);
  return { schedule, flush };
}

// ── hlavní komponenta ────────────────────────────────────────────────────────

export function ArrangeBoard({ slug, initialChapters, initialHeroPhotoId, initialTemplateId, ...actions }: Props) {
  const [chapters, setChapters] = useState<BoardChapter[]>(initialChapters);
  const [hero, setHero] = useState<string | null>(initialHeroPhotoId ?? null);
  const [template, setTemplate] = useState<TemplateId>(normalizeTemplateId(initialTemplateId));
  const [activeId, setActiveId] = useState<string | null>(null);
  const [focusPhoto, setFocusPhoto] = useState<BoardPhoto | null>(null);
  const stateRef = useRef(chapters);
  stateRef.current = chapters;
  const newCounter = useRef(0);
  const saver = useSaver();

  // ── ukládání ──
  /** Uloží kapitoly (v pořadí) a dočasná id nových kapitol nahradí id z BE. Volat jen uvnitř saver.run. */
  const saveChaptersNow = useCallback(async (): Promise<ArrangeResult<SavedChapter[]>> => {
    const current = stateRef.current;
    const r = await actions.saveChapters(current.map((c) => ({
      id: c.id.startsWith(NEW_PREFIX) ? undefined : c.id, title: c.title.trim() || "Bez názvu", subtitle: c.subtitle ?? undefined,
    })));
    if (r.ok) {
      const map = new Map(current.map((c, i) => [c.id, r.data[i]?.id ?? c.id]));
      const remap = (list: BoardChapter[]) => list.map((c) => (map.has(c.id) ? { ...c, id: map.get(c.id)! } : c));
      stateRef.current = remap(stateRef.current);
      setChapters(remap);
    }
    return r;
  }, [actions]);

  const chaptersSave = useDebounced(() => { saver.run(saveChaptersNow); }, 800);

  const orderSave = useDebounced(() => {
    saver.run(async () => {
      // fotka mohla skončit v nové kapitole, která ještě nemá id z BE → nejdřív kapitoly
      if (stateRef.current.some((c) => c.id.startsWith(NEW_PREFIX))) {
        const r = await saveChaptersNow();
        if (!r.ok) return r;
      }
      return actions.saveOrder(stateRef.current.flatMap((c) => c.photos.map((p) => ({ id: p.id, chapter: c.id }))));
    });
  }, 600);

  // ── DnD fotek ──
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const findChapter = useCallback((id: string) => {
    if (id.startsWith(CONTAINER)) return stateRef.current.find((c) => CONTAINER + c.id === id);
    return stateRef.current.find((c) => c.photos.some((p) => p.id === id));
  }, []);

  function onDragStart(e: DragStartEvent) { setActiveId(String(e.active.id)); }

  function onDragOver(e: DragOverEvent) {
    const { active, over } = e;
    if (!over) return;
    const from = findChapter(String(active.id));
    const to = findChapter(String(over.id));
    if (!from || !to || from.id === to.id) return;
    setChapters((prev) => {
      const photo = from.photos.find((p) => p.id === active.id)!;
      const overIdx = to.photos.findIndex((p) => p.id === over.id);
      const insertAt = overIdx >= 0 ? overIdx : to.photos.length;
      return prev.map((c) => {
        if (c.id === from.id) return { ...c, photos: c.photos.filter((p) => p.id !== active.id) };
        if (c.id === to.id) { const ph = [...c.photos]; ph.splice(insertAt, 0, photo); return { ...c, photos: ph }; }
        return c;
      });
    });
  }

  function onDragEnd(e: DragEndEvent) {
    setActiveId(null);
    const { active, over } = e;
    if (!over) return;
    const ch = findChapter(String(active.id));
    if (ch && !String(over.id).startsWith(CONTAINER)) {
      const oldIdx = ch.photos.findIndex((p) => p.id === active.id);
      const newIdx = ch.photos.findIndex((p) => p.id === over.id);
      if (oldIdx >= 0 && newIdx >= 0 && oldIdx !== newIdx) {
        setChapters((prev) => prev.map((c) => (c.id === ch.id ? { ...c, photos: arrayMove(c.photos, oldIdx, newIdx) } : c)));
      }
    }
    orderSave.schedule();
  }

  // ── kapitoly ──
  function updateChapter(id: string, patch: Partial<BoardChapter>) {
    setChapters((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
    chaptersSave.schedule();
  }
  function addChapter() {
    const id = `${NEW_PREFIX}${++newCounter.current}`;
    setChapters((prev) => [...prev, { id, title: "Nová kapitola", subtitle: "", photos: [] }]);
    chaptersSave.schedule();
  }
  function removeChapter(id: string) {
    const ch = chapters.find((c) => c.id === id);
    if (!ch || chapters.length <= 1) return;
    if (ch.photos.length && !confirm(`Odebrat kapitolu „${ch.title}“? Její fotky (${ch.photos.length}) se přesunou do kapitoly „${chapters.find((c) => c.id !== id)!.title}“.`)) return;
    setChapters((prev) => {
      const rest = prev.filter((c) => c.id !== id);
      return rest.map((c, i) => (i === 0 ? { ...c, photos: [...c.photos, ...ch.photos] } : c));
    });
    chaptersSave.schedule();
    orderSave.schedule();
  }
  function onChapterDragEnd(e: DragEndEvent) {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    setChapters((prev) => arrayMove(prev, prev.findIndex((c) => c.id === active.id), prev.findIndex((c) => c.id === over.id)));
    chaptersSave.schedule();
  }

  // ── fotky ──
  const captionTimers = useRef(new Map<string, ReturnType<typeof setTimeout>>());
  function setCaption(id: string, caption: string) {
    setChapters((prev) => prev.map((c) => ({ ...c, photos: c.photos.map((p) => (p.id === id ? { ...p, caption } : p)) })));
    const t = captionTimers.current.get(id);
    if (t) clearTimeout(t);
    captionTimers.current.set(id, setTimeout(() => { saver.run(() => actions.savePhoto(id, { caption })); }, 800));
  }
  function setGift(id: string, gift: boolean) {
    setChapters((prev) => prev.map((c) => ({ ...c, photos: c.photos.map((p) => (p.id === id ? { ...p, gift } : p)) })));
    saver.run(() => actions.savePhoto(id, { gift }));
  }
  function setFocus(id: string, objectPosition: string) {
    setChapters((prev) => prev.map((c) => ({ ...c, photos: c.photos.map((p) => (p.id === id ? { ...p, objectPosition } : p)) })));
    saver.run(() => actions.savePhoto(id, { objectPosition }));
  }
  function toggleHero(id: string) {
    const next = hero === id ? null : id;
    setHero(next);
    saver.run(() => actions.saveAlbum({ heroPhotoId: next ?? "" }));
  }
  async function removePhoto(p: BoardPhoto) {
    if (!confirm("Smazat fotku z alba? Tuto akci nelze vrátit.")) return;
    const r = await saver.run(() => actions.deletePhoto(p.id));
    if (r.ok) {
      setChapters((prev) => prev.map((c) => ({ ...c, photos: c.photos.filter((x) => x.id !== p.id) })));
      if (hero === p.id) setHero(null);
    }
  }
  function chooseTemplate(id: TemplateId) {
    setTemplate(id);
    saver.run(() => actions.saveAlbum({ templateId: id }));
  }

  const activePhoto = useMemo(() => chapters.flatMap((c) => c.photos).find((p) => p.id === activeId) ?? null, [activeId, chapters]);
  const total = chapters.reduce((n, c) => n + c.photos.length, 0);

  return (
    <div className="space-y-10">
      <SaveStatus pending={saver.pending} error={saver.error} savedAt={saver.savedAt} />

      {/* ── šablona ── */}
      <section aria-labelledby="sablona">
        <h3 id="sablona" className="mb-3 text-base font-medium text-stone-800">Šablona alba</h3>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {TEMPLATES.map((t) => {
            const selected = template === t.id;
            return (
              <li key={t.id} className={`rounded-xl border p-3 text-sm ${selected ? "border-stone-800 bg-stone-50 ring-1 ring-stone-800" : "border-stone-200"} ${t.ready ? "" : "opacity-60"}`}>
                <button type="button" disabled={!t.ready} onClick={() => chooseTemplate(t.id)} aria-pressed={selected}
                  className="w-full text-left disabled:cursor-not-allowed">
                  <span className="block font-medium text-stone-800">{t.label}{selected && " ✓"}</span>
                  <span className="block text-xs text-stone-500">{t.ready ? t.description : "Připravujeme"}</span>
                </button>
                <a href={t.demo} target="_blank" rel="noreferrer" className="mt-1 inline-block text-xs text-stone-500 underline hover:text-stone-800">Náhled</a>
              </li>
            );
          })}
        </ul>
        <p className="mt-2 text-xs text-stone-500">
          <a className="underline" href={`/${slug}`} target="_blank" rel="noreferrer">Zobrazit album</a> · změny se ukládají automaticky.
        </p>
      </section>

      {/* ── kapitoly ── */}
      <section aria-labelledby="kapitoly">
        <h3 id="kapitoly" className="mb-3 text-base font-medium text-stone-800">Kapitoly</h3>
        <DndContext sensors={sensors} collisionDetection={closestCorners} onDragEnd={onChapterDragEnd}>
          <SortableContext items={chapters.map((c) => c.id)} strategy={verticalListSortingStrategy}>
            <ul className="space-y-2">
              {chapters.map((c) => (
                <ChapterRow key={c.id} chapter={c} canRemove={chapters.length > 1}
                  onChange={(patch) => updateChapter(c.id, patch)} onRemove={() => removeChapter(c.id)} />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
        <button type="button" onClick={addChapter} className="mt-3 rounded-full border border-stone-300 px-4 py-1.5 text-sm text-stone-700 hover:bg-white">
          + Přidat kapitolu
        </button>
      </section>

      {/* ── fotky ── */}
      <section aria-labelledby="usporadani">
        <h3 id="usporadani" className="mb-1 text-base font-medium text-stone-800">Uspořádání fotek <span className="text-stone-400">({total})</span></h3>
        <p className="mb-4 text-xs text-stone-500">
          Přetáhněte fotku za úchyt ⠿ (i mezi kapitolami; na klávesnici mezerník + šipky). ★ = titulní fotka alba.
        </p>
        <DndContext sensors={sensors} collisionDetection={photoCollision}
          onDragStart={onDragStart} onDragOver={onDragOver} onDragEnd={onDragEnd} onDragCancel={() => setActiveId(null)}>
          <div className="space-y-6">
            {chapters.map((c) => (
              <ChapterDrop key={c.id} chapter={c}>
                <SortableContext items={c.photos.map((p) => p.id)} strategy={rectSortingStrategy}>
                  <ul className="grid min-h-24 grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                    {c.photos.map((p) => (
                      <PhotoCard key={p.id} photo={p} isHero={hero === p.id}
                        onCaption={(v) => setCaption(p.id, v)} onHero={() => toggleHero(p.id)}
                        onFocus={() => setFocusPhoto(p)} onDelete={() => removePhoto(p)}
                        onGift={(v) => setGift(p.id, v)} />
                    ))}
                  </ul>
                  {c.photos.length === 0 && <p className="text-xs italic text-stone-400">Sem přetáhněte fotky.</p>}
                </SortableContext>
              </ChapterDrop>
            ))}
          </div>
          <DragOverlay>
            {activePhoto && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={activePhoto.thumb ?? activePhoto.src} alt="" className="h-28 w-28 rounded-lg object-cover shadow-xl" />
            )}
          </DragOverlay>
        </DndContext>
      </section>

      {focusPhoto && (
        <FocusPicker photo={focusPhoto} onClose={() => setFocusPhoto(null)}
          onPick={(pos) => { setFocus(focusPhoto.id, pos); setFocusPhoto({ ...focusPhoto, objectPosition: pos }); }} />
      )}
    </div>
  );
}

// ── dílčí komponenty ─────────────────────────────────────────────────────────

function SaveStatus({ pending, error, savedAt }: { pending: number; error: string | null; savedAt: number | null }) {
  return (
    <p role="status" aria-live="polite" className={`sticky top-2 z-10 ml-auto w-fit rounded-full px-3 py-1 text-xs shadow-sm ${error ? "bg-red-50 text-red-800" : "bg-white text-stone-600"}`}>
      {error ? `⚠ ${error}` : pending > 0 ? "Ukládám…" : savedAt ? "Uloženo ✓" : "Změny se ukládají automaticky"}
    </p>
  );
}

function ChapterRow({ chapter, canRemove, onChange, onRemove }: {
  chapter: BoardChapter; canRemove: boolean; onChange: (p: Partial<BoardChapter>) => void; onRemove: () => void;
}) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: chapter.id });
  return (
    <li ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`flex items-center gap-2 rounded-xl border border-stone-200 bg-white p-2 ${isDragging ? "opacity-60 shadow-lg" : ""}`}>
      <button type="button" ref={setActivatorNodeRef} {...attributes} {...listeners}
        aria-label={`Přesunout kapitolu ${chapter.title}`} className="cursor-grab px-1 text-stone-400 hover:text-stone-700">⠿</button>
      <input aria-label="Název kapitoly" value={chapter.title} maxLength={80}
        onChange={(e) => onChange({ title: e.target.value })}
        className="min-w-0 flex-1 rounded-lg border border-stone-200 px-2 py-1 text-sm" />
      <input aria-label="Podtitul kapitoly" value={chapter.subtitle ?? ""} maxLength={120} placeholder="Podtitul (nepovinné)"
        onChange={(e) => onChange({ subtitle: e.target.value })}
        className="hidden min-w-0 flex-1 rounded-lg border border-stone-200 px-2 py-1 text-sm sm:block" />
      <span className="w-8 text-right text-xs text-stone-400">{chapter.photos.length}</span>
      <button type="button" onClick={onRemove} disabled={!canRemove} aria-label={`Odebrat kapitolu ${chapter.title}`}
        className="px-1 text-stone-400 hover:text-red-700 disabled:opacity-30">✕</button>
    </li>
  );
}

function ChapterDrop({ chapter, children }: { chapter: BoardChapter; children: React.ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id: CONTAINER + chapter.id });
  return (
    <div ref={setNodeRef} className={`rounded-2xl border p-4 transition-colors ${isOver ? "border-stone-500 bg-stone-50" : "border-stone-200"}`}>
      <p className="mb-3 text-xs uppercase tracking-[0.2em] text-stone-500">{chapter.title} · {chapter.photos.length}</p>
      {children}
    </div>
  );
}

function PhotoCard({ photo, isHero, onCaption, onHero, onFocus, onDelete, onGift }: {
  photo: BoardPhoto; isHero: boolean; onCaption: (v: string) => void; onHero: () => void; onFocus: () => void; onDelete: () => void;
  onGift: (v: boolean) => void;
}) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: photo.id });
  return (
    <li ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`rounded-xl border border-stone-200 bg-white p-1.5 ${isDragging ? "opacity-40" : ""}`}>
      <div className="relative">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photo.thumb ?? photo.src} alt={photo.caption ?? ""} loading="lazy"
          className="aspect-square w-full rounded-lg object-cover" style={{ objectPosition: photo.objectPosition ?? undefined }} />
        <button type="button" ref={setActivatorNodeRef} {...attributes} {...listeners} aria-label="Přesunout fotku"
          className="absolute left-1 top-1 cursor-grab rounded bg-white/90 px-1.5 text-sm text-stone-600 shadow">⠿</button>
        <button type="button" onClick={onHero} aria-pressed={isHero} aria-label={isHero ? "Titulní fotka (zrušit)" : "Nastavit jako titulní fotku"}
          className={`absolute right-1 top-1 rounded-full px-1.5 text-sm shadow ${isHero ? "bg-amber-400 text-white" : "bg-white/90 text-stone-500 hover:text-amber-500"}`}>★</button>
        <div className="absolute bottom-1 right-1 flex gap-1">
          <button type="button" onClick={onFocus} aria-label="Nastavit ořez" className="rounded bg-white/90 px-1.5 text-xs text-stone-600 shadow">⌖</button>
          <button type="button" onClick={onDelete} aria-label="Smazat fotku" className="rounded bg-white/90 px-1.5 text-xs text-stone-600 shadow hover:text-red-700">🗑</button>
        </div>
      </div>
      <input aria-label="Popisek fotky" placeholder="Popisek…" maxLength={300} value={photo.caption ?? ""}
        onChange={(e) => onCaption(e.target.value)}
        className="mt-1.5 w-full rounded-md border border-transparent px-1.5 py-1 text-xs text-stone-700 hover:border-stone-200 focus:border-stone-300" />
      <label className="mt-1 flex cursor-pointer items-center gap-1.5 px-1.5 text-xs text-stone-600"
        title="Fotka se v šablonách s dary nezobrazí v mřížce, ale v sekci daru kapitoly">
        <input type="checkbox" checked={!!photo.gift} onChange={(e) => onGift(e.target.checked)} />
        Fotka daru
      </label>
    </li>
  );
}

function FocusPicker({ photo, onPick, onClose }: { photo: BoardPhoto; onPick: (pos: string) => void; onClose: () => void }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  const [x, y] = (photo.objectPosition ?? "50% 50%").split(" ").map((v) => parseInt(v, 10) || 50);
  return (
    <div role="dialog" aria-modal="true" aria-label="Ořez fotky" className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={onClose}>
      <div className="max-w-lg rounded-2xl bg-white p-4" onClick={(e) => e.stopPropagation()}>
        <p className="mb-2 text-sm text-stone-700">Klikněte na to nejdůležitější na fotce – při ořezu zůstane vidět.</p>
        <div className="relative cursor-crosshair" onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const px = Math.round(((e.clientX - r.left) / r.width) * 100);
          const py = Math.round(((e.clientY - r.top) / r.height) * 100);
          onPick(`${Math.min(100, Math.max(0, px))}% ${Math.min(100, Math.max(0, py))}%`);
        }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo.thumb ?? photo.src} alt="" className="max-h-[60vh] w-full rounded-lg object-contain" />
          <span aria-hidden className="pointer-events-none absolute h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow"
            style={{ left: `${x}%`, top: `${y}%` }} />
        </div>
        <div className="mt-3 flex justify-between text-sm">
          <button type="button" className="text-stone-500 underline" onClick={() => onPick("50% 50%")}>Na střed</button>
          <button type="button" className="rounded-full bg-stone-800 px-4 py-1.5 text-white" onClick={onClose}>Hotovo</button>
        </div>
      </div>
    </div>
  );
}
