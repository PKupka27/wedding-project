"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import type { UploadTicket } from "@/app/[slug]/sprava/actions";

type Actions = {
  uploadUrl: (contentType: string, size: number, thumbSize: number) =>
    Promise<{ ok: true; ticket: UploadTicket } | { ok: false; error: string; limit?: boolean }>;
  register: (b: { key: string; thumbKey: string; chapter: string; width: number; height: number }) =>
    Promise<{ ok: boolean; error?: string }>;
};

const DEFAULT_CHAPTERS = [
  { id: "pripravy", title: "Přípravy" }, { id: "obrad", title: "Obřad" }, { id: "portrety", title: "Portréty" },
  { id: "hostina", title: "Hostina" }, { id: "vecer", title: "Večer" },
];

/** Kolik fotek se zpracovává a nahrává současně. */
export const CONCURRENCY = 3;

type Item = { id: number; file: File; chapter: string; state: "waiting" | "working" | "done" | "error"; error?: string };

export const isHeic = (f: File) => /image\/hei[cf]/i.test(f.type) || /\.(heic|heif)$/i.test(f.name);

/** HEIC (iPhone) → JPEG v prohlížeči. Safari umí HEIC dekódovat sám, jinde použijeme heic2any (načte se jen když je potřeba). */
async function decodable(file: File): Promise<Blob> {
  if (!isHeic(file)) return file;
  try {
    await createImageBitmap(file);
    return file;
  } catch {
    const { default: heic2any } = await import("heic2any");
    const out = await heic2any({ blob: file, toType: "image/jpeg", quality: 0.92 });
    return Array.isArray(out) ? out[0] : out;
  }
}

/** Zmenší fotku v prohlížeči (JPEG), aby se nenahrávaly 20MB originály. */
async function resize(src: Blob, max: number, quality: number) {
  const bmp = await createImageBitmap(src, { imageOrientation: "from-image" });
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * k), h = Math.round(bmp.height * k);
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  c.getContext("2d")!.drawImage(bmp, 0, 0, w, h);
  bmp.close?.();
  const blob = await new Promise<Blob>((ok, err) => c.toBlob((b) => (b ? ok(b) : err(new Error("toBlob"))), "image/jpeg", quality));
  return { blob, w, h };
}

async function put(url: string, blob: Blob) {
  const r = await fetch(url, { method: "PUT", body: blob, headers: { "Content-Type": "image/jpeg", "Cache-Control": "private, max-age=31536000, immutable" } });
  if (!r.ok) throw new Error(`Úložiště odmítlo soubor (${r.status}).`);
}

class LimitError extends Error {}

/**
 * Spustí `worker` nad položkami s omezenou paralelitou. Chyba jedné položky ostatní nezastaví;
 * `LimitError` (vyčerpaný limit balíčku) zastaví zbytek fronty.
 */
export async function runPool<T>(items: T[], limit: number, worker: (item: T) => Promise<void>, onLimit?: () => void) {
  let next = 0;
  let stop = false;
  async function lane() {
    while (!stop && next < items.length) {
      const it = items[next++];
      try { await worker(it); } catch (e) { if (e instanceof LimitError) { stop = true; onLimit?.(); } }
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, lane));
}

