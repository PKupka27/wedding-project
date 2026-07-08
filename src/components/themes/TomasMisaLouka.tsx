"use client";
/**
 * Tomáš & Míša — "Louka" theme (50 photos)
 * Forest green + terracotta. Uniform 3-column square grid.
 * Gift photo shown as featured GiftSection. No orphan rows.
 */

import { useState } from "react";
import Image from "next/image";
import { TmChapter, TmPhoto, weddingInfoTM } from "@/data/tomasMisaPhotos";
import type { WeddingContext } from "@/types/wedding";
import { GiftSection } from "@/components/GiftSection";
import { GuestBook } from "@/components/GuestBook";
import { Lightbox } from "@/components/Lightbox";

const C = {
  bg: "#f2f5ee",
  primary: "#2d4a32",
  accent: "#c4622d",
  muted: "#8fa890",
  sectionBg: "#eef2ea",
};

type Props = { chapters: TmChapter[]; apiUrl?: string; wedding?: WeddingContext };

function flatAll(chapters: TmChapter[]): TmPhoto[] {
  return chapters.flatMap((c) => c.photos);
}

/** Trim photos to a multiple of `cols` so no orphan row appears. */
function trimToGrid(photos: TmPhoto[], cols: number): TmPhoto[] {
  const rem = photos.length % cols;
  return rem === 0 ? photos : photos.slice(0, photos.length - rem);
}

/** Mobile: pair consecutive portrait photos, landscape photos go solo. */
function mobileRows(photos: TmPhoto[]): Array<TmPhoto | [TmPhoto, TmPhoto]> {
  const rows: Array<TmPhoto | [TmPhoto, TmPhoto]> = [];
  let i = 0;
  while (i < photos.length) {
    if (photos[i].portrait && i + 1 < photos.length && photos[i + 1].portrait) {
      rows.push([photos[i], photos[i + 1]]);
      i += 2;
    } else {
      rows.push(photos[i]);
      i++;
    }
  }
  return rows;
}

