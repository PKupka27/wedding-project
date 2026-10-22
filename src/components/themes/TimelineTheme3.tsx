"use client";
/**
 * Časová osa 3 — section timeline.
 * One spine node per chapter (not per photo).
 * All photos in a chapter sit as a compact mosaic grid beside the chapter node.
 * Sage-green palette.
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


const BG  = "#f7f5f0";
const PRI = "#252520";
const ACC = "#7d9e8c"; // sage green

function flatPhotos(chapters: FlexibleThemeProps["chapters"]): Photo[] {
  return chapters.flatMap((c) => c.photos);
}

/** Compact 3-col (desktop) / 2-col (mobile) mosaic for one chapter's photos */
function PhotoMosaic({ photos, startIndex, onOpen }: {
  photos: Photo[];
  startIndex: number;
  onOpen: (i: number) => void;
}) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-1.5">
      {photos.map((photo, i) => (
        <button
          key={photo.id}
          className="relative overflow-hidden group cursor-pointer focus:outline-none rounded-sm"
          style={{ aspectRatio: photo.portrait ? "2/3" : "3/2" }}
          onClick={() => onOpen(startIndex + i)}
          aria-label={photo.caption ?? "Open photo"}
        >
          <Image
            src={photo.src}
            alt={photo.caption ?? "Wedding photo"}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-[1.05]"
            style={{ objectPosition: photo.objectPosition ?? "center" }}
            sizes="(max-width: 768px) 50vw, 33vw"
          />
          <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            style={{ backgroundColor: ACC + "30" }} />
        </button>
      ))}
    </div>
  );
}

/** Diamond-shaped node with chapter number */
function ChapterNode({ num }: { num: number }) {
  return (
    <div className="w-10 h-10 flex items-center justify-center border-2 rotate-45 flex-shrink-0"
      style={{ borderColor: ACC, backgroundColor: BG }}>
      <span className="text-[10px] font-black -rotate-45 tabular-nums" style={{ color: ACC }}>
        {String(num).padStart(2, "0")}
      </span>
    </div>
  );
}

