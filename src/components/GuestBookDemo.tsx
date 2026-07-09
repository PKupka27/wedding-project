"use client";
/**
 * GuestBookDemo — in-memory vzkazy pro demo šablony.
 * Žádná databáze, žádné API — vzkazy žijí jen v paměti prohlížeče
 * a zmizí po reloadu stránky.
 */

import { useState } from "react";

interface Message {
  id: string;
  author: string;
  text: string;
  createdAt: string;
}

const PALETTES = [
  { bg: "#fde8ef", initBg: "#fbb6ce", name: "#9d174d" },
  { bg: "#e8f0fd", initBg: "#bfdbfe", name: "#1e40af" },
  { bg: "#edfde8", initBg: "#bbf7d0", name: "#166534" },
  { bg: "#fdf6e8", initBg: "#fde68a", name: "#92400e" },
  { bg: "#f5e8fd", initBg: "#e9d5ff", name: "#5b21b6" },
  { bg: "#fde8e8", initBg: "#fecaca", name: "#991b1b" },
  { bg: "#e8fdf8", initBg: "#a7f3d0", name: "#065f46" },
  { bg: "#fdf0e8", initBg: "#fed7aa", name: "#9a3412" },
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

let demoIdCounter = 0;

export function GuestBookDemo() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [author, setAuthor] = useState("");
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!author.trim()) { setError("Zadejte prosím své jméno."); return; }
    if (!text.trim())   { setError("Napište prosím vzkaz."); return; }

    const msg: Message = {
      id: `demo-${++demoIdCounter}`,
      author: author.trim(),
      text: text.trim(),
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, msg]);
    setAuthor("");
    setText("");
    setError("");
    setSuccess(true);
    setTimeout(() => setSuccess(false), 4000);
  }

  return (
    <section className="bg-[#faf8f4] py-20 px-5 border-t border-stone-200">
      <div className="max-w-2xl mx-auto">

        {/* Demo notice */}
        <div className="mb-8 rounded-xl bg-amber-50 border border-amber-200 px-5 py-3 text-center">
          <p className="text-xs text-amber-700 font-medium">
            Toto je ukázkový hostovníček — vzkazy se ukládají jen v paměti prohlížeče a po reloadu zmizí.
          </p>
        </div>

        <div className="text-center mb-12">
          <div className="h-px w-16 mx-auto mb-8 bg-amber-400/40" />
          <h2 className="text-3xl font-light mb-3 text-stone-800" style={{ fontFamily: "var(--font-playfair)" }}>
            Nástěnka vzkazu
          </h2>
          <p className="text-sm tracking-wide text-stone-500">
            Zanechte novomanželům vzkaz
          </p>
        </div>

        {/* Messages */}
        {messages.length === 0 ? (
          <p className="text-center text-sm italic mb-10 text-stone-400" style={{ fontFamily: "var(--font-playfair)" }}>
            Zatím žádné vzkazy — buďte první!
          </p>
        ) : (
          <div className="flex flex-col gap-4 mb-12">
            {messages.map((msg) => {
              const p = pal(msg.author);
              return (
                <div key={msg.id} className="rounded-2xl p-5" style={{ backgroundColor: p.bg }}>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                      style={{ backgroundColor: p.initBg, color: p.name }}>
                      {initials(msg.author)}
                    </div>
                    <div>
                      <p className="text-sm font-semibold" style={{ color: p.name }}>{msg.author}</p>
                      <p className="text-[10px] mt-0.5 text-stone-400">{formatDate(msg.createdAt)}</p>
                    </div>
                  </div>
                  <p className="text-sm leading-relaxed italic text-stone-700" style={{ fontFamily: "var(--font-playfair)" }}>
                    {msg.text}
                  </p>
                </div>
              );
            })}
          </div>
        )}

        {/* Form */}
        {success ? (
          <div className="text-center py-8">
            <div className="text-3xl mb-3">💌</div>
            <p className="text-lg font-light text-stone-700" style={{ fontFamily: "var(--font-playfair)" }}>
              Vzkaz přidán, děkujeme!
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <input
              value={author} onChange={(e) => setAuthor(e.target.value)}
              placeholder="Vaše jméno" maxLength={80}
              className="w-full px-4 py-3 rounded-xl border border-stone-200 bg-white text-sm text-stone-800 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-300 transition"
            />
            <textarea
              value={text} onChange={(e) => setText(e.target.value)}
              placeholder="Napište vzkaz novomanželům…" rows={4} maxLength={600}
              className="w-full px-4 py-3 rounded-xl border border-stone-200 bg-white text-sm text-stone-800 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-300 transition resize-none leading-relaxed"
            />
            {error && <p className="text-xs text-red-500">{error}</p>}
            <button type="submit"
              className="w-full py-3 rounded-xl bg-stone-800 text-white text-sm font-semibold tracking-widest uppercase hover:bg-stone-700 transition">
              Přidat vzkaz
            </button>
          </form>
        )}

        <div className="h-px w-16 mx-auto mt-12 bg-amber-400/40" />
      </div>
    </section>
  );
}