export function TomasMisaLouka({ chapters, apiUrl, wedding }: Props) {
  const all = flatAll(chapters);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const info = {
    coupleNames:    wedding?.coupleNames     ?? weddingInfoTM.coupleNames,
    date:           wedding?.date            ?? weddingInfoTM.date,
    photographer:    wedding?.photographerName ?? weddingInfoTM.photographer,
    photographerUrl: wedding?.photographerUrl,
    closingQuote:    wedding?.closingQuote     ?? weddingInfoTM.closingQuote,
    thanksforgifts:  wedding?.thanksforgifts   ?? weddingInfoTM.thanksforgifts,
  };
  const weddingId = wedding?.id ?? "tomasmisa-50";

  let globalCounter = 0;

  return (
    <div className="min-h-screen" style={{ backgroundColor: C.bg, fontFamily: "var(--font-raleway)", color: C.primary }}>

      {/* NAV */}
      <nav className="fixed top-0 left-0 right-0 z-50" style={{ backgroundColor: `${C.bg}ee`, backdropFilter: "blur(8px)", borderBottom: `1px solid ${C.primary}18` }}>
        <div className="max-w-6xl mx-auto px-5 py-3 flex items-center justify-between">
          <span className="text-xs font-bold tracking-[0.35em] uppercase" style={{ color: C.primary }}>
            {info.coupleNames}
          </span>
          <span className="text-[10px] tracking-[0.4em] uppercase" style={{ color: C.accent }}>
            {info.date}
          </span>
        </div>
      </nav>

      {/* HERO */}
      <div className="relative h-screen w-full overflow-hidden">
        <Image
          src="/redlichovi-tm/Redlichovi-04907.jpg"
          alt={`Svatba ${info.coupleNames}`}
          fill className="object-cover" priority sizes="100vw"
          style={{ objectPosition: "50% 30%", filter: "brightness(0.55) saturate(0.9)" }}
        />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-white px-6">
          <div className="w-12 h-px mb-8" style={{ backgroundColor: C.accent, opacity: 0.8 }} />
          <p className="text-[11px] tracking-[0.6em] uppercase mb-5" style={{ color: "#d4f0d4" }}>
            {info.date}
          </p>
          <h1 className="text-5xl md:text-7xl font-light mb-4"
            style={{ fontFamily: "var(--font-playfair)", fontStyle: "italic" }}>
            {info.coupleNames}
          </h1>
          <div className="w-12 h-px my-5" style={{ backgroundColor: C.accent }} />
          <p className="text-[10px] tracking-[0.4em] uppercase text-white/50">
            Album · {all.length} fotografií
          </p>
        </div>
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 opacity-50 animate-bounce-slow">
          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>

      {/* CHAPTERS */}
      <div className="py-16 px-4 md:px-8 max-w-7xl mx-auto">
        {chapters.map((chapter) => {
          // Separate gift photo from the rest
          const giftPhoto = chapter.photos.find((p) => p.isGift);
          const normalPhotos = chapter.photos.filter((p) => !p.isGift);

          // Build global index map BEFORE trimming (lightbox uses all[])
          const photoIndexMap = new Map<string, number>();
          chapter.photos.forEach((p) => { photoIndexMap.set(p.id, globalCounter++); });
          // Rewind for gift photo lookup (already incremented above)
          const giftGlobalIndex = giftPhoto ? (photoIndexMap.get(giftPhoto.id) ?? 0) : 0;

          // Trim normal photos to multiple of 3 — no orphan rows
          const COLS = 3;
          const gridPhotos = trimToGrid(normalPhotos, COLS);

          return (
            <section key={chapter.id} className="mb-20">
              {/* Chapter header */}
              <div className="flex items-center gap-4 mb-10">
                <div className="w-2 h-8 rounded-full" style={{ backgroundColor: C.accent }} />
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.4em] uppercase mb-0.5" style={{ color: C.muted }}>
                    {chapter.subtitle}
                  </p>
                  <h2 className="text-xl font-bold tracking-wide" style={{ color: C.primary }}>
                    {chapter.title}
                  </h2>
                </div>
                <div className="flex-1 h-px ml-2" style={{ backgroundColor: `${C.primary}18` }} />
              </div>

              {/* Mobile: landscape 1/row, portrait 2/row */}
              <div className="flex flex-col gap-2 md:hidden">
                {mobileRows(normalPhotos).map((row, rowIdx) => {
                  if (Array.isArray(row)) {
                    return (
                      <div key={rowIdx} className="flex gap-2" style={{ height: 280 }}>
                        {row.map((photo) => {
                          const gi = photoIndexMap.get(photo.id) ?? 0;
                          return (
                            <button key={photo.id} className="relative flex-1 overflow-hidden rounded-lg group focus:outline-none"
                              onClick={() => setLightboxIndex(gi)} aria-label="Otevřít fotografii">
                              <Image src={photo.src} alt="" fill
                                className="object-cover transition-transform duration-500 group-hover:scale-105"
                                style={{ objectPosition: photo.objectPosition ?? "center" }}
                                sizes="50vw" />
                            </button>
                          );
                        })}
                      </div>
                    );
                  }
                  const gi = photoIndexMap.get(row.id) ?? 0;
                  return (
                    <button key={rowIdx} className="relative w-full overflow-hidden rounded-lg group focus:outline-none"
                      style={{ height: row.portrait ? 280 : 200 }}
                      onClick={() => setLightboxIndex(gi)} aria-label="Otevřít fotografii">
                      <Image src={row.src} alt="" fill
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                        style={{ objectPosition: row.objectPosition ?? "center" }}
                        sizes="100vw" />
                    </button>
                  );
                })}
              </div>

              {/* Desktop: 3-col square grid */}
              <div className="hidden md:grid md:grid-cols-3 gap-4">
                {gridPhotos.map((photo) => {
                  const gi = photoIndexMap.get(photo.id) ?? 0;
                  return (
                    <button
                      key={photo.id}
                      className="relative w-full overflow-hidden rounded-lg focus:outline-none group"
                      style={{ aspectRatio: "1 / 1" }}
                      onClick={() => setLightboxIndex(gi)}
                      aria-label="Otevřít fotografii"
                    >
                      <Image
                        src={photo.src} alt="Svatební fotografie" fill
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                        style={{ objectPosition: photo.objectPosition ?? "center" }}
                        sizes="(max-width:768px) 50vw, 33vw"
                      />
                    </button>
                  );
                })}
              </div>

              {/* Gift section — full width, below grid */}
              {giftPhoto && (
                <GiftSection
                  photo={giftPhoto}
                  onOpenLightbox={() => setLightboxIndex(giftGlobalIndex)}
                  weddingId={weddingId}
                  weddingSlug={wedding?.slug}
                  thanksforgifts={info.thanksforgifts}
                  apiUrl={apiUrl}
                  accentColor={C.accent}
                  primaryColor={C.primary}
                  bgColor={C.sectionBg}
                />
              )}
            </section>
          );
        })}
      </div>

      {/* CLOSING */}
      <div className="py-16 text-center border-t" style={{ borderColor: `${C.primary}15` }}>
        <p className="text-[10px] tracking-[0.45em] uppercase mb-4" style={{ color: C.muted }}>
          {info.coupleNames} · {info.date}
        </p>
        <p className="text-2xl font-light italic" style={{ fontFamily: "var(--font-playfair)", color: C.primary }}>
          &ldquo;{info.closingQuote}&rdquo;
        </p>
        <p className="text-[10px] tracking-[0.3em] uppercase mt-4" style={{ color: C.muted, opacity: 0.5 }}>
          {info.photographerUrl ? (
            <a href={`https://${info.photographerUrl.replace(/^https?:\/\//, "")}`} target="_blank" rel="noopener noreferrer" style={{ color: "inherit", textDecoration: "none" }}>
              {info.photographer}
            </a>
          ) : info.photographer}
        </p>
      </div>

      {/* GUESTBOOK — 4 cards wide */}
      <GuestBook weddingId={weddingId} apiUrl={apiUrl} variant="light" cardsPerRow={4} />

      {/* FOOTER */}
      <footer className="py-8 text-center" style={{ borderTop: `1px solid ${C.primary}12` }}>
        <p className="text-xs tracking-widest uppercase" style={{ color: C.muted, opacity: 0.5 }}>
          Dnes · Zítra · Navždy
        </p>
      </footer>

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
