"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { compressImage } from "@/lib/compressImage";
import { presignAnniversaryPhoto, submitAnniversaryPost } from "@/app/[slug]/vyroci/actions";

interface Pending { id: string; blob: Blob; preview: string }

const input = "w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-sm text-stone-800 placeholder:text-stone-400 outline-none focus:border-stone-500 focus:ring-2 focus:ring-stone-200";

/** Formulář příspěvku k výročí: jméno, vzkaz, volba viditelnosti, až 3 fotky (presigned PUT přímo do S3). */
export function AnniversaryForm({ slug, photosEnabled, maxPhotos, maxBytes }: {
  slug: string; photosEnabled: boolean; maxPhotos: number; maxBytes: number;
}) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [show, setShow] = useState(false);
  const [website, setWebsite] = useState(""); // honeypot
  const [pending, setPending] = useState<Pending[]>([]);
  const [processing, setProcessing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<null | { pending: boolean }>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const pendingRef = useRef<Pending[]>([]);
  pendingRef.current = pending;
  useEffect(() => () => pendingRef.current.forEach((p) => URL.revokeObjectURL(p.preview)), []);

  async function handleFiles(files: FileList | null) {
    if (!files?.length) return;
    setError("");
    const free = maxPhotos - pending.length;
    const picked = Array.from(files).filter((f) => f.type.startsWith("image/")).slice(0, Math.max(0, free));
    if (files.length > free) setError(`K příspěvku lze přiložit max. ${maxPhotos} fotky.`);
    setProcessing(true);
    try {
      const out: Pending[] = [];
      for (const f of picked) {
        const blob = await compressImage(f, { maxBytes });
        out.push({ id: `${Date.now()}-${Math.random().toString(36).slice(2)}`, blob, preview: URL.createObjectURL(blob) });
      }
      setPending((prev) => [...prev, ...out]);
    } catch {
      setError("Fotku se nepodařilo zpracovat. Zkuste jinou.");
    } finally {
      setProcessing(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  function removePending(id: string) {
    setPending((prev) => {
      prev.filter((p) => p.id === id).forEach((p) => URL.revokeObjectURL(p.preview));
      return prev.filter((p) => p.id !== id);
    });
  }

  async function upload(): Promise<string[]> {
    const urls: string[] = [];
    for (const p of pending) {
      const pres = await presignAnniversaryPhoto(slug, "image/jpeg", p.blob.size);
      if (!pres.ok) throw new Error(pres.error);
      const put = await fetch(pres.uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=31536000, immutable" },
        body: p.blob,
      });
      if (!put.ok) throw new Error("Nahrání fotky se nezdařilo.");
      urls.push(pres.publicUrl);
    }
    return urls;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) { setError("Zadejte prosím své jméno."); return; }
    if (!text.trim()) { setError("Napište prosím vzkaz."); return; }
    setSubmitting(true);
    setError("");
    try {
      const photoUrls = pending.length ? await upload() : [];
      const r = await submitAnniversaryPost(slug, { guestName: name, text, showToGuests: show, photoUrls, website });
      if (!r.ok) { setError(r.error ?? "Nepodařilo se odeslat."); setSubmitting(false); return; }
      pending.forEach((p) => URL.revokeObjectURL(p.preview));
      setPending([]); setName(""); setText(""); setShow(false);
      setDone({ pending: !!r.pending });
      router.refresh();
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : "Nepodařilo se odeslat. Zkuste to prosím znovu.");
    }
    setSubmitting(false);
  }

  if (done) {
    return (
      <div role="status" className="rounded-2xl bg-white/80 p-8 text-center shadow-sm">
        <p className="text-lg text-stone-800" style={{ fontFamily: "'Cormorant Garamond', serif" }}>Děkujeme, příspěvek byl odeslán.</p>
        <p className="mt-2 text-sm text-stone-600">
          {done.pending ? "Ostatním hostům se zobrazí, až ho novomanželé schválí." : "Uvidí ho jen novomanželé."}
        </p>
        <button type="button" onClick={() => setDone(null)}
          className="mt-5 rounded-full border border-stone-300 px-5 py-2 text-sm text-stone-700 hover:bg-white">Napsat další</button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3" noValidate>
      <label className="sr-only" htmlFor="ann-name">Vaše jméno</label>
      <input id="ann-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} placeholder="Vaše jméno" className={input} autoComplete="name" />
      <label className="sr-only" htmlFor="ann-text">Vzkaz novomanželům</label>
      <textarea id="ann-text" value={text} onChange={(e) => setText(e.target.value)} maxLength={1000} rows={5}
        placeholder="Napište novomanželům, co jim přejete nebo co vám přijde na mysl…" className={`${input} resize-none leading-relaxed`} />

      {/* honeypot: lidé ho nevidí ani nevyplní */}
      <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}>
        <label>Web <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} /></label>
      </div>

      {photosEnabled && (
        <div className="flex flex-wrap items-center gap-2">
          {pending.map((p) => (
            <div key={p.id} className="relative h-16 w-16 overflow-hidden rounded-lg">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.preview} alt="Náhled přiložené fotky" className="h-full w-full object-cover" />
              <button type="button" onClick={() => removePending(p.id)} aria-label="Odebrat fotku"
                className="absolute right-0.5 top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-black/60 text-[11px] text-white">✕</button>
            </div>
          ))}
          {pending.length < maxPhotos && (
            <label className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-stone-400 px-4 py-3 text-xs text-stone-600 transition ${processing ? "opacity-50" : "hover:bg-white/60"}`}>
              {processing ? "Zpracovávám…" : pending.length ? "Přidat další fotku" : `Přiložit fotky (max. ${maxPhotos})`}
              <input ref={fileRef} type="file" accept="image/*" multiple className="sr-only" disabled={processing} onChange={(e) => handleFiles(e.target.files)} />
            </label>
          )}
        </div>
      )}

      <fieldset className="mt-1 space-y-2 rounded-xl bg-white/60 p-4 text-sm text-stone-700">
        <legend className="px-1 text-xs uppercase tracking-wide text-stone-500">Kdo to uvidí</legend>
        <label className="flex items-start gap-2">
          <input type="radio" name="vis" checked={!show} onChange={() => setShow(false)} className="mt-1" />
          <span><strong>Jen novomanželé</strong>: vzkaz a fotky uvidí jen oni.</span>
        </label>
        <label className="flex items-start gap-2">
          <input type="radio" name="vis" checked={show} onChange={() => setShow(true)} className="mt-1" />
          <span><strong>I ostatní hosté</strong>: zobrazí se na této stránce po schválení novomanželi.</span>
        </label>
      </fieldset>

      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <button type="submit" disabled={submitting || processing}
        className="w-full rounded-full bg-stone-800 py-3 text-sm font-medium tracking-wide text-white transition hover:bg-stone-700 disabled:opacity-50">
        {submitting ? "Odesílám…" : "Odeslat"}
      </button>
    </form>
  );
}