export function TimelineTheme3({ chapters, wedding, apiUrl, heroSrc, heroPosition }: FlexibleThemeProps) {
  const info = themeInfo(wedding, apiUrl, "demo-casova-osa-3");
  const all = flatPhotos(chapters);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  let globalOffset = 0;

  return (
    <div className="min-h-screen" style={{ backgroundColor: BG, color: PRI, fontFamily: "var(--font-raleway)" }}>

      {/* NAV */}
      <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-sm border-b"
        style={{ backgroundColor: BG + "f0", borderColor: PRI + "15" }}>
        <div className="max-w-5xl mx-auto px-5 py-3 flex items-center justify-between gap-4">
          <Link href={info.live ? "#" : "/"} className="text-xs font-semibold tracking-widest uppercase hover:opacity-60 transition-opacity"
            style={{ color: PRI + "80" }}>
            ← {info.coupleNames}
          </Link>
          {!info.live && <ThemeDropdown currentThemeId="casova-osa-3" />}
        </div>
      </nav>

      {/* HERO */}
      <div className="relative h-screen w-full overflow-hidden">
        <Image src={heroSrc ?? "/redlichovi/Redlichovi-03193.jpg"} alt="Hero" fill
          className="object-cover brightness-[0.45]" priority sizes="100vw"
          style={{ objectPosition: heroSrc ? heroPosition ?? "50% 40%" : "50% 40%" }} />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-white px-6">
          <p className="text-xs tracking-[0.6em] uppercase mb-5 animate-fadeIn" style={{ color: "#a8d0bc" }}>
            {info.date}
          </p>
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-light mb-4 animate-fadeInUp"
            style={{ fontFamily: "var(--font-cormorant)", fontStyle: "italic", animationDelay: "0.3s" }}>
            {info.coupleNames}
          </h1>
          <div className="w-16 h-px my-4 animate-fadeIn" style={{ backgroundColor: "#a8d0bc", animationDelay: "0.6s" }} />
          <p className="text-xs tracking-[0.35em] uppercase text-white/60 animate-fadeIn" style={{ animationDelay: "0.7s" }}>
            Časová osa · Sekce
          </p>
        </div>
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce-slow" style={{ color: "#a8d0bc55" }}>
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>

      {/* SECTION TIMELINE */}
      <div className="max-w-5xl mx-auto px-4 md:px-8 py-20">
        <div className="relative">
          {/* Vertical spine — left column, desktop only */}
          <div className="absolute hidden md:block top-4 bottom-4"
            style={{ left: "calc(19% + 19px)", width: "2px", backgroundColor: ACC + "50" }} />

          <div className="flex flex-col">
            {chapters.map((chapter, chIdx) => {
              const startIdx = globalOffset;
              globalOffset += chapter.photos.length;

              return (
                <div key={chapter.id}>
                  {/* Desktop layout */}
                  <div className="hidden md:flex gap-10 py-10 items-start">
                    {/* Left: label + node */}
                    <div className="w-[19%] flex flex-col items-center gap-3 flex-shrink-0 pt-1">
                      <ChapterNode num={chIdx + 1} />
                      <div className="text-center">
                        {chapter.subtitle && (
                          <p className="text-[9px] tracking-[0.35em] uppercase mb-0.5" style={{ color: ACC }}>
                            {chapter.subtitle}
                          </p>
                        )}
                        <h2 className="text-sm font-semibold tracking-wide leading-tight">{chapter.title}</h2>
                        <p className="text-[10px] mt-1" style={{ color: PRI + "50" }}>
                          {chapter.photos.length} foto
                        </p>
                      </div>
                    </div>

                    {/* Horizontal connector */}
                    <div className="flex items-center pt-5 flex-shrink-0">
                      <svg viewBox="0 0 48 8" width={48} height={8} fill="none">
                        <line x1="0" y1="4" x2="36" y2="4" stroke={ACC} strokeWidth="1.5" strokeOpacity="0.5" />
                        <circle cx="40" cy="4" r="3" fill={ACC} fillOpacity="0.4" />
                      </svg>
                    </div>

                    {/* Right: photos */}
                    <div className="flex-1 min-w-0">
                      <PhotoMosaic photos={chapter.photos} startIndex={startIdx} onOpen={setLightboxIndex} />
                    </div>
                  </div>

                  {/* Mobile layout */}
                  <div className="md:hidden py-8 border-t" style={{ borderColor: ACC + "30" }}>
                    <div className="flex items-center gap-3 mb-5">
                      <ChapterNode num={chIdx + 1} />
                      <div>
                        {chapter.subtitle && (
                          <p className="text-[9px] tracking-[0.3em] uppercase" style={{ color: ACC }}>
                            {chapter.subtitle}
                          </p>
                        )}
                        <h2 className="text-lg font-semibold tracking-wide">{chapter.title}</h2>
                      </div>
                    </div>
                    <PhotoMosaic photos={chapter.photos} startIndex={startIdx} onOpen={setLightboxIndex} />
                  </div>

                  {/* Desktop: inter-chapter connector dot */}
                  {chIdx < chapters.length - 1 && (
                    <div className="hidden md:flex items-center" style={{ paddingLeft: "calc(19% + 14px)" }}>
                      <div className="w-2 h-2 rotate-45" style={{ backgroundColor: ACC + "60" }} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <GuestBook weddingId={info.weddingId} apiUrl={info.apiUrl} variant="light" sectionBg={BG} accentColor={ACC} cardsPerRow={4} />

      <div className="border-t mx-8" style={{ borderColor: PRI + "15" }} />
      <footer className="py-16 text-center">
        <p className="text-3xl italic mb-3" style={{ fontFamily: "var(--font-cormorant)", color: PRI + "99" }}>
          &ldquo;{info.closingQuote}&rdquo;
        </p>
        <div className="w-8 h-px mx-auto my-4" style={{ backgroundColor: ACC }} />
        <p className="text-[10px] tracking-[0.4em] uppercase" style={{ color: PRI + "55" }}>
          {info.coupleNames} · {info.date}
        </p>
        <p className="text-[10px] tracking-[0.3em] uppercase mt-1" style={{ color: PRI + "30" }}>
          {info.photographerUrl ? (
            <a href={`https://${info.photographerUrl.replace(/^https?:\/\//, "")}`} target="_blank" rel="noopener noreferrer" className="hover:underline">{info.photographer}</a>
          ) : info.photographer}
        </p>
      </footer>

      {lightboxIndex !== null && (
        <Lightbox photos={all} currentIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)} onNavigate={setLightboxIndex} />
      )}
    </div>
  );
}
