"use client";
/**
 * Tomáš & Míša — "Světlo" theme (176 photos)
 * White + charcoal + blush. Alternating featured rows, no lone photos.
 * Gift photo as a dedicated GiftSection block.
 */

import { useState } from "react";
import Image from "next/image";
import { TmChapter, TmPhoto, weddingInfoTM } from "@/data/tomasMisaPhotos";
import type { WeddingContext } from "@/types/wedding";
import { GiftSection } from "@/components/GiftSection";
import { GuestBook } from "@/components/GuestBook";
import { Lightbox } from "@/components/Lightbox";

const C = {
  bg: "#fefcf9",
  primary: "#1e1e1e",
  accent: "#d4756a",
  muted: "#9a9a9a",
  divider: "#ebebeb",
  sectionBg: "#fdf0ed",
};

type Props = { chapters: TmChapter[]; apiUrl?: string; wedding?: WeddingContext };

function flatAll(chapters: TmChapter[]): TmPhoto[] {
  return chapters.flatMap((c) => c.photos);
}

/** Justified row packing — same as Zlato but with larger target. */
function packRows(photos: TmPhoto[], target = 3.5): TmPhoto[][] {
  if (!photos.length) return [];
  const ratio = (p: TmPhoto) => p.portrait ? (2 / 3) : (3 / 2);
  const rows: TmPhoto[][] = [];
  let row: TmPhoto[] = [];
  let sum = 0;
  for (const photo of photos) {
    const r = ratio(photo);
    if (row.length > 0 && sum + r > target + 0.1) {
      rows.push(row);
      row = [photo];
      sum = r;
    } else {
      row.push(photo);
      sum += r;
    }
  }
  if (row.length) rows.push(row);
  return rows;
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

export function TomasMisaSvetlo({ chapters, apiUrl, wedding }: Props) {
  const all = flatAll(chapters);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const info = {
    coupleNames:      wedding?.coupleNames      ?? weddingInfoTM.coupleNames,
    date:             wedding?.date             ?? weddingInfoTM.date,
    photographer:     wedding?.photographerName ?? weddingInfoTM.photographer,
    photographerUrl:  wedding?.photographerUrl,
    closingQuote:     wedding?.closingQuote     ?? weddingInfoTM.closingQuote,
    thanksforgifts:   wedding?.thanksforgifts   ?? weddingInfoTM.thanksforgifts,
  };
  const weddingId = wedding?.id ?? "tomasmisa-176";

  let globalCounter = 0;

  return (
    <div className="min-h-screen" style={{ backgroundColor: C.bg, fontFamily: "var(--font-raleway)", color: C.primary }}>

      {/* NAV */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-sm" style={{ borderBottom: `1px solid ${C.divider}` }}>
        <div className="max-w-6xl mx-auto px-5 py-3 flex items-center justify-between">
          <span className="text-[11px] font-semibold tracking-[0.45em] uppercase" style={{ color: C.primary }}>
            {info.coupleNames}
          </span>
          <span className="text-[10px] tracking-[0.35em] uppercase" style={{ color: C.accent }}>
            {info.date}
          </span>
        </div>
      </nav>

      {/* HERO — split text left / photo right */}
      <div className="relative h-screen w-full flex">
        <div className="relative z-10 flex flex-col justify-center px-10 md:px-20 w-full md:w-2/5"
          style={{ backgroundColor: C.bg }}>
          <p className="text-[10px] tracking-[0.6em] uppercase mb-6" style={{ color: C.accent }}>
            {info.date}
          </p>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extralight leading-tight mb-6"
            style={{ fontFamily: "var(--font-playfair)", fontStyle: "italic", color: C.primary }}>
            {info.coupleNames}
          </h1>
          <div className="w-10 h-px mb-6" style={{ backgroundColor: C.accent }} />
        </div>
        <div className="hidden md:block relative flex-1 overflow-hidden">
          <Image src="/redlichovi-tm/Redlichovi-02832.jpg" alt="" fill className="object-cover" priority sizes="60vw"
            style={{ objectPosition: "50% 20%" }} />
          <div className="absolute inset-0" style={{ background: "linear-gradient(to right, #fefcf9 0%, transparent 15%)" }} />
        </div>
        {/* Mobile */}
        <div className="absolute inset-0 md:hidden -z-0">
          <Image src="/redlichovi-tm/Redlichovi-02832.jpg" alt="" fill className="object-cover"
            style={{ filter: "brightness(0.35)" }} />
        </div>
        <div className="absolute inset-0 flex flex-col justify-center items-center text-center px-8 md:hidden">
          <p className="text-[10px] tracking-[0.6em] uppercase mb-5" style={{ color: C.accent }}>{info.date}</p>
          <h1 className="text-5xl font-light text-white italic mb-4" style={{ fontFamily: "var(--font-playfair)" }}>
            {info.coupleNames}
          </h1>
          <div className="w-8 h-px mx-auto mt-2" style={{ backgroundColor: C.accent }} />
        </div>
      </div>

      {/* CHAPTERS */}
      <div className="max-w-6xl mx-auto px-4 md:px-8 py-20">
        {chapters.map((chapter) => {
          const giftPhoto = chapter.photos.find((p) => p.isGift);
          const normalPhotos = chapter.photos.filter((p) => !p.isGift);

          const photoIndexMap = new Map<string, number>();
          chapter.photos.forEach((p) => { photoIndexMap.set(p.id, globalCounter++); });
          const giftGlobalIndex = giftPhoto ? (photoIndexMap.get(giftPhoto.id) ?? 0) : 0;

          return (
            <section key={chapter.id} className="mb-24">
              {/* Chapter header */}
              <div className="mb-12 pb-5" style={{ borderBottom: `1px solid ${C.divider}` }}>
                <p className="text-[10px] tracking-[0.45em] uppercase mb-2" style={{ color: C.accent }}>
                  {chapter.subtitle}
                </p>
                <h2 className="text-3xl md:text-4xl font-extralight" style={{ fontFamily: "var(--font-playfair)", color: C.primary }}>
                  {chapter.title}
                </h2>
              </div>

              {/* Gallery — mobile: landscape 1/row, portrait 2/row; desktop: justified rows */}
              <>
                {/* Mobile */}
                <div className="flex flex-col gap-1.5 md:hidden">
                  {mobileRows(normalPhotos).map((row, rowIdx) => {
                    if (Array.isArray(row)) {
                      return (
                        <div key={rowIdx} className="flex gap-1.5" style={{ height: 320 }}>
                          {row.map((photo) => {
                            const gi = photoIndexMap.get(photo.id) ?? 0;
                            return (
                              <button key={photo.id} className="relative flex-1 overflow-hidden group focus:outline-none"
                                onClick={() => setLightboxIndex(gi)} aria-label="Otevřít fotografii">
                                <Image src={photo.src} alt="" fill
                                  className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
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
                      <button key={rowIdx} className="relative w-full overflow-hidden group focus:outline-none"
                        style={{ height: row.portrait ? 320 : 220 }}
                        onClick={() => setLightboxIndex(gi)} aria-label="Otevřít fotografii">
                        <Image src={row.src} alt="" fill
                          className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                          style={{ objectPosition: row.objectPosition ?? "center" }}
                          sizes="100vw" />
                      </button>
                    );
                  })}
                </div>
                {/* Desktop */}
                <div className="hidden md:flex flex-col gap-2">
                  {packRows(normalPhotos).map((rowPhotos, rowIdx) => {
                    const solo = rowPhotos.length === 1;
                    const ROW_H = solo ? (rowPhotos[0].portrait ? 540 : 460) : 320;
                    return (
                      <div key={rowIdx} className="flex gap-2" style={{ height: ROW_H }}>
                        {rowPhotos.map((photo) => {
                          const gi = photoIndexMap.get(photo.id) ?? 0;
                          const flex = photo.portrait ? (2 / 3) : (3 / 2);
                          return (
                            <button
                              key={photo.id}
                              className="relative overflow-hidden group focus:outline-none"
                              style={{ flex, minWidth: 0 }}
                              onClick={() => setLightboxIndex(gi)}
                              aria-label="Otevřít fotografii"
                            >
                              <Image src={photo.src} alt="" fill
                                className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                                style={{ objectPosition: photo.objectPosition ?? "center" }}
                                sizes="30vw"
                              />
                            </button>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              </>

              {/* Gift section */}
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
      <div className="py-20 text-center" style={{ borderTop: `1px solid ${C.divider}` }}>
        <div className="w-8 h-px mx-auto mb-8" style={{ backgroundColor: C.accent }} />
        <p className="text-3xl font-light italic mb-3" style={{ fontFamily: "var(--font-playfair)", color: C.primary }}>
          &ldquo;{info.closingQuote}&rdquo;
        </p>
        <p className="text-[10px] tracking-[0.4em] uppercase mt-6" style={{ color: C.muted }}>
          {info.coupleNames} · {info.date}
        </p>
        <p className="text-[9px] tracking-[0.3em] uppercase mt-1" style={{ color: C.muted, opacity: 0.5 }}>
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
      <footer className="py-8 text-center" style={{ borderTop: `1px solid ${C.divider}` }}>
        <p className="text-xs tracking-widest uppercase" style={{ color: C.muted, opacity: 0.4 }}>
          Dnes · Zítra · Navždy
        </p>
      </footer>

      {lightboxIndex !== null && (
        <Lightbox photos={all} currentIndex={lightboxIndex} onClose={() => setLightboxIndex(null)} onNavigate={setLightboxIndex} />
      )}
    </div>
  );
}
