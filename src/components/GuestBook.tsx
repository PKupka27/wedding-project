"use client";
/**
 * GuestBook — nástěnka vzkazu na konci každého alba.
 * - bez apiUrl → localStorage (demo, žádný zápis do DB)
 * - s apiUrl   → POST/GET na backend (produkce)
 */

import { useState, useEffect, useRef } from "react";
import { compressImage, blobToDataUrl } from "@/lib/compressImage";
import { AnniversaryOptIn } from "@/components/anniversary/AnniversaryOptIn";

export interface GuestBookMessage {
  id: string;
  author: string;
  text: string;
  createdAt: string;
  /** URL přiložených fotek (Standard/Premium) */
  photos?: string[];
}

interface PendingPhoto {
  id: string;
  blob: Blob;
  preview: string;
}

const DEMO_MAX_PHOTOS = 3;

interface Props {
  weddingId: string;
  apiUrl?: string;
  variant?: "light" | "dark" | "rose";
  cardsPerRow?: number;
  /** Přebije barvu tlačítka, oddělovačů a focusu */
  accentColor?: string;
  /** Přebije barvu pozadí sekce */
  sectionBg?: string;
}

const PALETTES = [
  { bg: "#fde8ef", ring: "#f9a8c9", name: "#9d174d", initBg: "#fbb6ce" },
  { bg: "#e8f0fd", ring: "#93c5fd", name: "#1e40af", initBg: "#bfdbfe" },
  { bg: "#edfde8", ring: "#86efac", name: "#166534", initBg: "#bbf7d0" },
  { bg: "#fdf6e8", ring: "#fcd34d", name: "#92400e", initBg: "#fde68a" },
  { bg: "#f5e8fd", ring: "#d8b4fe", name: "#5b21b6", initBg: "#e9d5ff" },
  { bg: "#fde8e8", ring: "#fca5a5", name: "#991b1b", initBg: "#fecaca" },
  { bg: "#e8fdf8", ring: "#6ee7b7", name: "#065f46", initBg: "#a7f3d0" },
  { bg: "#fdf0e8", ring: "#fdba74", name: "#9a3412", initBg: "#fed7aa" },
];

function pal(author: string) {
  let h = 0;
  for (let i = 0; i < author.length; i++) h = (h * 31 + author.charCodeAt(i)) & 0xffff;
  return PALETTES[h % PALETTES.length];
}

function initials(author: string) {
  return author.split(/\s+/).slice(0, 2).map((w) => w[0] ?? "").join("").toUpperCase();
}

function formatDate(iso: string) {
  try {
    return new Intl.DateTimeFormat("cs-CZ", { day: "numeric", month: "long", year: "numeric" }).format(new Date(iso));
  } catch { return iso; }
}

function HeartIcon({ color }: { color: string }) {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.4"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  );
}

