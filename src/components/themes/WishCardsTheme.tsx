"use client";
/**
 * Hostovníček — split-card layout.
 * Each photo card is split: photo on the LEFT, comments section on the RIGHT.
 * Clearly different from the speech-bubble (WishesTheme) approach.
 * Mobile: stacked (photo top, comments below).
 * Adding a wish works fully in-memory — nothing saved to DB yet.
 */

import { useState, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { weddingInfo, AlbumChapter, WishPhoto, Comment } from "@/data/albumPhotos";
import { Lightbox } from "@/components/Lightbox";
import { Photo } from "@/data/photos";
import { ThemeDropdown } from "@/components/ThemeDropdown";
import { GuestBook } from "@/components/GuestBook";

type Props = { chapters: AlbumChapter<WishPhoto>[] };

const ACCENT = "#7c5c3e";
const ACCENT_BG = "#f8f2ea";

function flatPhotos(chapters: AlbumChapter<WishPhoto>[]): Photo[] {
  return chapters.flatMap((c) => c.photos);
}

// Avatar color from name
const AVATAR_COLORS = ["#f5d5b8", "#b8d5f5", "#b8f5d5", "#f5f5b8", "#d5b8f5", "#f5b8d5", "#b8f5f5", "#f5c5a3"];
function avatarBg(author: string) {
  let h = 0;
  for (let i = 0; i < author.length; i++) h = (h * 31 + author.charCodeAt(i)) & 0xffff;
  return AVATAR_COLORS[h % AVATAR_COLORS.length];
}
function initials(author: string) {
  return author.split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
}

// ── Single comment row ────────────────────────────────────────────────────────
function CommentRow({ comment, isNew }: { comment: Comment & { isNew?: boolean }; isNew?: boolean }) {
  return (
    <div className="flex gap-3 items-start py-3 border-b border-stone-100 last:border-0">
      <div
        className="w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-[10px] font-black mt-0.5"
        style={{ backgroundColor: avatarBg(comment.author), color: ACCENT }}
      >
        {initials(comment.author)}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5 flex-wrap">
          <span className="text-[12px] font-bold" style={{ color: ACCENT, fontFamily: "var(--font-playfair)" }}>
            {comment.author}
          </span>
          {isNew && (
            <span className="text-[9px] uppercase tracking-widest font-bold px-1.5 py-0.5 rounded" style={{ backgroundColor: "#f5d5b8", color: ACCENT }}>
              nové
            </span>
          )}
        </div>
        <p className="text-[12.5px] text-stone-600 leading-relaxed italic" style={{ fontFamily: "var(--font-lato)" }}>
          {comment.text}
        </p>
      </div>
    </div>
  );
}

// ── Split photo card ──────────────────────────────────────────────────────────
function PhotoCard({ photo, index, onOpen, commentEnabled }: { photo: WishPhoto; index: number; onOpen: (i: number) => void; commentEnabled: boolean }) {
  const [comments, setComments] = useState<(Comment & { isNew?: boolean })[]>(
    (photo.comments ?? []).map((c) => ({ ...c, isNew: false }))
  );
  const [showForm, setShowForm] = useState(false);
  const [author, setAuthor] = useState("");
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const textRef = useRef<HTMLTextAreaElement>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!author.trim()) { setError("Zadejte prosím své jméno."); return; }
    if (!text.trim())   { setError("Napište prosím přání."); return; }
    setComments((p) => [...p, { id: `local-${Date.now()}`, author: author.trim(), text: text.trim(), isNew: true }]);
    setAuthor(""); setText(""); setError(""); setShowForm(false);
  }

  return (
    <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-stone-200/60 flex flex-col md:flex-row">

      {/* ── LEFT: Photo ─────────────────────────────────────────────────── */}
      <button
        className={`relative flex-shrink-0 overflow-hidden group cursor-pointer block w-full aspect-[3/2] ${commentEnabled ? "md:w-[52%] md:aspect-auto md:self-stretch" : "md:aspect-[16/9]"}`}
        onClick={() => onOpen(index)}
        aria-label={photo.caption ?? "Open photo"}
      >
        <Image
          src={photo.src}
          alt={photo.caption ?? "Wedding photo"}
          fill
          className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
          style={{ objectPosition: photo.objectPosition ?? "center" }}
          sizes="(max-width: 768px) 100vw, 55vw"
        />
        {/* Caption strip at bottom */}
        {photo.caption && (
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent px-4 py-4 pointer-events-none">
            <p className="text-white/90 text-sm italic leading-snug" style={{ fontFamily: "var(--font-playfair)", fontSize: "0.95rem" }}>
              {photo.caption}
            </p>
          </div>
        )}
        {/* Expand hint */}
        <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                d="M21 21l-4.35-4.35M17 11A6 6 0 115 11a6 6 0 0112 0zm-2 0h-4m2-2v4" />
            </svg>
          </div>
        </div>
      </button>

      {/* ── Vertical divider + Comments (only when enabled) ──────────────── */}
      {commentEnabled && <div className="hidden md:block w-px bg-stone-100 flex-shrink-0" />}

      {commentEnabled && <div className="flex-1 flex flex-col min-h-0 p-5">

        {/* Header */}
        <div className="flex items-center justify-between mb-3 pb-3 border-b border-stone-100">
          <div className="flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ color: ACCENT }}>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                d="M17 8h2a2 2 0 012 2v9l-4-4H5a2 2 0 01-2-2V4a2 2 0 012-2h10a2 2 0 012 2v4z" />
            </svg>
            <span className="text-[11px] font-bold tracking-[0.3em] uppercase" style={{ color: ACCENT }}>
              Přání hostů
            </span>
          </div>
          {comments.length > 0 && (
            <span
              className="text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center text-white flex-shrink-0"
              style={{ backgroundColor: ACCENT }}
            >
              {comments.length}
            </span>
          )}
        </div>

        {/* Comment list */}
        <div className="flex-1 overflow-y-auto" style={{ maxHeight: 280 }}>
          {comments.length > 0 ? (
            <div className="flex flex-col">
              {comments.map((c) => (
                <CommentRow key={c.id} comment={c} isNew={c.isNew} />
              ))}
            </div>
          ) : (
            !showForm && (
              <div className="flex flex-col items-center justify-center py-6 gap-2">
                <svg className="w-8 h-8 text-stone-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                    d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
                <p className="text-[12px] italic text-stone-400" style={{ fontFamily: "var(--font-lato)" }}>
                  Zatím žádné přání
                </p>
              </div>
            )
          )}
        </div>

        {/* Add comment form / button */}
        <div className="mt-3 pt-3 border-t border-stone-100">
          {showForm ? (
            <form onSubmit={handleSubmit} className="flex flex-col gap-2">
              <div className="flex gap-2">
                <div className="w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center border-2 border-dashed border-stone-300 mt-0.5">
                  <svg className="w-3 h-3 text-stone-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5}
                      d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                  </svg>
                </div>
                <input
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="Vaše jméno"
                  className="flex-1 px-3 py-1.5 rounded-lg border border-stone-200 text-sm text-stone-800 placeholder:text-stone-300 focus:outline-none focus:ring-2 focus:ring-amber-200 bg-stone-50"
                />
              </div>
              <textarea
                ref={textRef}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Napište přání novomanželům…"
                rows={3}
                className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm text-stone-800 placeholder:text-stone-300 focus:outline-none focus:ring-2 focus:ring-amber-200 bg-stone-50 resize-none leading-relaxed"
              />
              {error && <p className="text-[11px] text-red-400">{error}</p>}
              <div className="flex gap-2 items-center">
                <button type="submit"
                  className="flex-1 py-1.5 text-white text-[11px] font-bold tracking-[0.2em] uppercase rounded-lg transition-opacity hover:opacity-85"
                  style={{ backgroundColor: ACCENT }}>
                  Přidat přání
                </button>
                <button type="button" onClick={() => { setShowForm(false); setError(""); }}
                  className="px-3 py-1.5 text-stone-400 text-xs hover:text-stone-600 transition-colors">
                  Zrušit
                </button>
              </div>
              <p className="text-[10px] text-stone-300 text-center">Přání se zatím neukládají · ukládání připravujeme</p>
            </form>
          ) : (
            <button
              onClick={() => { setShowForm(true); setTimeout(() => textRef.current?.focus(), 80); }}
              className="flex items-center gap-2 group w-full"
            >
              <div
                className="w-7 h-7 rounded-full border-2 border-dashed flex items-center justify-center transition-colors group-hover:bg-[#f8f2ea]"
                style={{ borderColor: ACCENT + "50" }}
              >
                <svg className="w-3 h-3 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"
                  style={{ color: ACCENT + "80" }}>
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
                </svg>
              </div>
              <span className="text-[12px] font-semibold transition-colors" style={{ color: ACCENT + "90", fontFamily: "var(--font-lato)" }}>
                {comments.length > 0 ? "Přidat další přání" : "Přidat přání"}
              </span>
            </button>
          )}
        </div>

      </div>}
    </div>
  );
}

