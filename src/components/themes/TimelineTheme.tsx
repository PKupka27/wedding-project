"use client";
/**
 * Timeline theme — 30 photos connected by a vertical line.
 * Desktop: photos alternate left/right of a central spine.
 * Mobile: single column with line on the left.
 */

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { weddingInfo, AlbumChapter } from "@/data/albumPhotos";
import { Lightbox } from "@/components/Lightbox";
import { Photo } from "@/data/photos";
import { ThemeDropdown } from "@/components/ThemeDropdown";

type Props = { chapters: AlbumChapter[] };

// Collect all photos across chapters into a flat list for the lightbox
function flatPhotos(chapters: AlbumChapter[]): Photo[] {
  return chapters.flatMap((c) => c.photos);
}

export function TimelineTheme({ chapters }: Props) {
  const all = flatPhotos(chapters);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  let globalIndex = 0; // tracks position in flat photo array

  return (
    <div
      className="min-h-screen bg-[#f4f1eb] text-[#1e3355]"
      style={{ fontFamily: "var(--font-raleway)" }}
    >

      {/* ── NAV ──────────────────────────────────────────────────────────── */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#f4f1eb]/90 backdrop-blur-sm border-b border-[#1e3355]/15">
        <div className="max-w-5xl mx-auto px-5 py-3 flex items-center justify-between gap-4">
          <Link href="/" className="text-lg font-semibold tracking-widest uppercase text-[#1e3355]/70 hover:text-[#1e3355] transition-colors text-xs">
            ← {weddingInfo.coupleNames}
          </Link>
          <ThemeDropdown currentThemeId="casova-osa" />
        </div>
      </nav>

      {/* ── HERO ─────────────────────────────────────────────────────────── */}
      <div className="relative h-screen w-full overflow-hidden">
        <Image
          src="/redlichovi/Redlichovi-03193.jpg"
          alt="Hero"
          fill
          className="object-cover brightness-[0.45]"
          priority
          sizes="100vw"
          style={{ objectPosition: "50% 40%" }}
        />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-white px-6">
          <p className="text-xs tracking-[0.6em] uppercase text-[#c9a84c] mb-5 animate-fadeIn">
            {weddingInfo.date}
          </p>
          <h1
            className="text-5xl md:text-7xl lg:text-8xl font-light mb-4 animate-fadeInUp"
            style={{ fontFamily: "var(--font-cormorant)", fontStyle: "italic", animationDelay: "0.3s" }}
          >
            {weddingInfo.coupleNames}
          </h1>
          <div className="w-16 h-px bg-[#c9a84c] my-4 animate-fadeIn" style={{ animationDelay: "0.6s" }} />
          <p className="text-xs tracking-[0.35em] uppercase text-white/60 animate-fadeIn" style={{ animationDelay: "0.7s" }}>
            Časová osa
          </p>
        </div>
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-[#c9a84c]/60 animate-bounce-slow">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>

      {/* ── TIMELINE ─────────────────────────────────────────────────────── */}
      <div className="max-w-5xl mx-auto px-4 md:px-8 py-20">
        {chapters.map((chapter) => {
          const chapterStartIndex = globalIndex;
          const items = chapter.photos.map((photo) => ({
            photo,
            index: globalIndex++,
          }));

          return (
            <div key={chapter.id} className="mb-24">

              {/* ── Chapter header node ─────────────────────────────────── */}
              {/* Mobile */}
              <div className="md:hidden flex items-center gap-4 mb-10 pl-8">
                <div className="relative flex-shrink-0">
                  <div className="w-3 h-3 rounded-full bg-[#c9a84c]" />
                </div>
                <div>
                  <p className="text-[10px] tracking-[0.4em] uppercase text-[#c9a84c] mb-0.5">{chapter.subtitle}</p>
                  <h2 className="text-2xl font-semibold tracking-wide">{chapter.title}</h2>
                </div>
              </div>

              {/* Desktop chapter header — sits on the center line */}
              <div className="hidden md:flex items-center justify-center mb-14 relative">
                <div className="w-full h-px bg-[#1e3355]/15 absolute" />
                <div className="relative z-10 bg-[#f4f1eb] px-8 py-3 border border-[#1e3355]/20 text-center">
                  <p className="text-[10px] tracking-[0.45em] uppercase text-[#c9a84c] mb-0.5">{chapter.subtitle}</p>
                  <h2 className="text-xl font-semibold tracking-widest uppercase">{chapter.title}</h2>
                </div>
              </div>

              {/* ── Photos ──────────────────────────────────────────────── */}
              <div className="relative">

                {/* Mobile: left vertical line */}
                <div className="absolute left-3 top-0 bottom-0 w-px bg-[#1e3355]/20 md:hidden" />

                {/* Desktop: center vertical line */}
                <div className="absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-px bg-[#1e3355]/20 hidden md:block" />

                <div className="flex flex-col gap-12 md:gap-16">
                  {items.map(({ photo, index }, i) => {
                    const isLeft = i % 2 === 0;

                    return (
                      <div key={photo.id} className="relative">

                        {/* Mobile layout */}
                        <div className="md:hidden flex gap-5 pl-8">
                          {/* Dot on mobile line */}
                          <div className="absolute left-[7px] top-4 w-3 h-3 rounded-full bg-[#1e3355] border-2 border-[#f4f1eb] flex-shrink-0" />

                          <div className="flex-1 flex flex-col gap-3">
                            <button
                              className="relative w-full aspect-[3/2] overflow-hidden group cursor-pointer"
                              onClick={() => setLightboxIndex(index)}
                              aria-label={photo.caption ?? "Open photo"}
                            >
                              <Image
                                src={photo.src}
                                alt={photo.caption ?? "Wedding photo"}
                                fill
                                className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                                style={{ objectPosition: photo.objectPosition ?? "center" }}
                                sizes="90vw"
                              />
                            </button>
                            {photo.caption && (
                              <p className="text-xs text-[#1e3355]/60 leading-relaxed italic">{photo.caption}</p>
                            )}
                          </div>
                        </div>

                        {/* Desktop alternating layout */}
                        <div className="hidden md:flex items-center gap-0">
                          {isLeft ? (
                            <>
                              {/* Photo on left */}
                              <div className="w-[44%] flex flex-col items-end gap-3">
                                <button
                                  className="relative w-full overflow-hidden group cursor-pointer"
                                  style={{ height: photo.portrait ? 340 : 240 }}
                                  onClick={() => setLightboxIndex(index)}
                                  aria-label={photo.caption ?? "Open photo"}
                                >
                                  <Image
                                    src={photo.src}
                                    alt={photo.caption ?? "Wedding photo"}
                                    fill
                                    className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                                    style={{ objectPosition: photo.objectPosition ?? "center" }}
                                    sizes="44vw"
                                  />
                                </button>
                                {photo.caption && (
                                  <p className="text-xs text-[#1e3355]/55 italic text-right leading-relaxed max-w-[90%]">
                                    {photo.caption}
                                  </p>
                                )}
                              </div>

                              {/* Dot on center line */}
                              <div className="w-[12%] flex justify-center flex-shrink-0">
                                <div className="w-3 h-3 rounded-full bg-[#c9a84c] border-2 border-[#f4f1eb] shadow-sm" />
                              </div>

                              {/* Number hint on right */}
                              <div className="w-[44%] flex items-center pl-4">
                                <span className="text-6xl font-bold text-[#1e3355]/8 tabular-nums select-none leading-none">
                                  {String(i + 1 + (chapterStartIndex > 0 ? 0 : 0)).padStart(2, "0")}
                                </span>
                              </div>
                            </>
                          ) : (
                            <>
                              {/* Number hint on left */}
                              <div className="w-[44%] flex items-center justify-end pr-4">
                                <span className="text-6xl font-bold text-[#1e3355]/8 tabular-nums select-none leading-none">
                                  {String(i + 1).padStart(2, "0")}
                                </span>
                              </div>

                              {/* Dot on center line */}
                              <div className="w-[12%] flex justify-center flex-shrink-0">
                                <div className="w-3 h-3 rounded-full bg-[#c9a84c] border-2 border-[#f4f1eb] shadow-sm" />
                              </div>

                              {/* Photo on right */}
                              <div className="w-[44%] flex flex-col gap-3">
                                <button
                                  className="relative w-full overflow-hidden group cursor-pointer"
                                  style={{ height: photo.portrait ? 340 : 240 }}
                                  onClick={() => setLightboxIndex(index)}
                                  aria-label={photo.caption ?? "Open photo"}
                                >
                                  <Image
                                    src={photo.src}
                                    alt={photo.caption ?? "Wedding photo"}
                                    fill
                                    className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                                    style={{ objectPosition: photo.objectPosition ?? "center" }}
                                    sizes="44vw"
                                  />
                                </button>
                                {photo.caption && (
                                  <p className="text-xs text-[#1e3355]/55 italic leading-relaxed max-w-[90%]">
                                    {photo.caption}
                                  </p>
                                )}
                              </div>
                            </>
                          )}
                        </div>

                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ── FOOTER ───────────────────────────────────────────────────────── */}
      <div className="border-t border-[#1e3355]/15 mx-8" />
      <footer className="py-16 text-center">
        <div className="w-8 h-px bg-[#c9a84c] mx-auto mb-6" />
        <p
          className="text-3xl italic text-[#1e3355]/70 mb-2"
          style={{ fontFamily: "var(--font-cormorant)" }}
        >
          &ldquo;{weddingInfo.closingQuote}&rdquo;
        </p>
        <p className="text-[10px] tracking-[0.4em] uppercase text-[#1e3355]/40 mt-4">
          {weddingInfo.coupleNames} · {weddingInfo.date}
        </p>
        <p className="text-[10px] tracking-[0.3em] uppercase text-[#1e3355]/25 mt-1">
          {weddingInfo.photographer}
        </p>
      </footer>

      {/* ── Lightbox ─────────────────────────────────────────────────────── */}
      {lightboxIndex !== null && (
        <Lightbox
          photos={all}
          currentIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onNavigate={setLightboxIndex}
        />
      )}
    </div>
  );
}