export function GuestBook({ weddingId, apiUrl, variant = "light", cardsPerRow, accentColor, sectionBg }: Props) {
  const isWide = (cardsPerRow ?? 1) >= 4;
  const isDark = variant === "dark";
  const isRose = variant === "rose";

  // Base palette per variant
  const baseBg   = isDark ? "#0f0f0f" : isRose ? "#fdf4f5" : "#faf8f4";
  const baseAccent = isDark ? "#fbbf24" : isRose ? "#be185d" : "#a78040";

  const bg  = sectionBg  ?? baseBg;
  const ac  = accentColor ?? baseAccent;

  const headingColor = isDark ? "#ffffff" : isRose ? "#4c0519" : "#292524";
  const subColor     = isDark ? "#737373" : isRose ? "#9f1239" : "#78716c";
  const cardTextColor = isDark ? "#d4d4d4" : "#44403c";
  const inputCls = isDark
    ? "bg-[#1a1a1a] border-neutral-700 text-white placeholder:text-neutral-600 focus:border-[--ac]"
    : isRose
    ? "bg-white border-rose-200 text-rose-900 placeholder:text-rose-300"
    : "bg-white border-stone-200 text-stone-800 placeholder:text-stone-400";

  const [messages, setMessages] = useState<GuestBookMessage[]>([]);
  const [author, setAuthor]     = useState("");
  const [text, setText]         = useState("");
  const [error, setError]       = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess]   = useState(false);
  const textRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const lsKey = `guestbook_${weddingId}`;

  // Fotky ke vzkazu: v produkci podle /messages/config, v demu vždy (uloží se zmenšené lokálně)
  const [photosEnabled, setPhotosEnabled] = useState(!apiUrl);
  const [maxPhotos, setMaxPhotos] = useState(DEMO_MAX_PHOTOS);
  const [pending, setPending] = useState<PendingPhoto[]>([]);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (!apiUrl) return;
    fetch(`${apiUrl}/messages/config?weddingId=${weddingId}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((c: { photosEnabled: boolean; maxPhotos: number } | null) => {
        if (!c) return;
        setPhotosEnabled(!!c.photosEnabled);
        setMaxPhotos(c.maxPhotos || DEMO_MAX_PHOTOS);
      })
      .catch(() => {});
  }, [apiUrl, weddingId]);

  // uvolnit object URL náhledů při odchodu ze stránky
  const pendingRef = useRef<PendingPhoto[]>([]);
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
      const out: PendingPhoto[] = [];
      for (const f of picked) {
        const blob = await compressImage(f, apiUrl ? {} : { maxSide: 900, quality: 0.7 });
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

  async function uploadPending(): Promise<string[]> {
    const urls: string[] = [];
    for (const p of pending) {
      const pres = await fetch(`${apiUrl}/messages/photo-upload-url`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ weddingId, contentType: "image/jpeg", size: p.blob.size }),
      });
      if (!pres.ok) throw new Error("presign");
      const { uploadUrl, publicUrl } = await pres.json();
      const put = await fetch(uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=31536000, immutable" },
        body: p.blob,
      });
      if (!put.ok) throw new Error("upload");
      urls.push(publicUrl);
    }
    return urls;
  }

  useEffect(() => {
    if (apiUrl) {
      fetch(`${apiUrl}/messages?weddingId=${weddingId}`)
        .then((r) => r.json())
        .then((data) => setMessages(data.messages ?? []))
        .catch(() => {});
    } else {
      try {
        const stored = localStorage.getItem(lsKey);
        if (stored) setMessages(JSON.parse(stored));
      } catch {}
    }
  }, [weddingId, apiUrl, lsKey]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!author.trim()) { setError("Zadejte prosím své jméno."); return; }
    if (!text.trim())   { setError("Napište prosím vzkaz."); return; }
    setSubmitting(true);
    setError("");

    const newMsg: GuestBookMessage = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      author: author.trim(),
      text: text.trim(),
      createdAt: new Date().toISOString(),
    };

    if (apiUrl) {
      try {
        const photoUrls = pending.length ? await uploadPending() : undefined;
        const res = await fetch(`${apiUrl}/messages`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ weddingId, guestName: newMsg.author, messageText: newMsg.text, photoUrls }),
        });
        if (!res.ok) throw new Error("Chyba serveru");
        const updated = await fetch(`${apiUrl}/messages?weddingId=${weddingId}`).then((r) => r.json());
        setMessages(updated.messages ?? []);
      } catch {
        setError("Nepodařilo se uložit vzkaz. Zkuste to prosím znovu.");
        setSubmitting(false);
        return;
      }
    } else {
      if (pending.length) {
        try { newMsg.photos = await Promise.all(pending.map((p) => blobToDataUrl(p.blob))); } catch {}
      }
      const updated = [...messages, newMsg];
      setMessages(updated);
      try { localStorage.setItem(lsKey, JSON.stringify(updated)); } catch {}
    }

    pending.forEach((p) => URL.revokeObjectURL(p.preview));
    setAuthor(""); setText(""); setPending([]); setSubmitting(false);
    setSuccess(true);
    setTimeout(() => setSuccess(false), 4000);
  }

  return (
    <section id="nastěnka" style={{ backgroundColor: bg }} className="py-24 px-5">
      <div className={isWide ? "max-w-7xl mx-auto" : "max-w-2xl mx-auto"}>

        {/* Heading */}
        <div className="text-center mb-14">
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="h-px flex-1 max-w-[72px]" style={{ backgroundColor: ac + "50" }} />
            <HeartIcon color={ac} />
            <div className="h-px flex-1 max-w-[72px]" style={{ backgroundColor: ac + "50" }} />
          </div>
          <h2 className="text-3xl md:text-4xl font-light mb-3"
            style={{ fontFamily: "var(--font-playfair)", color: headingColor }}>
            Nástěnka vzkazů
          </h2>
          <p className="text-sm tracking-wide" style={{ color: subColor, fontFamily: "var(--font-lato)" }}>
            Napište novomanželům pár slov přímo zde
          </p>
          {!apiUrl && (
            <p className="text-[10px] mt-3 tracking-wide opacity-50" style={{ color: subColor }}>
              Ukázková verze · vzkazy jsou uloženy lokálně v tomto prohlížeči
            </p>
          )}
        </div>

        {/* Messages */}
        {messages.length === 0 && (
          <p className="text-center text-sm italic mb-12" style={{ color: subColor, fontFamily: "var(--font-playfair)" }}>
            Zatím žádné vzkazy — buďte první!
          </p>
        )}
        {messages.length > 0 && (
          <div className={`mb-12 ${isWide ? "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4" : "flex flex-col gap-4"}`}>
            {messages.map((msg) => {
              const p = pal(msg.author);
              return (
                <div key={msg.id} className="rounded-2xl p-5"
                  style={{ backgroundColor: isDark ? "#1a1a1a" : p.bg }}>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                      style={{ backgroundColor: p.initBg, color: p.name }}>
                      {initials(msg.author)}
                    </div>
                    <div>
                      <p className="text-sm font-semibold leading-none"
                        style={{ color: isDark ? "#fff" : p.name, fontFamily: "var(--font-lato)" }}>
                        {msg.author}
                      </p>
                      <p className="text-[10px] mt-0.5" style={{ color: isDark ? "#525252" : "#a8a29e" }}>
                        {formatDate(msg.createdAt)}
                      </p>
                    </div>
                  </div>
                  <p className="text-sm leading-relaxed italic"
                    style={{ color: cardTextColor, fontFamily: "var(--font-playfair)" }}>
                    {msg.text}
                  </p>
                  {msg.photos && msg.photos.length > 0 && (
                    <div className={`mt-3 grid gap-2 ${msg.photos.length === 1 ? "grid-cols-1" : msg.photos.length === 2 ? "grid-cols-2" : "grid-cols-3"}`}>
                      {msg.photos.map((src, i) => (
                        <a key={i} href={src} target="_blank" rel="noopener noreferrer"
                          className="block overflow-hidden rounded-lg aspect-square bg-black/5"
                          aria-label={`Fotka od ${msg.author} ${i + 1} z ${msg.photos!.length} (otevře se v novém okně)`}>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={src} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Form */}
        {success ? (
          <div className="text-center py-10">
            <div className="flex justify-center mb-4">
              <div className="w-14 h-14 rounded-full flex items-center justify-center"
                style={{ backgroundColor: ac + "18" }}>
                <HeartIcon color={ac} />
              </div>
            </div>
            <p className="text-lg font-light" style={{ fontFamily: "var(--font-playfair)", color: headingColor }}>
              Vzkaz byl přidán, děkujeme!
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-3 max-w-xl mx-auto">
            <input
              value={author} onChange={(e) => setAuthor(e.target.value)}
              placeholder="Vaše jméno" maxLength={80}
              className={`w-full px-4 py-3 rounded-xl border text-sm focus:outline-none transition ${inputCls}`}
              style={{ outline: "none" }}
              onFocus={(e) => { e.currentTarget.style.boxShadow = `0 0 0 2px ${ac}33`; e.currentTarget.style.borderColor = ac; }}
              onBlur={(e)  => { e.currentTarget.style.boxShadow = ""; e.currentTarget.style.borderColor = ""; }}
            />
            <textarea
              ref={textRef}
              value={text} onChange={(e) => setText(e.target.value)}
              placeholder="Napište vzkaz novomanželům…" rows={4} maxLength={600}
              className={`w-full px-4 py-3 rounded-xl border text-sm focus:outline-none transition resize-none leading-relaxed ${inputCls}`}
              onFocus={(e) => { e.currentTarget.style.boxShadow = `0 0 0 2px ${ac}33`; e.currentTarget.style.borderColor = ac; }}
              onBlur={(e)  => { e.currentTarget.style.boxShadow = ""; e.currentTarget.style.borderColor = ""; }}
            />
            {photosEnabled && (
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  {pending.map((p) => (
                    <div key={p.id} className="relative h-16 w-16 overflow-hidden rounded-lg">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.preview} alt="Náhled přiložené fotky" className="h-full w-full object-cover" />
                      <button type="button" onClick={() => removePending(p.id)}
                        className="absolute right-0.5 top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-black/60 text-[11px] text-white"
                        aria-label="Odebrat fotku">✕</button>
                    </div>
                  ))}
                  {pending.length < maxPhotos && (
                    <label className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed px-4 py-3 text-xs transition ${processing ? "opacity-50" : "hover:opacity-80"}`}
                      style={{ borderColor: ac + "80", color: subColor }}>
                      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 7h3l2-3h8l2 3h3v13H3zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" />
                      </svg>
                      {processing ? "Zpracovávám…" : pending.length ? "Přidat další fotku" : `Přiložit fotky (max. ${maxPhotos})`}
                      <input ref={fileRef} type="file" accept="image/*" multiple className="sr-only"
                        disabled={processing} onChange={(e) => handleFiles(e.target.files)} />
                    </label>
                  )}
                </div>
              </div>
            )}
            {error && <p className="text-xs text-red-500" role="alert">{error}</p>}
            <button type="submit" disabled={submitting || processing}
              className="w-full py-3.5 rounded-xl text-sm font-semibold tracking-widest uppercase transition disabled:opacity-50"
              style={{ backgroundColor: ac, color: isDark && ac === "#fbbf24" ? "#000" : "#fff", fontFamily: "var(--font-lato)" }}>
              {submitting ? "Ukládám…" : "Přidat vzkaz"}
            </button>
          </form>
        )}

        {/* Volitelné e-mailové připomenutí výročí (za feature flagem, výchozí vypnuto) */}
        {apiUrl && process.env.NEXT_PUBLIC_ANNIVERSARY_ENABLED === "true" && <AnniversaryOptIn />}

        {/* Bottom divider */}
        <div className="flex items-center justify-center gap-3 mt-14">
          <div className="h-px flex-1 max-w-[72px]" style={{ backgroundColor: ac + "40" }} />
          <div className="w-1 h-1 rounded-full" style={{ backgroundColor: ac + "60" }} />
          <div className="h-px flex-1 max-w-[72px]" style={{ backgroundColor: ac + "40" }} />
        </div>
      </div>
    </section>
  );
}
