"use client";
/**
 * Časová osa 2 — curved/wavy spine variant.
 * Same alternating left/right layout as the original timeline,
 * but the vertical connector between each photo uses a bezier S-curve
 * instead of a straight line. Rose/mauve palette.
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


const BG  = "#f4f1eb";
const PRI = "#1e3355";
const ACC = "#a05c74"; // dusty rose

function flatPhotos(chapters: FlexibleThemeProps["chapters"]): Photo[] {
  return chapters.flatMap((c) => c.photos);
}

/**
 * Bezier S-curve connector drawn between two consecutive spine dots.
 * `flip` alternates the curve direction (left-then-right vs right-then-left).
 */
function SpineConnector({ flip }: { flip: boolean }) {
  const H  = 64;
  const Hm = 48;
  const desktopPath = flip
    ? `M 20 0 C 4 ${H * 0.3} 36 ${H * 0.7} 20 ${H}`
    : `M 20 0 C 36 ${H * 0.3} 4 ${H * 0.7} 20 ${H}`;
  const mobilePath = flip
    ? `M 6 0 C 1 ${Hm * 0.3} 14 ${Hm * 0.7} 6 ${Hm}`
    : `M 6 0 C 14 ${Hm * 0.3} 1 ${Hm * 0.7} 6 ${Hm}`;

  return (
    <>
      {/* Desktop: centered column */}
      <div className="hidden md:flex" style={{ height: H }}>
        <div className="w-[44%]" />
        <div className="w-[12%] flex justify-center">
          <svg viewBox={`0 0 40 ${H}`} width={40} height={H} fill="none">
            <path d={desktopPath} stroke={ACC} strokeWidth="1.8" strokeOpacity="0.5" />
          </svg>
        </div>
        <div className="w-[44%]" />
      </div>
      {/* Mobile: left side */}
      <div className="md:hidden pl-[3px]" style={{ height: Hm }}>
        <svg viewBox={`0 0 16 ${Hm}`} width={16} height={Hm} fill="none">
          <path d={mobilePath} stroke={ACC} strokeWidth="1.5" strokeOpacity="0.5" />
        </svg>
      </div>
    </>
  );
}

