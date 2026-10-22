"use client";
/**
 * Wishes (Přání) — cloud bubble theme.
 * Comments appear as proper cloud shapes (thought bubbles) with bumpy rounded
 * tops and a trail of descending circles connecting each cloud to its photo.
 * Adding a wish is fully functional in-memory — nothing saved to DB yet.
 */

import { useState, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { AlbumChapter, WishPhoto, Comment } from "@/data/albumPhotos";
import type { ThemeProps } from "@/themes/types";
import { themeInfo } from "@/themes/info";
import { Lightbox } from "@/components/Lightbox";
import { Photo } from "@/data/photos";
import { ThemeDropdown } from "@/components/ThemeDropdown";
import { GuestBook } from "@/components/GuestBook";

type Props = Omit<ThemeProps, "chapters"> & { chapters: AlbumChapter<WishPhoto>[] };

function flatPhotos(chapters: AlbumChapter<WishPhoto>[]): Photo[] {
  return chapters.flatMap((c) => c.photos);
}

// Per-author colour palette
const PALETTES = [
  { bg: "#fde8ef", glow: "#f9a8c9", name: "#9d174d", text: "#831843" },
  { bg: "#e8f0fd", glow: "#93c5fd", name: "#1e40af", text: "#1e3a8a" },
  { bg: "#edfde8", glow: "#86efac", name: "#166534", text: "#14532d" },
  { bg: "#fdf6e8", glow: "#fcd34d", name: "#92400e", text: "#78350f" },
  { bg: "#f5e8fd", glow: "#d8b4fe", name: "#5b21b6", text: "#4c1d95" },
  { bg: "#fde8e8", glow: "#fca5a5", name: "#991b1b", text: "#7f1d1d" },
  { bg: "#e8fdf8", glow: "#6ee7b7", name: "#065f46", text: "#064e3b" },
  { bg: "#fdf0e8", glow: "#fdba74", name: "#9a3412", text: "#7c2d12" },
];
function pal(author: string) {
  let h = 0;
  for (let i = 0; i < author.length; i++) h = (h * 31 + author.charCodeAt(i)) & 0xffff;
  return PALETTES[h % PALETTES.length];
}
function initials(author: string) {
  return author.split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
}

function HeartDivider() {
  return (
    <div className="flex items-center justify-center gap-3 my-1">
      <div className="h-px w-8 bg-rose-300/50" />
      <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-rose-400/60">
        <path d="M12 21.593c-5.63-5.539-11-10.297-11-14.402 0-3.791 3.068-5.191 5.281-5.191 1.312 0 4.151.501 5.719 4.457 1.59-3.968 4.464-4.447 5.726-4.447 2.54 0 5.274 1.621 5.274 5.181 0 4.069-5.136 8.625-11 14.402z" />
      </svg>
      <div className="h-px w-8 bg-rose-300/50" />
    </div>
  );
}

// ── Cloud bubble ──────────────────────────────────────────────────────────────
// Bumpy top made from 5 circles flush-distributed + a rounded rectangle body.
// drop-shadow on the outer wrapper treats the whole shape as one silhouette.
const BUMPS = [22, 30, 38, 30, 22]; // circle diameters across the top

function CloudBubble({
  comment,
  isNew,
}: {
  comment: Comment & { isNew?: boolean };
  isNew?: boolean;
}) {
  const p = pal(comment.author);

  return (
    <div
      style={{
        maxWidth: 360,
        // Unified cloud shadow — drop-shadow follows the real alpha silhouette
        filter: `drop-shadow(0 0 4px ${p.glow}90) drop-shadow(0 3px 10px rgba(0,0,0,0.08))`,
      }}
    >
      {/* ── Bumpy top row ──────────────────────────────────────────── */}
      {/* align-items: flex-end so circles sit flush on their bottom edge */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
          paddingLeft: 14,
          paddingRight: 14,
          // Overlap the body by half the tallest bump so they merge
          marginBottom: -(BUMPS[2] / 2),
          position: "relative",
          zIndex: 2,
        }}
      >
        {BUMPS.map((d, i) => (
          <div
            key={i}
            style={{
              width: d,
              height: d,
              borderRadius: "50%",
              backgroundColor: p.bg,
              flexShrink: 0,
            }}
          />
        ))}
      </div>

      {/* ── Cloud body ─────────────────────────────────────────────── */}
      <div
        style={{
          backgroundColor: p.bg,
          borderRadius: 22,
          // Extra top padding so text doesn't hide under the bumps
          padding: "22px 18px 14px 18px",
          position: "relative",
          zIndex: 1,
        }}
      >
        {/* Author row */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
          <div
            style={{
              width: 28, height: 28, borderRadius: "50%",
              backgroundColor: p.glow,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 10, fontWeight: 900, color: p.name,
              flexShrink: 0,
            }}
          >
            {initials(comment.author)}
          </div>
          <span style={{ fontSize: 12, fontWeight: 700, color: p.name, letterSpacing: "0.04em" }}>
            {comment.author}
          </span>
          {isNew && (
            <span
              style={{
                fontSize: 9, fontWeight: 700, textTransform: "uppercase",
                letterSpacing: "0.15em", padding: "2px 6px", borderRadius: 99,
                backgroundColor: p.glow, color: p.name, marginLeft: "auto",
              }}
            >
              nové
            </span>
          )}
        </div>

        {/* Comment text */}
        <p
          style={{
            fontSize: 13, fontStyle: "italic", color: p.text,
            lineHeight: 1.65, margin: 0,
            fontFamily: "var(--font-lato)",
          }}
        >
          {comment.text}
        </p>
      </div>
    </div>
  );
}

// ── Ghost cloud — "add wish" button ──────────────────────────────────────────
function GhostCloud({ label }: { label: string }) {
  const bg = "#fdf4f7";
  const border = "#fecdd3";

  return (
    <div style={{ maxWidth: 360 }}>
      {/* Bumps row */}
      <div
        style={{
          display: "flex", alignItems: "flex-end", justifyContent: "space-between",
          paddingLeft: 14, paddingRight: 14,
          marginBottom: -(BUMPS[2] / 2),
          position: "relative", zIndex: 2,
        }}
      >
        {BUMPS.map((d, i) => (
          <div
            key={i}
            style={{
              width: d, height: d, borderRadius: "50%",
              backgroundColor: bg,
              border: `1.5px dashed ${border}`,
              flexShrink: 0,
            }}
          />
        ))}
      </div>
      {/* Body */}
      <div
        style={{
          backgroundColor: bg, borderRadius: 22,
          padding: "22px 18px 12px 18px",
          border: `1.5px dashed ${border}`,
          position: "relative", zIndex: 1,
          display: "flex", alignItems: "center", gap: 8,
        }}
      >
        <svg style={{ width: 14, height: 14, color: "#fda4af", flexShrink: 0 }}
          fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
        </svg>
        <span style={{ fontSize: 12, fontStyle: "italic", color: "#fda4af", fontFamily: "var(--font-lato)" }}>
          {label}
        </span>
      </div>
    </div>
  );
}

// ── Thought-bubble trail — small circles from photo down to first cloud ────────
function ThoughtTrail({ color }: { color: string }) {
  return (
    <div style={{ paddingLeft: 28, paddingBottom: 4, display: "flex", flexDirection: "column", gap: 4 }}>
      <div style={{ width: 13, height: 13, borderRadius: "50%", backgroundColor: color }} />
      <div style={{ width: 9,  height: 9,  borderRadius: "50%", backgroundColor: color, marginLeft: 6 }} />
      <div style={{ width: 6,  height: 6,  borderRadius: "50%", backgroundColor: color, marginLeft: 11 }} />
    </div>
  );
}

// ── PhotoCard ─────────────────────────────────────────────────────────────────
function PhotoCard({ photo, index, onOpen, wishes = true }: { photo: WishPhoto; index: number; onOpen: (i: number) => void; wishes?: boolean }) {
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

  const firstColor = comments.length > 0 ? pal(comments[0].author).bg : "#fde8ef";

  return (
    <div className="flex flex-col">

      {/* Photo */}
      <button
        className="relative w-full overflow-hidden group cursor-pointer rounded-2xl shadow-lg block"
        style={{ aspectRatio: photo.portrait ? "2/3" : "3/2" }}
        onClick={() => onOpen(index)}
        aria-label={photo.caption ?? "Open photo"}
      >
        <Image
          src={photo.src} alt={photo.caption ?? "Wedding photo"}
          fill className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
          style={{ objectPosition: photo.objectPosition ?? "center" }}
          sizes="(max-width: 768px) 100vw, 50vw"
        />
        {photo.caption && (
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/55 to-transparent px-4 py-4 pointer-events-none">
            <p className="text-white/90 text-sm italic leading-snug" style={{ fontFamily: "var(--font-cormorant)", fontSize: "1.05rem" }}>
              {photo.caption}
            </p>
          </div>
        )}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300" />
      </button>

      {/* Thought trail — only when there are clouds to connect to */}
      {comments.length > 0 && <ThoughtTrail color={firstColor} />}

      {/* Cloud bubbles */}
      <div className="flex flex-col gap-4">
        {comments.map((c, i) => (
          <CloudBubble key={c.id} comment={c} isNew={c.isNew} />
        ))}
      </div>

      {/* Add wish – jen v demu: přání k fotkám se zatím neukládají, v albu páru slouží vzkazník níže */}
      {wishes && <div className="mt-4">
        {showForm ? (
          <form onSubmit={handleSubmit} className="flex flex-col gap-2" style={{ maxWidth: 360 }}>
            <input
              value={author} onChange={(e) => setAuthor(e.target.value)}
              placeholder="Vaše jméno"
              className="w-full px-3 py-2 rounded-xl border border-rose-200 text-sm text-rose-900 placeholder:text-rose-300 focus:outline-none focus:ring-2 focus:ring-rose-200 bg-white"
            />
            <textarea
              ref={textRef} value={text} onChange={(e) => setText(e.target.value)}
              placeholder="Napište přání novomanželům…"
              rows={3}
              className="w-full px-3 py-2 rounded-xl border border-rose-200 text-sm text-rose-900 placeholder:text-rose-300 focus:outline-none focus:ring-2 focus:ring-rose-200 bg-white resize-none leading-relaxed"
            />
            {error && <p className="text-[11px] text-rose-500">{error}</p>}
            <div className="flex gap-2">
              <button type="submit"
                className="flex-1 py-2 bg-rose-700 text-white text-[11px] font-bold tracking-widest uppercase rounded-xl hover:bg-rose-600 transition-colors">
                Přidat přání
              </button>
              <button type="button" onClick={() => { setShowForm(false); setError(""); }}
                className="px-4 text-rose-400 text-xs hover:text-rose-600 transition-colors">
                Zrušit
              </button>
            </div>
            <p className="text-[10px] text-rose-300 text-center">Přání se zatím neukládají · ukládání připravujeme</p>
          </form>
        ) : (
          <button
            onClick={() => { setShowForm(true); setTimeout(() => textRef.current?.focus(), 80); }}
            className="hover:opacity-70 transition-opacity text-left"
          >
            <GhostCloud label={comments.length > 0 ? "Přidat další přání…" : "Být první, kdo popřeje…"} />
          </button>
        )}
      </div>}

    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export function WishesTheme({ chapters, wedding, apiUrl, heroSrc, heroPosition }: Props) {
  const info = themeInfo(wedding, apiUrl, "demo-prani");
  const all = flatPhotos(chapters);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  let globalIndex = 0;

  return (
    <div className="min-h-screen bg-[#faf6f1] text-rose-950" style={{ fontFamily: "var(--font-raleway)" }}>

      {/* NAV */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/85 backdrop-blur-sm border-b border-rose-200/50">
        <div className="max-w-6xl mx-auto px-5 py-3 flex items-center justify-between gap-4 flex-wrap">
          <Link href={info.live ? "#" : "/"} className="hover:opacity-60 transition-opacity text-rose-700/60"
            style={{ fontFamily: "var(--font-cormorant)", fontStyle: "italic", fontSize: "1.1rem" }}>
            ← {info.coupleNames}
          </Link>
          {!info.live && <ThemeDropdown currentThemeId="prani" />}
        </div>
      </nav>

      {/* HERO */}
      <div className="relative h-screen w-full overflow-hidden">
        <Image src={heroSrc ?? "/redlichovi/Redlichovi-04529.jpg"} alt="Hero" fill className="object-cover" priority sizes="100vw"
          style={{ objectPosition: heroSrc ? heroPosition ?? "50% 40%" : "50% 22%" }} />
        <div className="absolute inset-0 bg-gradient-to-b from-rose-950/50 via-rose-950/20 to-rose-950/75" />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-white px-4">
          <p className="text-xs tracking-[0.55em] uppercase mb-5 text-rose-200/70 animate-fadeIn" style={{ animationDelay: "0.2s" }}>
            {info.date}
          </p>
          <h1 className="text-6xl md:text-8xl lg:text-9xl font-light italic mb-4 drop-shadow-lg animate-fadeInUp"
            style={{ fontFamily: "var(--font-cormorant)", animationDelay: "0.4s" }}>
            {info.coupleNames}
          </h1>
          <HeartDivider />
          <p className="text-sm tracking-[0.3em] uppercase text-rose-100/70 mt-3 animate-fadeIn" style={{ animationDelay: "0.8s" }}>
            {info.tagline}
          </p>
          <p className="text-xs tracking-[0.2em] text-rose-200/45 mt-5 animate-fadeIn" style={{ animationDelay: "1s" }}>
            Popřejte novomanželům přímo k fotografii
          </p>
        </div>
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-rose-200/40 animate-bounce-slow">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>

      {/* CHAPTERS */}
      <div className="pt-14 pb-20">
        {chapters.map((chapter, idx) => {
          const chapterPhotos = chapter.photos.map((photo) => ({ photo, index: globalIndex++ }));
          return (
            <section key={chapter.id} className="mb-20">
              <div className="text-center px-6 mb-10">
                {chapter.subtitle && (
                  <p className="text-[10px] tracking-[0.4em] uppercase text-rose-500/55 mb-1">{chapter.subtitle}</p>
                )}
                <h2 className="text-4xl md:text-5xl font-light italic text-rose-900" style={{ fontFamily: "var(--font-cormorant)" }}>
                  {chapter.title}
                </h2>
                <HeartDivider />
                <p className="text-[10px] tracking-[0.3em] uppercase text-rose-400/45 mt-1">{chapterPhotos.length} fotografií</p>
              </div>

              <div className="max-w-5xl mx-auto px-4 md:px-8">
                <div className="flex flex-col gap-12 md:hidden">
                  {chapterPhotos.map(({ photo, index }) => (
                    <PhotoCard key={photo.id} photo={photo} index={index} onOpen={setLightboxIndex} wishes={!info.live} />
                  ))}
                </div>
                <div className="hidden md:grid grid-cols-2 gap-x-8 gap-y-14">
                  {chapterPhotos.map(({ photo, index }) => (
                    <PhotoCard key={photo.id} photo={photo} index={index} onOpen={setLightboxIndex} wishes={!info.live} />
                  ))}
                </div>
              </div>

              {idx < chapters.length - 1 && (
                <div className="mt-16 flex items-center justify-center gap-4 px-8">
                  <div className="flex-1 max-w-xs h-px bg-rose-200/40" />
                  <HeartDivider />
                  <div className="flex-1 max-w-xs h-px bg-rose-200/40" />
                </div>
              )}
            </section>
          );
        })}
      </div>

      {/* CLOSING */}
      <div className="bg-rose-900 text-white text-center py-20 px-6">
        <p className="text-3xl md:text-5xl font-light italic mb-5 text-rose-100" style={{ fontFamily: "var(--font-cormorant)" }}>
          &ldquo;{info.closingQuote}&rdquo;
        </p>
        <HeartDivider />
        <p className="text-sm tracking-[0.35em] uppercase text-rose-300 mt-5">{info.coupleNames} · {info.date}</p>
        <p className="text-xs tracking-[0.25em] uppercase text-rose-500 mt-2">{info.photographerUrl ? (
            <a href={`https://${info.photographerUrl.replace(/^https?:\/\//, "")}`} target="_blank" rel="noopener noreferrer" className="hover:underline">{info.photographer}</a>
          ) : info.photographer}</p>
      </div>

      <GuestBook weddingId={info.weddingId} apiUrl={info.apiUrl} variant="rose" accentColor="#be185d" cardsPerRow={4} />

      {lightboxIndex !== null && (
        <Lightbox photos={all} currentIndex={lightboxIndex} onClose={() => setLightboxIndex(null)} onNavigate={setLightboxIndex} />
      )}
    </div>
  );
}