export function PhotoUploader({ uploadUrl, register, chapters = DEFAULT_CHAPTERS, photoLimit, photoCount = 0 }:
  Actions & { chapters?: { id: string; title: string }[]; photoLimit?: number | null; photoCount?: number | null }) {
  const router = useRouter();
  const [chapter, setChapter] = useState<string>(chapters[0]?.id ?? "obrad");
  const [items, setItems] = useState<Item[]>([]);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const seq = useRef(0);
  const uploadedNow = items.filter((i) => i.state === "done").length;
  const startCount = useRef(photoCount ?? 0);
  // photoCount se po router.refresh() aktualizuje sám → nepočítat nahrané dvakrát
  const count = Math.max(photoCount ?? 0, startCount.current + uploadedNow);
  const remaining = photoLimit ? Math.max(0, photoLimit - count) : Infinity;

  const update = (id: number, patch: Partial<Item>) => setItems((xs) => xs.map((x) => (x.id === id ? { ...x, ...patch } : x)));

  async function uploadOne(it: Item) {
    update(it.id, { state: "working", error: undefined });
    try {
      const src = await decodable(it.file).catch(() => {
        throw new Error("Fotku HEIC se nepodařilo převést – exportujte ji prosím jako JPEG (v iPhonu: Nastavení → Fotoaparát → Formáty → Nejkompatibilnější).");
      });
      const full = await resize(src, 2560, 0.85).catch(() => { throw new Error("Soubor nejde otevřít jako obrázek."); });
      const thumb = await resize(src, 800, 0.8);
      const t = await uploadUrl("image/jpeg", full.blob.size, thumb.blob.size);
      if (!t.ok) {
        if (t.limit) { update(it.id, { state: "error", error: t.error }); throw new LimitError(t.error); }
        throw new Error(t.error);
      }
      await put(t.ticket.uploadUrl, full.blob);
      await put(t.ticket.thumbUploadUrl, thumb.blob);
      const r = await register({ key: t.ticket.key, thumbKey: t.ticket.thumbKey, chapter: it.chapter, width: full.w, height: full.h });
      if (!r.ok) throw new Error(r.error ?? "Chyba při ukládání.");
      update(it.id, { state: "done" });
    } catch (e) {
      if (e instanceof LimitError) throw e;
      update(it.id, { state: "error", error: (e as Error).message || "Nahrání selhalo." });
    }
  }

  async function run(batch: Item[]) {
    setBusy(true);
    setNotice(null);
    const ids = new Set(batch.map((b) => b.id));
    await runPool(batch, CONCURRENCY, uploadOne, () => {
      setItems((xs) => xs.map((x) => (ids.has(x.id) && x.state === "waiting" ? { ...x, state: "error", error: "Nenahráno – limit balíčku." } : x)));
      setNotice(`Dosáhli jste limitu ${photoLimit ?? ""} fotek pro váš balíček. Zbylé fotky se nenahrály – smažte některé nebo nás kontaktujte kvůli vyššímu balíčku.`);
    });
    setBusy(false);
    router.refresh();
  }

  function onFiles(files: FileList | null) {
    if (!files?.length) return;
    let list = Array.from(files);
    if (list.length > remaining) {
      setNotice(`Váš balíček umožňuje ještě ${remaining} fotek – nahraje se prvních ${remaining} z ${list.length}.`);
      list = list.slice(0, remaining);
      if (!list.length) return;
    }
    startCount.current = count;
    const batch: Item[] = list.map((file) => ({ id: ++seq.current, file, chapter, state: "waiting" }));
    setItems((xs) => [...xs.filter((x) => x.state !== "done"), ...batch]);
    run(batch);
  }

  function retryFailed() {
    const failed = items.filter((i) => i.state === "error");
    if (failed.length) run(failed);
  }

  const total = items.length;
  const done = items.filter((i) => i.state === "done").length;
  const failed = items.filter((i) => i.state === "error");

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <label className="text-sm text-stone-600">
          Kapitola{" "}
          <select value={chapter} onChange={(e) => setChapter(e.target.value)}
            className="ml-1 rounded-lg border border-stone-300 bg-white px-2 py-1.5 text-sm">
            {chapters.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
          </select>
        </label>
        <label className={`rounded-full px-4 py-2 text-sm text-white ${busy || remaining === 0 ? "bg-stone-400" : "cursor-pointer bg-stone-800 hover:bg-stone-700"}`}>
          Vybrat fotky
          <input type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif" multiple className="sr-only"
            onChange={(e) => { onFiles(e.target.files); e.target.value = ""; }} disabled={busy || remaining === 0} />
        </label>
        {photoLimit ? <span className="text-xs text-stone-500" data-testid="photo-limit">{count} / {photoLimit} fotek v albu</span> : null}
      </div>
      <p className="text-xs text-stone-500">JPEG, PNG, WebP i HEIC z iPhonu. Nahráváme {CONCURRENCY} fotky najednou; když některá selže, ostatní pokračují.</p>
      {total > 0 && (
        <div role="status" className="text-sm text-stone-600">
          <div className="h-1.5 w-full overflow-hidden rounded bg-stone-100">
            <div className="h-full bg-stone-700 transition-all" style={{ width: `${Math.round(((done + failed.length) / total) * 100)}%` }} />
          </div>
          <p className="mt-1">
            {busy ? `Nahrávám… ${done} / ${total}` : `Nahráno ${done} z ${total} fotek.`}
            {failed.length > 0 && !busy && <> Nepodařilo se: {failed.length}.{" "}
              <button type="button" className="underline" onClick={retryFailed}>Zkusit znovu</button></>}
          </p>
        </div>
      )}
      {failed.length > 0 && (
        <ul className="max-h-40 overflow-auto text-xs text-red-700" role="alert">
          {failed.map((f) => <li key={f.id}>„{f.file.name}“: {f.error}</li>)}
        </ul>
      )}
      {notice && <p className="text-sm text-amber-800" role="alert">{notice}</p>}
    </div>
  );
}
