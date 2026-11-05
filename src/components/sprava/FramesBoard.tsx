"use client";

/**
 * Editor rámečků: fotky alba (z S3 přes /admin/photos) se přetahují do rámečků aktuální šablony.
 * Ukládá do stejných dat, která čte veřejné album: pořadí a kapitola (PUT /photos/order)
 * a výřez (objectPosition přes PATCH /photos/{id}). Žádné /config.
 * Ovládání: přetáhnout myší, nebo na dotyku klepnout na fotku a pak na rámeček.
 */
import { useCallback, useMemo, useRef, useState } from "react";
import type { ArrangeResult } from "@/app/[slug]/sprava/actions";
import type { BoardChapter, BoardPhoto } from "./ArrangeBoard";
import { chapterFrames, dropIntoFrame, layoutNote } from "@/themes/frames";
import { TEMPLATES, normalizeTemplateId } from "@/themes/catalog";

type Props = {
  initialChapters: BoardChapter[];
  templateId?: string | null;
  saveOrder: (items: { id: string; chapter: string }[]) => Promise<ArrangeResult>;
  savePhoto: (id: string, patch: { objectPosition?: string }) => Promise<ArrangeResult>;
};

function parsePos(op?: string | null): { x: number; y: number } {
  if (!op || op === "center") return { x: 50, y: 50 };
  if (op === "top") return { x: 50, y: 0 };
  if (op === "bottom") return { x: 50, y: 100 };
  if (op === "left") return { x: 0, y: 50 };
  if (op === "right") return { x: 100, y: 50 };
  const m = op.match(/^(\d+(?:\.\d+)?)%\s+(\d+(?:\.\d+)?)%$/);
  return m ? { x: parseFloat(m[1]), y: parseFloat(m[2]) } : { x: 50, y: 50 };
}

