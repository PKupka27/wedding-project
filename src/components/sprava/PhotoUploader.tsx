"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { UploadTicket } from "@/app/[slug]/sprava/actions";

type Actions = {
  uploadUrl: (contentType: string, size: number, thumbSize: number) =>
    Promise<{ ok: true; ticket: UploadTicket } | { ok: false; error: string }>;
  register: (b: { key: string; thumbKey: string; chapter: string; width: number; height: number }) =>
    Promise<{ ok: boolean; error?: string }>;
};

const DEFAULT_CHAPTERS = [
  { id: "pripravy", title: "Přípravy" }, { id: "obrad", title: "Obřad" }, { id: "portrety", title: "Portréty" },
  { id: "hostina", title: "Hostina" }, { id: "vecer", title: "Večer" },
];

/** Zmenší fotku v prohlížeči (JPEG), aby se nenahrávaly 20MB originály. */
async function resize(file: File, max: number, quality: number) {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * k), h = Math.round(bmp.height * k);
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  c.getContext("2d")!.drawImage(bmp, 0, 0, w, h);
  const blob = await new Promise<Blob>((ok, err) => c.toBlob((b) => (b ? ok(b) : err(new Error("toBlob"))), "image/jpeg", quality));
  return { blob, w, h };
}

async function put(url: string, blob: Blob) {
  const r = await fetch(url, { method: "PUT", body: blob, headers: { "Content-Type": "image/jpeg", "Cache-Control": "private, max-age=31536000, immutable" } });
  if (!r.ok) throw new Error(`S3 ${r.status}`);
}

export function PhotoUploader({ uploadUrl, register, chapters = DEFAULT_CHAPTERS }: Actions & { chapters?: { id: string; title: string }[] }) {
  const router = useRouter();
  const [chapter, setChapter] = useState<string>(chapters[0]?.id ?? "obrad");
  const [progress, setProgress] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setError(null);
    let done = 0;
    for (const file of Array.from(files)) {
      setProgress(`Nahrávám ${done + 1} / ${files.length}…`);
      try {
        const full = await resize(file, 2560, 0.85);
        const thumb = await resize(file, 800, 0.8);
        const t = await uploadUrl("image/jpeg", full.blob.size, thumb.blob.size);
        if (!t.ok) { setError(t.error); break; }
        await put(t.ticket.uploadUrl, full.blob);
        await put(t.ticket.thumbUploadUrl, thumb.blob);
        const r = await register({ key: t.ticket.key, thumbKey: t.ticket.thumbKey, chapter, width: full.w, height: full.h });
        if (!r.ok) { setError(r.error ?? "Chyba při ukládání."); break; }
        done++;
      } catch {
        setError(`Fotku „${file.name}“ se nepodařilo nahrát.`);
        break;
      }
    }
    setProgress(done ? `Nahráno ${done} fotek.` : null);
    router.refresh();
  }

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
        <label className="cursor-pointer rounded-full bg-stone-800 px-4 py-2 text-sm text-white hover:bg-stone-700">
          Vybrat fotky
          <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only"
            onChange={(e) => { onFiles(e.target.files); e.target.value = ""; }} disabled={!!progress?.startsWith("Nahrávám")} />
        </label>
      </div>
      {progress && <p className="text-sm text-stone-600" role="status">{progress}</p>}
      {error && <p className="text-sm text-red-700" role="alert">{error}</p>}
    </div>
  );
}