// ── Main theme ────────────────────────────────────────────────────────────────
export function WishCardsTheme({ chapters }: Props) {
  const all = flatPhotos(chapters);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  let globalIndex = 0;

  return (
    <div className="min-h-screen text-stone-900" style={{ backgroundColor: ACCENT_BG, fontFamily: "var(--font-lato)" }}>

      {/* ── NAV ──────────────────────────────────────────────────────────── */}
      <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-sm border-b border-stone-200/60" style={{ backgroundColor: ACCENT_BG + "ee" }}>
        <div className="max-w-6xl mx-auto px-5 py-3 flex items-center justify-between gap-4 flex-wrap">
          <Link href="/" className="hover:opacity-60 transition-opacity"
            style={{ color: ACCENT, fontFamily: "var(--font-playfair)", fontStyle: "italic", fontSize: "1.1rem" }}>
            ← {weddingInfo.coupleNames}
          </Link>
          <ThemeDropdown currentThemeId="hostovnicek" />
        </div>
      </nav>

      {/* ── HERO ─────────────────────────────────────────────────────────── */}
      <div className="relative h-screen w-full overflow-hidden">
        <Image src="/redlichovi/Redlichovi-02707.jpg" alt="Hero" fill className="object-cover" priority sizes="100vw"
          style={{ objectPosition: "50% 30%" }} />
        <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom,rgba(50,30,10,.55) 0%,rgba(50,30,10,.15) 45%,rgba(50,30,10,.70) 100%)" }} />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-white px-6">
          <p className="text-xs tracking-[0.6em] uppercase mb-4 animate-fadeIn" style={{ color: "#e8c99a", animationDelay: "0.2s" }}>
            {weddingInfo.date}
          </p>
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-normal italic mb-5 drop-shadow-xl animate-fadeInUp"
            style={{ fontFamily: "var(--font-playfair)", animationDelay: "0.4s" }}>
            {weddingInfo.coupleNames}
          </h1>
          <div className="flex items-center gap-3 animate-fadeIn" style={{ animationDelay: "0.7s" }}>
            <div className="h-px w-10" style={{ backgroundColor: "#e8c99a" }} />
            <svg viewBox="0 0 40 14" className="w-10 h-3.5">
              <path d="M1 7 Q10 1 20 7 Q30 13 39 7" stroke="#e8c99a" strokeWidth="1.2" fill="none" />
            </svg>
            <div className="h-px w-10" style={{ backgroundColor: "#e8c99a" }} />
          </div>
          <p className="text-xs tracking-[0.35em] uppercase mt-4 animate-fadeIn" style={{ color: "rgba(255,255,255,0.55)", animationDelay: "0.9s" }}>
            Hostovníček přání
          </p>
        </div>
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce-slow" style={{ color: "#e8c99a66" }}>
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>

      {/* ── CHAPTERS ─────────────────────────────────────────────────────── */}
      <div className="pt-14 pb-20">
        {chapters.map((chapter, idx) => {
          const chapterPhotos = chapter.photos.map((photo) => ({ photo, index: globalIndex++ }));
          return (
            <section key={chapter.id} className="mb-20">
              <div className="text-center px-6 mb-10">
                {chapter.subtitle && (
                  <p className="text-[10px] tracking-[0.45em] uppercase mb-1.5" style={{ color: ACCENT + "90" }}>
                    {chapter.subtitle}
                  </p>
                )}
                <h2 className="text-4xl md:text-5xl font-normal italic" style={{ color: "#3c2310", fontFamily: "var(--font-playfair)" }}>
                  {chapter.title}
                </h2>
                <div className="flex items-center justify-center gap-3 mt-3">
                  <div className="h-px w-12" style={{ backgroundColor: ACCENT + "40" }} />
                  <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: ACCENT + "70" }} />
                  <div className="h-px w-12" style={{ backgroundColor: ACCENT + "40" }} />
                </div>
                <p className="text-[10px] tracking-[0.3em] uppercase mt-2" style={{ color: ACCENT + "55" }}>
                  {chapterPhotos.length} fotografií
                </p>
              </div>

              {/* Single column — split cards are wide, 1 per row works well */}
              <div className="max-w-4xl mx-auto px-4 md:px-8 flex flex-col gap-6">
                {chapterPhotos.map(({ photo, index }) => (
                  <PhotoCard key={photo.id} photo={photo} index={index} onOpen={setLightboxIndex} commentEnabled={index < 5} />
                ))}
              </div>

              {idx < chapters.length - 1 && (
                <div className="mt-16 flex items-center justify-center gap-4 px-8">
                  <div className="flex-1 max-w-xs h-px" style={{ backgroundColor: ACCENT + "25" }} />
                  <div className="flex items-center gap-2">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="rounded-full" style={{ width: i === 1 ? 6 : 4, height: i === 1 ? 6 : 4, backgroundColor: ACCENT + (i === 1 ? "70" : "40") }} />
                    ))}
                  </div>
                  <div className="flex-1 max-w-xs h-px" style={{ backgroundColor: ACCENT + "25" }} />
                </div>
              )}
            </section>
          );
        })}
      </div>

      {/* ── CLOSING ──────────────────────────────────────────────────────── */}
      <div className="py-20 text-center px-6" style={{ backgroundColor: "#3c2310" }}>
        <p className="text-3xl md:text-5xl font-normal italic mb-5" style={{ color: "#e8c99a", fontFamily: "var(--font-playfair)" }}>
          &ldquo;{weddingInfo.closingQuote}&rdquo;
        </p>
        <div className="flex items-center justify-center gap-3 mb-5">
          <div className="h-px w-12" style={{ backgroundColor: "#e8c99a50" }} />
          <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: "#e8c99a80" }} />
          <div className="h-px w-12" style={{ backgroundColor: "#e8c99a50" }} />
        </div>
        <p className="text-sm tracking-[0.35em] uppercase" style={{ color: "#e8c99a99" }}>
          {weddingInfo.coupleNames} · {weddingInfo.date}
        </p>
        <p className="text-xs tracking-[0.25em] uppercase mt-2" style={{ color: "#e8c99a55" }}>
          {weddingInfo.photographer}
        </p>
      </div>

      <GuestBook weddingId="demo-hostovnicek" variant="light" sectionBg="#fdf8f2" accentColor="#7c5c3e" cardsPerRow={4} />

      {lightboxIndex !== null && (
        <Lightbox photos={all} currentIndex={lightboxIndex} onClose={() => setLightboxIndex(null)} onNavigate={setLightboxIndex} />
      )}
    </div>
  );
}
