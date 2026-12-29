"use client";

import { useEffect, useRef, useState } from "react";
import { compressImage } from "@/lib/compressImage";
import { presignSecretMessagePhoto, submitSecretMessage } from "@/app/[slug]/vyroci/actions";

interface Pending { id: string; blob: Blob; preview: string }

const MONTHS_CS = ["ledna", "února", "března", "dubna", "května", "června", "července", "srpna", "září", "října", "listopadu", "prosince"];
function formatCzDate(iso?: string): string {
  if (!iso) return "1. výročí svatby";
  const [y, m, d] = iso.split("-").map(Number);
  return y && m && d ? `${d}. ${MONTHS_CS[m - 1]} ${y}` : iso;
}

const input = "w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-sm text-stone-800 placeholder:text-stone-400 outline-none focus:border-stone-500 focus:ring-2 focus:ring-stone-200";

/** Formulář pro skrytý vzkaz ze svatby: zůstává zapečetěný až do 1. výročí. */
export function SecretMessageForm({ slug, opensOn, photosEnabled = false, maxPhotos = 3, maxBytes = 3_145_728 }: {
  slug: string; opensOn?: string; photosEnabled?: boolean; maxPhotos?: number; maxBytes?: number;
}) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [pending, setPending] = useState<Pending[]>([]);
  const [processing, setProcessing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [doneDate, setDoneDate] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const pendingRef = useRef<Pending[]>([]);
  pendingRef.current = pending;
  useEffect(() => () => pendingRef.current.forEach((p) => URL.revokeObjectURL(p.preview)), []);

  async function handleFiles(files: FileList | null) {
    if (!files?.length) return;
    setError("");
    const free = maxPhotos - pending.length;
    const picked = Array.from(files).filter((f) => f.type.startsWith("image/")).slice(0, Math.max(0, free));
    if (files.length > free) setError(`Ke vzkazu lze přiložit max. ${maxPhotos} fotky.`);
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
    setSubmitting(true);
    try {
      const photoUrls: string[] = [];
      for (const p of pending) {
        const pres = await presignSecretMessagePhoto(slug, "image/jpeg", p.blob.size);
        if (!pres.ok) { setError(pres.error); return; }
        const put = await fetch(pres.uploadUrl, { method: "PUT", headers: { "Content-Type": "image/jpeg" }, body: p.blob });
        if (!put.ok) { setError("Fotku se nepodařilo nahrát. Zkuste to prosím znovu."); return; }
        photoUrls.push(pres.publicUrl);
      }
      const r = await submitSecretMessage(slug, { guestName: name, text, photoUrls, website });
      if (!r.ok) { setError(r.error ?? "Nepodařilo se uložit skrytý vzkaz."); return; }
      pending.forEach((p) => URL.revokeObjectURL(p.preview));
      setPending([]);
      setName("");
      setText("");
      setDoneDate(r.unlocksOn ?? opensOn ?? "");
    } finally {
      setSubmitting(false);
    }
  }

  if (doneDate !== null) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 text-sm text-emerald-950">
        <p className="font-medium">Skrytý vzkaz je zapečetěný.</p>
        <p className="mt-1 text-emerald-900">
          Odemkne se novomanželům v den 1. výročí ({formatCzDate(doneDate)}). Do té doby si ho nemůže přečíst nikdo — ani oni.
        </p>
        <button type="button" onClick={() => { setDoneDate(null); setOpen(true); }}
          className="mt-3 text-xs underline text-emerald-900 hover:text-emerald-950">
          Napsat další skrytý vzkaz
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-amber-200/80 bg-amber-50/50 p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-medium text-stone-800">Skrytý vzkaz k 1. výročí</h3>
          <p className="mt-1 text-xs leading-relaxed text-stone-600">
            Zanechte novomanželům tajný vzkaz nebo předpověď (volitelně i s fotkou). Zůstane zapečetěný až do {formatCzDate(opensOn)} — do té doby ho neuvidí ani novomanželé.
          </p>
        </div>
        {!open && (
          <button type="button" onClick={() => setOpen(true)}
            className="shrink-0 rounded-full bg-stone-800 px-4 py-2 text-xs font-medium text-white hover:bg-stone-700">
            Napsat skrytý vzkaz
          </button>
        )}
      </div>

      {open && (
        <form onSubmit={onSubmit} className="mt-4 flex flex-col gap-3">
          <input type="text" name="website" value={website} onChange={(e) => setWebsite(e.target.value)}
            tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />

          <div>
            <label className="mb-1 block text-xs font-medium text-stone-600" htmlFor="sec-name">Vaše jméno</label>
            <input id="sec-name" required maxLength={80} value={name} onChange={(e) => setName(e.target.value)}
              placeholder="Např. Teta Jana" className={input} />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-stone-600" htmlFor="sec-text">Tajný vzkaz k 1. výročí</label>
            <textarea id="sec-text" required rows={4} maxLength={1000} value={text} onChange={(e) => setText(e.target.value)}
              placeholder="Co si myslíte, že bude za rok nové? Nebo co jim přejete k prvnímu výročí?"
              className={`${input} resize-none`} />
            <p className="mt-1 text-right text-[11px] text-stone-400">{text.length} / 1000</p>
          </div>

          {photosEnabled && (
            <div>
              <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden"
                onChange={(e) => handleFiles(e.target.files)} />
              <div className="flex flex-wrap items-center gap-2">
                {pending.length < maxPhotos && (
                  <button type="button" disabled={processing || submitting} onClick={() => fileRef.current?.click()}
                    className="rounded-full border border-stone-300 bg-white px-3.5 py-1.5 text-xs text-stone-700 hover:bg-stone-50 disabled:opacity-50">
                    {processing ? "Zpracovávám…" : `Přidat fotku (${pending.length}/${maxPhotos})`}
                  </button>
                )}
              </div>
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

          <div className="flex items-center gap-2">
            <button type="submit" disabled={submitting || processing}
              className="rounded-full bg-stone-800 px-5 py-2.5 text-xs font-medium text-white hover:bg-stone-700 disabled:opacity-50">
              {submitting ? "Pečetím…" : "Zapečetit vzkaz k výročí"}
            </button>
            <button type="button" onClick={() => setOpen(false)}
              className="rounded-full border border-stone-300 px-4 py-2.5 text-xs text-stone-600 hover:bg-stone-100">
              Zrušit
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
