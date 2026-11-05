"use client";
/**
 * Redlichovi — Timeline theme (100 photos showcase)
 * Dark navy + gold palette, photos alternate left/right on a vertical spine.
 */

import { useState } from "react";
import Image from "next/image";
import { AlbumChapter } from "@/data/albumPhotos";
import { weddingInfoPB } from "@/data/redlichoviPhotos";
import type { ThemeProps } from "@/themes/types";
import { themeInfo } from "@/themes/info";
import { Photo } from "@/data/photos";
import { Lightbox } from "@/components/Lightbox";
import { GuestBook } from "@/components/GuestBook";
import { Podekovani } from "@/components/Podekovani";
import { GiftThanks } from "@/components/GiftThanks";

type Props = Omit<ThemeProps, "chapters"> & { chapters: AlbumChapter[] };

function flatPhotos(chapters: AlbumChapter[]): Photo[] {
  return chapters.flatMap((c) => c.photos);
}

export function RedlichoviTimeline({ chapters, wedding, apiUrl, heroSrc, heroPosition }: Props) {
  const info = themeInfo(wedding, apiUrl, "redlichovi-100", weddingInfoPB);
  const all = flatPhotos(chapters);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  let globalIndex = 0;

  return (
    <div className="min-h-screen bg-[#f4f1eb] text-[#1e3355]" style={{ fontFamily: "var(--font-raleway)" }}>

      {/* NAV */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#f4f1eb]/90 backdrop-blur-sm border-b border-[#1e3355]/15">
        <div className="max-w-5xl mx-auto px-5 py-3 flex items-center justify-between gap-4">
          <span className="text-xs font-semibold tracking-widest uppercase text-[#1e3355]/70">
            {info.coupleNames}
          </span>
          <span className="text-[10px] tracking-[0.4em] text-[#c9a84c] uppercase hidden sm:block">
            {info.date}
          </span>
        </div>
      </nav>

      {/* HERO */}
      <div className="relative h-screen w-full overflow-hidden">
        <Image
          src={heroSrc ?? "/redlichovi/Redlichovi-01689.jpg"}
          alt={`Svatba ${info.coupleNames}`}
          fill
          className="object-cover brightness-[0.42]"
          priority
          sizes="100vw"
          style={{ objectPosition: heroSrc ? heroPosition ?? "50% 40%" : "50% 40%" }}
        />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-white px-6">
          <p
            className="text-xs tracking-[0.6em] uppercase text-[#c9a84c] mb-5 animate-fadeIn"
            style={{ animationDelay: "0.1s" }}
          >
            {info.date}
          </p>
          <h1
            className="text-5xl md:text-7xl lg:text-8xl font-light mb-4 animate-fadeInUp"
            style={{ fontFamily: "var(--font-playfair)", fontStyle: "italic", animationDelay: "0.3s" }}
          >
            {info.coupleNames}
          </h1>
          <div className="w-16 h-px bg-[#c9a84c] my-4 animate-fadeIn" style={{ animationDelay: "0.6s" }} />
          <p
            className="text-xs tracking-[0.35em] uppercase text-white/60 animate-fadeIn"
            style={{ animationDelay: "0.7s" }}
          >
            Časová osa · {all.length} fotografií
          </p>
        </div>
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-[#c9a84c]/60 animate-bounce-slow">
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

              {/* Chapter header */}
              <div className="hidden md:flex items-center justify-center mb-14 relative">
                <div className="w-full h-px bg-[#1e3355]/15 absolute" />
                <div className="relative z-10 bg-[#f4f1eb] px-8 py-3 border border-[#1e3355]/20 text-center">
                  <p className="text-[10px] tracking-[0.45em] uppercase text-[#c9a84c] mb-0.5">{chapter.subtitle}</p>
                  <h2 className="text-xl font-semibold tracking-widest uppercase">{chapter.title}</h2>
                </div>
              </div>
              {/* Mobile chapter header */}
              <div className="md:hidden flex items-center gap-4 mb-10 pl-8">
                <div>
                  <p className="text-[10px] tracking-[0.4em] uppercase text-[#c9a84c] mb-0.5">{chapter.subtitle}</p>
                  <h2 className="text-2xl font-semibold tracking-wide">{chapter.title}</h2>
                </div>
              </div>

              {/* Photos */}
              <div className="relative">
                <div className="absolute left-3 top-0 bottom-0 w-px bg-[#1e3355]/20 md:hidden" />
                <div className="absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-px bg-[#1e3355]/20 hidden md:block" />

                <div className="flex flex-col gap-12 md:gap-16">
                  {items.map(({ photo, index }, i) => {
                    const isLeft = i % 2 === 0;
                    const photoHeight = photo.portrait ? 360 : 250;

                    return (
                      <div key={photo.id} className="relative">
                        {/* Mobile */}
                        <div className="md:hidden flex gap-5 pl-8">
                          <div className="absolute left-[7px] top-4 w-3 h-3 rounded-full bg-[#1e3355] border-2 border-[#f4f1eb]" />
                          <button
                            className="relative flex-1 aspect-[3/2] overflow-hidden group cursor-pointer"
                            onClick={() => setLightboxIndex(index)}
                            aria-label={photo.caption ?? "Otevřít fotografii"}
                          >
                            <Image src={photo.src} alt={photo.caption ?? "Svatební fotografie"} fill
                              className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                              style={{ objectPosition: photo.objectPosition ?? "center" }} sizes="90vw" />
                          </button>
                        </div>

                        {/* Desktop alternating */}
                        <div className="hidden md:flex items-center gap-0">
                          {isLeft ? (
                            <>
                              <div className="w-[44%] flex flex-col items-end gap-3">
                                <button
                                  className="relative w-full overflow-hidden group cursor-pointer"
                                  style={{ height: photoHeight }}
                                  onClick={() => setLightboxIndex(index)}
                                  aria-label={photo.caption ?? "Otevřít fotografii"}
                                >
                                  <Image src={photo.src} alt={photo.caption ?? "Svatební fotografie"} fill
                                    className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                                    style={{ objectPosition: photo.objectPosition ?? "center" }} sizes="44vw" />
                                </button>
                                {photo.caption && (
                                  <p className="text-xs text-[#1e3355]/55 italic text-right leading-relaxed max-w-[90%]">{photo.caption}</p>
                                )}
                              </div>
                              <div className="w-[12%] flex justify-center">
                                <div className="w-3 h-3 rounded-full bg-[#c9a84c] border-2 border-[#f4f1eb] shadow-sm" />
                              </div>
                              <div className="w-[44%] flex items-center pl-4">
                                <span className="text-6xl font-bold text-[#1e3355]/8 tabular-nums select-none leading-none">
                                  {String(i + 1).padStart(2, "0")}
                                </span>
                              </div>
                            </>
                          ) : (
                            <>
                              <div className="w-[44%] flex items-center justify-end pr-4">
                                <span className="text-6xl font-bold text-[#1e3355]/8 tabular-nums select-none leading-none">
                                  {String(i + 1).padStart(2, "0")}
                                </span>
                              </div>
                              <div className="w-[12%] flex justify-center">
                                <div className="w-3 h-3 rounded-full bg-[#c9a84c] border-2 border-[#f4f1eb] shadow-sm" />
                              </div>
                              <div className="w-[44%] flex flex-col gap-3">
                                <button
                                  className="relative w-full overflow-hidden group cursor-pointer"
                                  style={{ height: photoHeight }}
                                  onClick={() => setLightboxIndex(index)}
                                  aria-label={photo.caption ?? "Otevřít fotografii"}
                                >
                                  <Image src={photo.src} alt={photo.caption ?? "Svatební fotografie"} fill
                                    className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                                    style={{ objectPosition: photo.objectPosition ?? "center" }} sizes="44vw" />
                                </button>
                                {photo.caption && (
                                  <p className="text-xs text-[#1e3355]/55 italic leading-relaxed max-w-[90%]">{photo.caption}</p>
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

      {/* CLOSING */}
      <div className="border-t border-[#1e3355]/15 mx-8" />
      <div className="py-16 text-center">
        <div className="w-8 h-px bg-[#c9a84c] mx-auto mb-6" />
        <p className="text-3xl italic text-[#1e3355]/70 mb-2" style={{ fontFamily: "var(--font-playfair)" }}>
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
      </div>

      {/* PODĚKOVÁNÍ */}
      {info.live ? (
        // album páru: poděkování ověřuje PIN přes BE (Podekovani má jen klientský demo PIN)
        <div className="max-w-3xl mx-auto px-6 py-16">
          <GiftThanks weddingId={info.weddingId} weddingSlug={info.weddingSlug} apiUrl={info.apiUrl} defaultText={info.thanksforgifts} accentColor="#1e3355" textColor="#1e3355" />
        </div>
      ) : (
        <Podekovani weddingId="redlichovi-100" variant="navy" apiUrl={apiUrl} />
      )}

      {/* GUESTBOOK */}
      <GuestBook weddingId={info.weddingId} apiUrl={info.apiUrl} variant="light" />

      {/* FOOTER — značka platformy vždy viditelná (akvizice) */}
      <footer className="py-8 text-center border-t border-[#1e3355]/10">
        <p className="text-xs text-[#1e3355]/30 tracking-widest uppercase">
          <a href="https://dneszitranavzdy.cz" target="_blank" rel="noopener noreferrer" className="hover:underline">
            Dnes · Zítra · Navždy
          </a>
        </p>
      </footer>

      {lightboxIndex !== null && (
        <Lightbox photos={all} currentIndex={lightboxIndex} onClose={() => setLightboxIndex(null)} onNavigate={setLightboxIndex} />
      )}
    </div>
  );
}
