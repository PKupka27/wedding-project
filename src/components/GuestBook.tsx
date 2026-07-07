"use client";
/**
 * GuestBook — nástěnka vzkazu na konci každého alba.
 *
 * Ve wedding-project (ukázky): zprávy se ukládají do localStorage.
 * Pro produkci (petr-bara): předat apiUrl prop → POST/GET na /api/messages.
 */

import { useState, useEffect, useRef } from "react";

export interface GuestBookMessage {
  id: string;
  author: string;
  text: string;
  createdAt: string;
}

interface Props {
  /** Unikátní klíč pro localStorage (nebo query param pro API) */
  weddingId: string;
  /** Pokud je zadáno, používá API místo localStorage */
  apiUrl?: string;
  /** Barevný motiv */
  variant?: "light" | "dark" | "rose";
  /** Zobrazit zprávy jako karty vedle sebe (min 4 na řádek na desktopu) */
  cardsPerRow?: number;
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
  return author
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0] ?? "")
    .join("")
    .toUpperCase();
}

function formatDate(iso: string) {
  try {
    return new Intl.DateTimeFormat("cs-CZ", { day: "numeric", month: "long", year: "numeric" }).format(
      new Date(iso)
    );
  } catch {
    return iso;
  }
}

export function GuestBook({ weddingId, apiUrl, variant = "light", cardsPerRow }: Props) {
  const isWide = (cardsPerRow ?? 1) >= 4;
  const [messages, setMessages] = useState<GuestBookMessage[]>([]);
  const [author, setAuthor] = useState("");
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const textRef = useRef<HTMLTextAreaElement>(null);
  const lsKey = `guestbook_${weddingId}`;

  // Load messages on mount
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
    if (!text.trim()) { setError("Napište prosím vzkaz."); return; }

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
        const res = await fetch(`${apiUrl}/messages`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ weddingId, guestName: newMsg.author, messageText: newMsg.text }),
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
      const updated = [...messages, newMsg];
      setMessages(updated);
      try { localStorage.setItem(lsKey, JSON.stringify(updated)); } catch {}
    }

    setAuthor("");
    setText("");
    setSubmitting(false);
    setSuccess(true);
    setTimeout(() => setSuccess(false), 4000);
  }

  // Colours per variant
  const isDark = variant === "dark";
  const isRose = variant === "rose";
  const sectionBg = isDark ? "bg-[#0f0f0f]" : isRose ? "bg-rose-50" : "bg-[#faf8f4]";
  const headingColor = isDark ? "text-white" : "text-stone-800";
  const subColor = isDark ? "text-neutral-400" : "text-stone-500";
  const inputBg = isDark ? "bg-[#1a1a1a] border-neutral-700 text-white placeholder:text-neutral-600" : isRose ? "bg-white border-rose-200 text-rose-900 placeholder:text-rose-300" : "bg-white border-stone-200 text-stone-800 placeholder:text-stone-400";
  const btnBg = isDark ? "bg-white text-black hover:bg-neutral-200" : isRose ? "bg-rose-800 text-white hover:bg-rose-700" : "bg-stone-800 text-white hover:bg-stone-700";
  const dividerColor = isDark ? "bg-neutral-800" : isRose ? "bg-rose-200/50" : "bg-stone-200/70";
  const cardBorder = isDark ? "border-neutral-800" : "border-transparent";

  return (
    <section className={`${sectionBg} py-20 px-5`} id="nastěnka">
      <div className={isWide ? "max-w-7xl mx-auto" : "max-w-2xl mx-auto"}>

        {/* Heading */}
        <div className="text-center mb-12">
          <div className={`h-px w-16 mx-auto mb-8 ${dividerColor}`} />
          <h2
            className={`text-3xl md:text-4xl font-light mb-3 ${headingColor}`}
            style={{ fontFamily: "var(--font-playfair)" }}
          >
            Nástěnka vzkazu
          </h2>
          <p className={`text-sm tracking-wide ${subColor}`} style={{ fontFamily: "var(--font-lato)" }}>
            Napište novomanželům pár slov přímo zde
          </p>
        </div>

        {/* Messages list */}
        {messages.length > 0 && (
          <div className={isWide ? "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-12" : "flex flex-col gap-4 mb-12"}>
            {messages.map((msg) => {
              const p = pal(msg.author);
              return (
                <div
                  key={msg.id}
                  className={`rounded-2xl p-5 border ${cardBorder}`}
                  style={{ backgroundColor: isDark ? "#1a1a1a" : p.bg }}
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div
                      className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                      style={{ backgroundColor: p.initBg, color: p.name }}
                    >
                      {initials(msg.author)}
                    </div>
                    <div>
                      <p
                        className="text-sm font-semibold leading-none"
                        style={{ color: isDark ? "#fff" : p.name, fontFamily: "var(--font-lato)" }}
                      >
                        {msg.author}
                      </p>
                      <p
                        className={`text-[10px] mt-0.5 ${isDark ? "text-neutral-500" : "text-stone-400"}`}
                        style={{ fontFamily: "var(--font-lato)" }}
                      >
                        {formatDate(msg.createdAt)}
                      </p>
                    </div>
                  </div>
                  <p
                    className={`text-sm leading-relaxed italic ${isDark ? "text-neutral-300" : "text-stone-700"}`}
                    style={{ fontFamily: "var(--font-playfair)" }}
                  >
                    {msg.text}
                  </p>
                </div>
              );
            })}
          </div>
        )}

        {messages.length === 0 && (
          <p
            className={`text-center text-sm italic mb-10 ${subColor}`}
            style={{ fontFamily: "var(--font-playfair)" }}
          >
            Zatím žádné vzkazy — buďte první!
          </p>
        )}

        {/* Form */}
        {success ? (
          <div className="text-center py-8">
            <div className="text-3xl mb-3">💌</div>
            <p
              className={`text-lg font-light ${headingColor}`}
              style={{ fontFamily: "var(--font-playfair)" }}
            >
              Vzkaz byl přidán, děkujeme!
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <input
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="Vaše jméno"
              maxLength={80}
              className={`w-full px-4 py-3 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-stone-300 transition ${inputBg}`}
            />
            <textarea
              ref={textRef}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Napište vzkaz novomanželům…"
              rows={4}
              maxLength={600}
              className={`w-full px-4 py-3 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-stone-300 transition resize-none leading-relaxed ${inputBg}`}
            />
            {error && (
              <p className="text-xs text-red-500" style={{ fontFamily: "var(--font-lato)" }}>
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={submitting}
              className={`w-full py-3 rounded-xl text-sm font-semibold tracking-widest uppercase transition disabled:opacity-50 ${btnBg}`}
              style={{ fontFamily: "var(--font-lato)" }}
            >
              {submitting ? "Ukládám…" : "Přidat vzkaz"}
            </button>
            {!apiUrl && (
              <p className={`text-[10px] text-center ${subColor}`} style={{ fontFamily: "var(--font-lato)" }}>
                Vzkazy jsou uloženy lokálně v tomto prohlížeči · produkční verze ukládá na server
              </p>
            )}
          </form>
        )}

        <div className={`h-px w-16 mx-auto mt-12 ${dividerColor}`} />
      </div>
    </section>
  );
}