export function FramesBoard({ initialChapters, templateId, saveOrder, savePhoto }: Props) {
  const [chapters, setChapters] = useState<BoardChapter[]>(initialChapters);
  const [picked, setPicked] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [status, setStatus] = useState<{ pending: number; error: string | null; saved: boolean }>({ pending: 0, error: null, saved: false });
  const chain = useRef<Promise<unknown>>(Promise.resolve());
  const cropTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const tid = normalizeTemplateId(templateId);
  const label = TEMPLATES.find((t) => t.id === tid)?.label ?? tid;
  const frames = useMemo(() => chapterFrames(tid, chapters), [tid, chapters]);
  const byId = useMemo(() => {
    const m = new Map<string, BoardPhoto>();
    chapters.forEach((c) => c.photos.forEach((p) => m.set(p.id, p)));
    return m;
  }, [chapters]);

  const run = useCallback((job: () => Promise<ArrangeResult>) => {
    setStatus((s) => ({ ...s, pending: s.pending + 1 }));
    const p = chain.current.then(job).then((r) => {
      setStatus((s) => ({ pending: s.pending - 1, error: r.ok ? null : r.error, saved: r.ok }));
    }).catch(() => setStatus((s) => ({ pending: s.pending - 1, error: "Uložení se nezdařilo.", saved: false })));
    chain.current = p;
  }, []);

  const place = (photoId: string, chapterId: string, index: number) => {
    const next = dropIntoFrame(chapters, photoId, chapterId, index) as BoardChapter[];
    if (next === chapters) return;
    setChapters(next);
    setPicked(null);
    const items = next.flatMap((c) => c.photos.map((p) => ({ id: p.id, chapter: c.id })));
    run(() => saveOrder(items));
  };

  const setCrop = (id: string, pos: { x: number; y: number }) => {
    const op = `${Math.round(pos.x)}% ${Math.round(pos.y)}%`;
    setChapters((cs) => cs.map((c) => ({ ...c, photos: c.photos.map((p) => (p.id === id ? { ...p, objectPosition: op } : p)) })));
    if (cropTimer.current) clearTimeout(cropTimer.current);
    cropTimer.current = setTimeout(() => run(() => savePhoto(id, { objectPosition: op })), 500);
  };

  const sel = selected ? byId.get(selected) : undefined;
  const selPos = parsePos(sel?.objectPosition);
  const total = chapters.reduce((n, c) => n + c.photos.length, 0);

  if (total === 0) {
    return <p className="text-sm text-stone-500">Zatím tu nejsou žádné fotky. Nahrajte je v záložce <a href="?tab=fotky" className="underline">Fotky a uspořádání</a>.</p>;
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <p className="text-stone-600">
          Šablona <span className="font-medium text-stone-800">{label}</span>: {layoutNote(tid)}.{" "}
          <a href="?tab=fotky" className="underline">Změnit šablonu</a>
        </p>
        <p aria-live="polite" className={status.error ? "text-red-700" : "text-stone-500"}>
          {status.error ?? (status.pending > 0 ? "Ukládám…" : status.saved ? "Uloženo ✓" : "")}
        </p>
      </div>

      <section aria-label="Knihovna fotek" className="sticky top-0 z-10 -mx-2 rounded-xl bg-[#f6f2ea]/95 p-2 backdrop-blur">
        <p className="mb-2 text-xs text-stone-500">
          {picked ? "Teď klepněte na rámeček, kam fotka patří (Esc nebo klepnutí znovu = zrušit)." : "Přetáhněte fotku do rámečku. Na mobilu klepněte na fotku a pak na rámeček."}
        </p>
        <div className="flex gap-1.5 overflow-x-auto pb-1" onKeyDown={(e) => e.key === "Escape" && setPicked(null)}>
          {chapters.flatMap((c) => c.photos).map((p) => (
            <button key={p.id} type="button" draggable
              onDragStart={(e) => { e.dataTransfer.setData("text/plain", p.id); e.dataTransfer.effectAllowed = "move"; }}
              onClick={() => setPicked(picked === p.id ? null : p.id)}
              aria-pressed={picked === p.id} aria-label={`Vybrat fotku ${p.caption ?? ""}`.trim()}
              className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-md ring-offset-1 ${picked === p.id ? "ring-2 ring-stone-800" : ""}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.thumb ?? p.src} alt="" className="h-full w-full object-cover" loading="lazy" draggable={false} />
            </button>
          ))}
        </div>
      </section>

      {chapters.map((c, ci) => {
        const f = frames[ci];
        return (
          <section key={c.id} aria-labelledby={`fr-${c.id}`}>
            <h3 id={`fr-${c.id}`} className="mb-3 text-base font-medium text-stone-800">{c.title}</h3>
            <div className="space-y-3">
              {f.groups.map((g, gi) => (
                <div key={gi}>
                  {g.label && <p className="mb-1 text-[11px] uppercase tracking-wider text-stone-400">{g.label}</p>}
                  <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${g.cols}, minmax(0, 1fr))` }}>
                    {g.slots.map((s) => (
                      <Frame key={s.index} photo={c.photos[s.index]} aspect={s.aspect} active={selected === c.photos[s.index]?.id}
                        picking={!!picked}
                        onDrop={(id) => place(id, c.id, s.index)}
                        onClick={() => (picked ? place(picked, c.id, s.index) : setSelected(c.photos[s.index]?.id ?? null))}
                        onDragStartPhoto={(e) => e.dataTransfer.setData("text/plain", c.photos[s.index].id)} />
                    ))}
                  </div>
                </div>
              ))}
              {f.giftIndex !== undefined && (
                <p className="text-xs text-stone-500">Fotka darů se v této šabloně ukazuje zvlášť pod mřížkou.</p>
              )}
              {f.hidden.length > 0 && (
                <div className="rounded-lg border border-dashed border-amber-300 bg-amber-50 p-2 text-xs text-stone-600">
                  <p className="mb-1">Tyhle fotky šablona nezobrazí (mřížka po 3). Přetáhněte je do rámečku, nebo přidejte/ubrat fotky:</p>
                  <div className="flex flex-wrap gap-1">
                    {f.hidden.map((i) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img key={i} src={c.photos[i].thumb ?? c.photos[i].src} alt="" className="h-10 w-10 rounded object-cover opacity-60" />
                    ))}
                  </div>
                </div>
              )}
              <DropTail label={picked ? "Klepnutím přesunete fotku na konec kapitoly" : "Přetáhněte sem = konec kapitoly"}
                onDrop={(id) => place(id, c.id, c.photos.length)} onClick={picked ? () => place(picked, c.id, c.photos.length) : undefined} />
            </div>
          </section>
        );
      })}

      {sel && (
        <div role="dialog" aria-label="Výřez fotky" className="fixed inset-x-0 bottom-0 z-20 mx-auto max-w-2xl rounded-t-2xl bg-white p-4 shadow-2xl">
          <div className="flex gap-4">
            <div className="relative h-28 w-40 shrink-0 overflow-hidden rounded-lg bg-stone-100" style={{ aspectRatio: sel.portrait ? "2/3" : "3/2" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={sel.thumb ?? sel.src} alt="" className="h-full w-full object-cover" style={{ objectPosition: `${selPos.x}% ${selPos.y}%` }} />
            </div>
            <div className="flex-1 space-y-2 text-sm">
              <p className="font-medium text-stone-800">Výřez v rámečku</p>
              <label className="flex items-center gap-2">Vodorovně
                <input type="range" min={0} max={100} value={selPos.x} onChange={(e) => setCrop(sel.id, { ...selPos, x: +e.target.value })} className="flex-1" />
              </label>
              <label className="flex items-center gap-2">Svisle
                <input type="range" min={0} max={100} value={selPos.y} onChange={(e) => setCrop(sel.id, { ...selPos, y: +e.target.value })} className="flex-1" />
              </label>
              <div className="flex gap-3">
                <button type="button" onClick={() => setCrop(sel.id, { x: 50, y: 50 })} className="text-xs underline">Na střed</button>
                <button type="button" onClick={() => setSelected(null)} className="ml-auto rounded-full bg-stone-800 px-3 py-1 text-xs text-white">Hotovo</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Frame({ photo, aspect, active, picking, onDrop, onClick, onDragStartPhoto }: {
  photo?: BoardPhoto; aspect: string; active: boolean; picking: boolean;
  onDrop: (id: string) => void; onClick: () => void; onDragStartPhoto: (e: React.DragEvent) => void;
}) {
  const [over, setOver] = useState(false);
  const pos = parsePos(photo?.objectPosition);
  return (
    <button type="button" draggable={!!photo} onDragStart={onDragStartPhoto}
      onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); const id = e.dataTransfer.getData("text/plain"); if (id) onDrop(id); }}
      onClick={onClick} aria-label={picking ? "Vložit vybranou fotku sem" : "Upravit výřez"}
      className={`relative w-full overflow-hidden rounded-md bg-stone-200 outline-offset-2 ${over ? "outline outline-2 outline-stone-800" : ""} ${active ? "ring-2 ring-amber-500" : ""} ${picking ? "cursor-copy" : ""}`}
      style={{ aspectRatio: aspect }}>
      {photo && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photo.thumb ?? photo.src} alt={photo.caption ?? ""} draggable={false} loading="lazy"
          className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: `${pos.x}% ${pos.y}%` }} />
      )}
      {photo?.gift && <span className="absolute left-1 top-1 rounded bg-white/90 px-1 text-[10px]">dary</span>}
    </button>
  );
}

function DropTail({ label, onDrop, onClick }: { label: string; onDrop: (id: string) => void; onClick?: () => void }) {
  const [over, setOver] = useState(false);
  return (
    <button type="button" onClick={onClick} disabled={!onClick && !over}
      onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); const id = e.dataTransfer.getData("text/plain"); if (id) onDrop(id); }}
      className={`w-full rounded-md border border-dashed px-3 py-2 text-xs text-stone-500 ${over ? "border-stone-800 bg-white" : "border-stone-300"}`}>
      {label}
    </button>
  );
}
