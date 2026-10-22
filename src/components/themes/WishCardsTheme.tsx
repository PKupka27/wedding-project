"use client";
/**
 * Hostovníček — photo card layout with likes.
 * Each card shows the photo with a like button overlay.
 * Guest messages are collected in the GuestBook section at the bottom.
 */

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AlbumChapter, WishPhoto } from "@/data/albumPhotos";
import type { ThemeProps } from "@/themes/types";
import { themeInfo } from "@/themes/info";
import { Lightbox } from "@/components/Lightbox";
import { Photo } from "@/data/photos";
import { ThemeDropdown } from "@/components/ThemeDropdown";
import { GuestBook } from "@/components/GuestBook";

type Props = Omit<ThemeProps, "chapters"> & { chapters: AlbumChapter<WishPhoto>[] };

const ACCENT = "#7c5c3e";
const ACCENT_BG = "#f8f2ea";

function flatPhotos(chapters: AlbumChapter<WishPhoto>[]): Photo[] {
  return chapters.flatMap((c) => c.photos);
}

// ── Photo card with like button ───────────────────────────────────────────────
function PhotoCard({ photo, index, onOpen }: { photo: WishPhoto; index: number; onOpen: (i: number) => void }) {
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);

  function handleLike(e: React.MouseEvent) {
    e.stopPropagation();
    setLiked((prev) => {
      setLikeCount((c) => prev ? c - 1 : c + 1);
      return !prev;
    });
  }

  return (
    <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-stone-200/60">
      <button
        className="relative w-full aspect-[3/2] md:aspect-[16/9] overflow-hidden group cursor-pointer block"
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
        {/* Caption strip */}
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
        {/* Like button */}
        <button
          onClick={handleLike}
          aria-label={liked ? "Odebrat like" : "Dát like"}
          className="absolute bottom-3 left-3 flex items-center gap-1.5 px-2.5 py-1.5 rounded-full backdrop-blur-sm transition-all duration-200 hover:scale-110 active:scale-95"
          style={{ backgroundColor: liked ? "rgba(124,92,62,0.85)" : "rgba(255,255,255,0.20)" }}
        >
          <svg
            className="w-4 h-4 transition-colors duration-200"
            viewBox="0 0 24 24"
            fill={liked ? "white" : "none"}
            stroke={liked ? "none" : "white"}
            strokeWidth={1.8}
          >
            <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
          </svg>
          {likeCount > 0 && (
            <span className="text-[11px] font-bold text-white leading-none">{likeCount}</span>
          )}
        </button>
      </button>
    </div>
  );
}

// ── Main theme ────────────────────────────────────────────────────────────────
export function WishCardsTheme({ chapters, wedding, apiUrl, heroSrc, heroPosition }: Props) {
  const info = themeInfo(wedding, apiUrl, "demo-hostovnicek");
  const all = flatPhotos(chapters);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  let globalIndex = 0;

  return (
    <div className="min-h-screen text-stone-900" style={{ backgroundColor: ACCENT_BG, fontFamily: "var(--font-lato)" }}>

      {/* ── NAV ──────────────────────────────────────────────────────────── */}
      <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-sm border-b border-stone-200/60" style={{ backgroundColor: ACCENT_BG + "ee" }}>
        <div className="max-w-6xl mx-auto px-5 py-3 flex items-center justify-between gap-4 flex-wrap">
          <Link href={info.live ? "#" : "/"} className="hover:opacity-60 transition-opacity"
            style={{ color: ACCENT, fontFamily: "var(--font-playfair)", fontStyle: "italic", fontSize: "1.1rem" }}>
            ← {info.coupleNames}
          </Link>
          {!info.live && <ThemeDropdown currentThemeId="hostovnicek" />}
        </div>
      </nav>

      {/* ── HERO ─────────────────────────────────────────────────────────── */}
      <div className="relative h-screen w-full overflow-hidden">
        <Image src={heroSrc ?? "/redlichovi/Redlichovi-02707.jpg"} alt="Hero" fill className="object-cover" priority sizes="100vw"
          style={{ objectPosition: heroSrc ? heroPosition ?? "50% 40%" : "50% 30%" }} />
        <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom,rgba(50,30,10,.55) 0%,rgba(50,30,10,.15) 45%,rgba(50,30,10,.70) 100%)" }} />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-white px-6">
          <p className="text-xs tracking-[0.6em] uppercase mb-4 animate-fadeIn" style={{ color: "#e8c99a", animationDelay: "0.2s" }}>
            {info.date}
          </p>
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-normal italic mb-5 drop-shadow-xl animate-fadeInUp"
            style={{ fontFamily: "var(--font-playfair)", animationDelay: "0.4s" }}>
            {info.coupleNames}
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
                  <PhotoCard key={photo.id} photo={photo} index={index} onOpen={setLightboxIndex} />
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
          &ldquo;{info.closingQuote}&rdquo;
        </p>
        <div className="flex items-center justify-center gap-3 mb-5">
          <div className="h-px w-12" style={{ backgroundColor: "#e8c99a50" }} />
          <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: "#e8c99a80" }} />
          <div className="h-px w-12" style={{ backgroundColor: "#e8c99a50" }} />
        </div>
        <p className="text-sm tracking-[0.35em] uppercase" style={{ color: "#e8c99a99" }}>
          {info.coupleNames} · {info.date}
        </p>
        <p className="text-xs tracking-[0.25em] uppercase mt-2" style={{ color: "#e8c99a55" }}>
          {info.photographerUrl ? (
            <a href={`https://${info.photographerUrl.replace(/^https?:\/\//, "")}`} target="_blank" rel="noopener noreferrer" className="hover:underline">{info.photographer}</a>
          ) : info.photographer}
        </p>
      </div>

      <GuestBook weddingId={info.weddingId} apiUrl={info.apiUrl} variant="light" sectionBg="#fdf8f2" accentColor="#7c5c3e" cardsPerRow={4} />

      {lightboxIndex !== null && (
        <Lightbox photos={all} currentIndex={lightboxIndex} onClose={() => setLightboxIndex(null)} onNavigate={setLightboxIndex} />
      )}
    </div>
  );
}