export function TimelineTheme2({ chapters, wedding, apiUrl, heroSrc, heroPosition }: FlexibleThemeProps) {
  const info = themeInfo(wedding, apiUrl, "demo-casova-osa-2");
  const all = flatPhotos(chapters);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  let globalIndex = 0;

  return (
    <div className="min-h-screen" style={{ backgroundColor: BG, color: PRI, fontFamily: "var(--font-raleway)" }}>

      {/* NAV */}
      <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-sm border-b"
        style={{ backgroundColor: BG + "ee", borderColor: PRI + "20" }}>
        <div className="max-w-5xl mx-auto px-5 py-3 flex items-center justify-between gap-4">
          <Link href={info.live ? "#" : "/"} className="text-xs font-semibold tracking-widest uppercase hover:opacity-60 transition-opacity"
            style={{ color: PRI + "99" }}>
            ← {info.coupleNames}
          </Link>
          {!info.live && <ThemeDropdown currentThemeId="casova-osa-2" />}
        </div>
      </nav>

      {/* HERO */}
      <div className="relative h-screen w-full overflow-hidden">
        <Image src={heroSrc ?? "/redlichovi/Redlichovi-03193.jpg"} alt="Hero" fill
          className="object-cover brightness-[0.45]" priority sizes="100vw"
          style={{ objectPosition: heroSrc ? heroPosition ?? "50% 40%" : "50% 40%" }} />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-white px-6">
          <p className="text-xs tracking-[0.6em] uppercase mb-5 animate-fadeIn" style={{ color: "#e8aab5" }}>
            {info.date}
          </p>
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-light mb-4 animate-fadeInUp"
            style={{ fontFamily: "var(--font-cormorant)", fontStyle: "italic", animationDelay: "0.3s" }}>
            {info.coupleNames}
          </h1>
          <div className="w-16 h-px my-4 animate-fadeIn" style={{ backgroundColor: "#e8aab5", animationDelay: "0.6s" }} />
          <p className="text-xs tracking-[0.35em] uppercase text-white/60 animate-fadeIn" style={{ animationDelay: "0.7s" }}>
            Časová osa
          </p>
        </div>
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce-slow" style={{ color: "#e8aab560" }}>
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>

      {/* TIMELINE */}
      <div className="max-w-5xl mx-auto px-4 md:px-8 py-20">
        {chapters.map((chapter) => {
          const items = chapter.photos.map((photo) => ({ photo, index: globalIndex++ }));

          return (
            <div key={chapter.id} className="mb-24">

              {/* Chapter header — mobile */}
              <div className="md:hidden flex items-center gap-4 mb-10 pl-8">
                <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: ACC }} />
                <div>
                  <p className="text-[10px] tracking-[0.4em] uppercase mb-0.5" style={{ color: ACC }}>
                    {chapter.subtitle}
                  </p>
                  <h2 className="text-2xl font-semibold tracking-wide">{chapter.title}</h2>
                </div>
              </div>

              {/* Chapter header — desktop */}
              <div className="hidden md:flex items-center justify-center mb-14 relative">
                <div className="w-full h-px absolute" style={{ backgroundColor: PRI + "18" }} />
                <div className="relative z-10 px-8 py-3 border text-center"
                  style={{ backgroundColor: BG, borderColor: PRI + "20" }}>
                  <p className="text-[10px] tracking-[0.45em] uppercase mb-0.5" style={{ color: ACC }}>
                    {chapter.subtitle}
                  </p>
                  <h2 className="text-xl font-semibold tracking-widest uppercase">{chapter.title}</h2>
                </div>
              </div>

              {/* Photos — connectors between items instead of absolute line */}
              <div className="flex flex-col">
                {items.map(({ photo, index }, i) => {
                  const isLeft      = i % 2 === 0;
                  const showCaption = info.live || i % 5 === 4; // demo: každá pátá; album páru: všechny vyplněné popisky

                  return (
                    <div key={photo.id}>
                      {i > 0 && <SpineConnector flip={i % 2 === 0} />}

                      <div className="relative">
                        {/* Mobile */}
                        <div className="md:hidden flex gap-5 pl-8">
                          <div className="absolute left-[7px] top-4 w-3 h-3 rounded-full border-2 flex-shrink-0"
                            style={{ backgroundColor: PRI, borderColor: BG }} />
                          <div className="flex-1 flex flex-col gap-3">
                            <button
                              className="relative w-full aspect-[3/2] overflow-hidden group cursor-pointer"
                              onClick={() => setLightboxIndex(index)}
                              aria-label={photo.caption ?? "Open photo"}
                            >
                              <Image src={photo.src} alt={photo.caption ?? "Wedding photo"} fill
                                className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                                style={{ objectPosition: photo.objectPosition ?? "center" }}
                                sizes="90vw" />
                            </button>
                            {showCaption && photo.caption && (
                              <p className="text-xs leading-relaxed italic" style={{ color: PRI + "99" }}>
                                {photo.caption}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Desktop alternating */}
                        <div className="hidden md:flex items-center gap-0">
                          {isLeft ? (
                            <>
                              <div className="w-[44%] flex flex-col items-end gap-3">
                                <button
                                  className="relative w-full overflow-hidden group cursor-pointer"
                                  style={{ height: photo.portrait ? 340 : 240 }}
                                  onClick={() => setLightboxIndex(index)}
                                  aria-label={photo.caption ?? "Open photo"}
                                >
                                  <Image src={photo.src} alt={photo.caption ?? "Wedding photo"} fill
                                    className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                                    style={{ objectPosition: photo.objectPosition ?? "center" }}
                                    sizes="44vw" />
                                </button>
                                {showCaption && photo.caption && (
                                  <p className="text-xs italic text-right leading-relaxed max-w-[90%]"
                                    style={{ color: PRI + "88" }}>
                                    {photo.caption}
                                  </p>
                                )}
                              </div>
                              <div className="w-[12%] flex justify-center flex-shrink-0">
                                <div className="w-3 h-3 rounded-full border-2 shadow-sm"
                                  style={{ backgroundColor: ACC, borderColor: BG }} />
                              </div>
                              <div className="w-[44%] pl-4" />
                            </>
                          ) : (
                            <>
                              <div className="w-[44%] pr-4" />
                              <div className="w-[12%] flex justify-center flex-shrink-0">
                                <div className="w-3 h-3 rounded-full border-2 shadow-sm"
                                  style={{ backgroundColor: ACC, borderColor: BG }} />
                              </div>
                              <div className="w-[44%] flex flex-col gap-3">
                                <button
                                  className="relative w-full overflow-hidden group cursor-pointer"
                                  style={{ height: photo.portrait ? 340 : 240 }}
                                  onClick={() => setLightboxIndex(index)}
                                  aria-label={photo.caption ?? "Open photo"}
                                >
                                  <Image src={photo.src} alt={photo.caption ?? "Wedding photo"} fill
                                    className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                                    style={{ objectPosition: photo.objectPosition ?? "center" }}
                                    sizes="44vw" />
                                </button>
                                {showCaption && photo.caption && (
                                  <p className="text-xs italic leading-relaxed max-w-[90%]"
                                    style={{ color: PRI + "88" }}>
                                    {photo.caption}
                                  </p>
                                )}
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <GuestBook weddingId={info.weddingId} apiUrl={info.apiUrl} variant="light" sectionBg={BG} accentColor={ACC} cardsPerRow={4} />

      <div className="border-t mx-8" style={{ borderColor: PRI + "18" }} />
      <footer className="py-16 text-center">
        <div className="w-8 h-px mx-auto mb-6" style={{ backgroundColor: ACC }} />
        <p className="text-3xl italic mb-2" style={{ fontFamily: "var(--font-cormorant)", color: PRI + "bb" }}>
          &ldquo;{info.closingQuote}&rdquo;
        </p>
        <p className="text-[10px] tracking-[0.4em] uppercase mt-4" style={{ color: PRI + "60" }}>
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
