"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { compressImage } from "@/lib/compressImage";
import { createMilestone, presignMilestonePhoto } from "@/app/[slug]/sprava/actions";

interface Pending { id: string; blob: Blob; preview: string }

const input = "w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-800 placeholder:text-stone-400 outline-none focus:border-stone-500 focus:ring-2 focus:ring-stone-200";

export function CoupleUpdateEditor({ slug, years, photosEnabled, maxPhotos, maxBytes }: {
  slug: string; years: number[]; photosEnabled: boolean; maxPhotos: number; maxBytes: number;
}) {
  const router = useRouter();
  const [year, setYear] = useState(years[0] ?? 1);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [pending, setPending] = useState<Pending[]>([]);
  const [processing, setProcessing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [savedMsg, setSavedMsg] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const pendingRef = useRef<Pending[]>([]);
  pendingRef.current = pending;
  useEffect(() => () => pendingRef.current.forEach((p) => URL.revokeObjectURL(p.preview)), []);

  async function handleFiles(files: FileList | null) {
    if (!files?.length) return;
    setError("");
    const free = maxPhotos - pending.length;
    const picked = Array.from(files).filter((f) => f.type.startsWith("image/")).slice(0, Math.max(0, free));
    if (files.length > free) setError(`K novince lze přiložit max. ${maxPhotos} fotky.`);
    setProcessing(true);
    try {
      const out: Pending[] = [];
      for (const f of picked) {
        const blob = await compressImage(f, { maxBytes });
        out.push({ id: `${Date.now()}-${Math.random().toString(36).slice(2)}`, blob, preview: URL.createObjectURL(blob) });
      }
      setPending((prev) => [...prev, ...out]);
    } catch {
      setError("Nepodařilo se zpracovat fotku.");
    } finally {
      setProcessing(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  function removePhoto(id: string) {
    setPending((prev) => {
      const item = prev.find((p) => p.id === id);
      if (item) URL.revokeObjectURL(item.preview);
      return prev.filter((p) => p.id !== id);
    });
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSavedMsg("");
    setSubmitting(true);
    try {
      const photoUrls: string[] = [];
      for (const p of pending) {
        const pres = await presignMilestonePhoto(slug, "image/jpeg", p.blob.size);
        if (!pres.ok) { setError(pres.error); return; }
        const put = await fetch(pres.uploadUrl, { method: "PUT", headers: { "Content-Type": "image/jpeg" }, body: p.blob });
        if (!put.ok) { setError("Fotku se nepodařilo nahrát."); return; }
        photoUrls.push(pres.publicUrl);
      }
      const r = await createMilestone(slug, { year, title, description, photoUrls });
      if (!r.ok) { setError(r.error ?? "Uložení se nezdařilo."); return; }
      pending.forEach((p) => URL.revokeObjectURL(p.preview));
      setPending([]);
      setTitle("");
      setDescription("");
      setSavedMsg(r.message ?? "Uloženo ✓");
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-4 flex flex-col gap-3 rounded-xl border border-stone-200 bg-stone-50/70 p-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-stone-600" htmlFor="ms-year">Výročí</label>
          <select id="ms-year" value={year} onChange={(e) => setYear(Number(e.target.value))} className={input}>
            {years.map((y) => (
              <option key={y} value={y}>{y}. výročí</option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-medium text-stone-600" htmlFor="ms-title">Nadpis novinky</label>
          <input id="ms-title" required maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)}
            placeholder="Např. Jaký byl náš první rok" className={input} />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-stone-600" htmlFor="ms-desc">Zpráva pro hosty</label>
        <textarea id="ms-desc" rows={4} maxLength={2000} value={description} onChange={(e) => setDescription(e.target.value)}
          placeholder="Co je u vás za poslední rok nového? Nové bydlení, cesty, rodina..."
          className={`${input} resize-none`} />
      </div>

      {photosEnabled && (
        <div>
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden"
            onChange={(e) => handleFiles(e.target.files)} />
          {pending.length < maxPhotos && (
            <button type="button" disabled={processing || submitting} onClick={() => fileRef.current?.click()}
              className="rounded-full border border-stone-300 bg-white px-3.5 py-1.5 text-xs text-stone-700 hover:bg-stone-100 disabled:opacity-50">
              {processing ? "Zpracovávám…" : `Přidat fotku (${pending.length}/${maxPhotos})`}
            </button>
          )}
          {pending.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-2">
              {pending.map((p) => (
                <div key={p.id} className="relative h-16 w-16 overflow-hidden rounded-lg border border-stone-200">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.preview} alt="" className="h-full w-full object-cover" />
                  <button type="button" onClick={() => removePhoto(p.id)} aria-label="Odebrat fotku"
                    className="absolute right-0.5 top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-black/70 text-[11px] text-white">×</button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {error && <p className="text-xs text-red-700">{error}</p>}
      {savedMsg && <p className="text-xs text-emerald-700">{savedMsg}</p>}

      <div>
        <button type="submit" disabled={submitting || processing}
          className="rounded-full bg-stone-800 px-5 py-2 text-xs font-medium text-white hover:bg-stone-700 disabled:opacity-50">
          {submitting ? "Ukládám…" : "Uložit novinku k výročí"}
        </button>
      </div>
    </form>
  );
}
