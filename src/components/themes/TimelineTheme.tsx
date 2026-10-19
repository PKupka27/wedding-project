"use client";
/**
 * Timeline theme — 30 photos connected by a vertical line.
 * Desktop: photos alternate left/right of a central spine.
 * Mobile: single column with line on the left.
 */

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { FlexibleThemeProps } from "@/themes/types";
import { themeInfo } from "@/themes/info";
import { Lightbox } from "@/components/Lightbox";
import { Photo } from "@/data/photos";
import { ThemeDropdown } from "@/components/ThemeDropdown";
import { GuestBook } from "@/components/GuestBook";


// Collect all photos across chapters into a flat list for the lightbox
function flatPhotos(chapters: FlexibleThemeProps["chapters"]): Photo[] {
  return chapters.flatMap((c) => c.photos);
}

export function TimelineTheme({ chapters, wedding, apiUrl, heroSrc, heroPosition }: FlexibleThemeProps) {
  const info = themeInfo(wedding, apiUrl, "demo-casova-osa");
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
          <Link href={info.live ? "#" : "/"} className="text-lg font-semibold tracking-widest uppercase text-[#1e3355]/70 hover:text-[#1e3355] transition-colors text-xs">
            ← {info.coupleNames}
          </Link>
          {!info.live && <ThemeDropdown currentThemeId="casova-osa" />}
        </div>
      </nav>

      {/* ── HERO ─────────────────────────────────────────────────────────── */}
      <div className="relative h-screen w-full overflow-hidden">
        <Image
          src={heroSrc ?? "/redlichovi/Redlichovi-03193.jpg"}
          alt="Hero"
          fill
          className="object-cover brightness-[0.45]"
          priority
          sizes="100vw"
          style={{ objectPosition: heroSrc ? heroPosition ?? "50% 40%" : "50% 40%" }}
        />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-white px-6">
          <p className="text-xs tracking-[0.6em] uppercase text-[#c9a84c] mb-5 animate-fadeIn">
            {info.date}
          </p>
          <h1
            className="text-5xl md:text-7xl lg:text-8xl font-light mb-4 animate-fadeInUp"
            style={{ fontFamily: "var(--font-cormorant)", fontStyle: "italic", animationDelay: "0.3s" }}
          >
            {info.coupleNames}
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
                    const isLeft      = i % 2 === 0;
                    const showCaption = info.live || i % 5 === 4; // demo: každá pátá; album páru: všechny vyplněné popisky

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
                            {showCaption && photo.caption && (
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
                                  style={{ height: photo.portrait ? 460 : 240 }}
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
                                {showCaption && photo.caption && (
                                  <p className="text-xs text-[#1e3355]/55 italic text-right leading-relaxed max-w-[90%]">
                                    {photo.caption}
                                  </p>
                                )}
                              </div>

                              {/* Dot on center line */}
                              <div className="w-[12%] flex justify-center flex-shrink-0">
                                <div className="w-3 h-3 rounded-full bg-[#c9a84c] border-2 border-[#f4f1eb] shadow-sm" />
                              </div>

                              {/* Spacer right */}
                              <div className="w-[44%] pl-4" />
                            </>
                          ) : (
                            <>
                              {/* Spacer left */}
                              <div className="w-[44%] pr-4" />

                              {/* Dot on center line */}
                              <div className="w-[12%] flex justify-center flex-shrink-0">
                                <div className="w-3 h-3 rounded-full bg-[#c9a84c] border-2 border-[#f4f1eb] shadow-sm" />
                              </div>

                              {/* Photo on right */}
                              <div className="w-[44%] flex flex-col gap-3">
                                <button
                                  className="relative w-full overflow-hidden group cursor-pointer"
                                  style={{ height: photo.portrait ? 460 : 240 }}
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
                                {showCaption && photo.caption && (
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

      <GuestBook weddingId={info.weddingId} apiUrl={info.apiUrl} variant="light" sectionBg="#f4f1eb" accentColor="#c9a84c" cardsPerRow={4} />

      {/* ── FOOTER ───────────────────────────────────────────────────────── */}
      <div className="border-t border-[#1e3355]/15 mx-8" />
      <footer className="py-16 text-center">
        <div className="w-8 h-px bg-[#c9a84c] mx-auto mb-6" />
        <p
          className="text-3xl italic text-[#1e3355]/70 mb-2"
          style={{ fontFamily: "var(--font-cormorant)" }}
        >
          &ldquo;{info.closingQuote}&rdquo;
        </p>
        <p className="text-[10px] tracking-[0.4em] uppercase text-[#1e3355]/40 mt-4">
          {info.coupleNames} · {info.date}
        </p>
        <p className="text-[10px] tracking-[0.3em] uppercase text-[#1e3355]/25 mt-1">
          {info.photographerUrl ? (
            <a href={`https://${info.photographerUrl.replace(/^https?:\/\//, "")}`} target="_blank" rel="noopener noreferrer" className="hover:underline">{info.photographer}</a>
          ) : info.photographer}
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
