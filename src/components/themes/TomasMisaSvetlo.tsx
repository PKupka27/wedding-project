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
import { ThemeDropdown } from "@/components/ThemeDropdown";
import { Lightbox } from "@/components/Lightbox";
import { usePhotoLikes } from "@/hooks/usePhotoLikes";
import { PhotoSlot } from "@/components/editor/PhotoSlot";
import { parseFocus } from "@/lib/photoFocus";
import { useEditor } from "@/components/editor/EditorContext";

const C = {
  bg: "#fefcf9",
  primary: "#1e1e1e",
  accent: "#d4756a",
  muted: "#9a9a9a",
  divider: "#ebebeb",
  sectionBg: "#fdf0ed",
};

type Props = {
  chapters: TmChapter[]; apiUrl?: string; wedding?: WeddingContext;
  /** Úvodní fotka; výchozí = demo/TM fotka (alba ze S3 posílají vlastní). */
  heroSrc?: string;
  /** ruční ohnisko titulní fotky (Upravit album); bez něj výchozí výřez šablony */
  heroPosition?: string;
};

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

/** Převede CSS objectPosition string na PhotoCrop (pro view mód). */
function parseCrop(op?: string): { x: number; y: number; scale: number } {
  if (!op || op === "center") return { x: 50, y: 50, scale: 1.0 };
  if (op === "top")    return { x: 50, y:   0, scale: 1.0 };
  if (op === "bottom") return { x: 50, y: 100, scale: 1.0 };
  if (op === "left")   return { x:  0, y:  50, scale: 1.0 };
  if (op === "right")  return { x: 100, y: 50, scale: 1.0 };
  const m = op.match(/^(\d+(?:\.\d+)?)%\s+(\d+(?:\.\d+)?)%$/);
  if (m) return { x: parseFloat(m[1]), y: parseFloat(m[2]), scale: 1.0 };
  return { x: 50, y: 50, scale: 1.0 };
}

/** Jeden foto-slot v galerii — obaluje PhotoSlot správnou flex-buňkou. */
function GalleryCell({
  photo,
  flex,
  height,
  sizes,
  onClick,
}: {
  photo: TmPhoto;
  flex?: number;
  height: number;
  sizes: string;
  onClick: () => void;
}) {
  const editor = useEditor();
  const defaultCrop = parseCrop(photo.objectPosition);

  // V edit módu neotevíráme lightbox — overlay pohltí click
  const Tag = editor ? "div" : "button";

  return (
    <Tag
      className="relative overflow-hidden group focus:outline-none"
      style={{ flex, minWidth: 0, height }}
      {...(!editor && { onClick, "aria-label": "Otevřít fotografii" })}
    >
      <PhotoSlot
        slotId={photo.id}
        defaultSrc={photo.src}
        defaultCrop={defaultCrop}
        portrait={photo.portrait}
        sizes={sizes}
        className={editor ? "" : "object-cover transition-transform duration-700 group-hover:scale-[1.03]"}
      />
    </Tag>
  );
}

export function TomasMisaSvetlo({ chapters, apiUrl, wedding, heroSrc = "/redlichovi-tm/Redlichovi-02832.jpg", heroPosition }: Props) {
  const all = flatAll(chapters);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const editor = useEditor();

  const info = {
    coupleNames:      wedding?.coupleNames      ?? weddingInfoTM.coupleNames,
    date:             wedding?.date             ?? weddingInfoTM.date,
    photographer:     wedding?.photographerName ?? weddingInfoTM.photographer,
    photographerUrl:  wedding?.photographerUrl,
    closingQuote:     wedding?.closingQuote     ?? weddingInfoTM.closingQuote,
    thanksforgifts:   wedding?.thanksforgifts   ?? weddingInfoTM.thanksforgifts,
  };
  const weddingId = wedding?.id ?? "tomasmisa-176";
  const likes = usePhotoLikes(apiUrl ? weddingId : `demo-${weddingId}`, apiUrl);

  let globalCounter = 0;

  return (
    <div className="min-h-screen" style={{ backgroundColor: C.bg, fontFamily: "var(--font-raleway)", color: C.primary }}>

      {/* NAV */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-sm" style={{ borderBottom: `1px solid ${C.divider}` }}>
        <div className="max-w-6xl mx-auto px-5 py-3 flex items-center justify-between">
          <span className="text-[11px] font-semibold tracking-[0.45em] uppercase" style={{ color: C.primary }}>
            {info.coupleNames}
          </span>
          {!apiUrl && <ThemeDropdown currentThemeId="tm-svetlo" />}
        </div>
      </nav>

      {/* HERO — split text left / photo right */}
      <div className="relative h-screen w-full flex">
        <div className="hidden md:flex relative z-10 flex-col justify-center px-20 w-2/5"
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
          <PhotoSlot
            slotId="hero-main"
            defaultSrc={heroSrc}
            defaultCrop={heroPosition ? { ...parseFocus(heroPosition), scale: 1.0 } : { x: 50, y: 20, scale: 1.0 }}
            sizes="60vw"
          />
          <div className="pointer-events-none absolute inset-0" style={{ background: "linear-gradient(to right, #fefcf9 0%, transparent 15%)" }} />
        </div>
        {/* Mobile hero */}
        <div className="absolute inset-0 md:hidden -z-0">
          <Image src={heroSrc} alt="" fill className="object-cover"
            style={{ filter: "brightness(0.35)", ...(heroPosition ? { objectPosition: heroPosition } : {}) }} />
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

              {/* Gallery */}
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
                              <GalleryCell key={photo.id} photo={photo} flex={1} height={320}
                                sizes="50vw" onClick={() => !editor && setLightboxIndex(gi)} />
                            );
                          })}
                        </div>
                      );
                    }
                    const gi = photoIndexMap.get(row.id) ?? 0;
                    return (
                      <GalleryCell key={rowIdx} photo={row} height={row.portrait ? 320 : 220}
                        sizes="100vw" onClick={() => !editor && setLightboxIndex(gi)} />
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
                            <GalleryCell key={photo.id} photo={photo} flex={flex} height={ROW_H}
                              sizes="30vw" onClick={() => !editor && setLightboxIndex(gi)} />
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

      {/* GUESTBOOK */}
      <GuestBook
        weddingId={apiUrl ? weddingId : "demo-tm-svetlo"}
        apiUrl={apiUrl}
        variant="light"
        accentColor={C.accent}
        sectionBg={C.sectionBg}
        cardsPerRow={4}
      />

      {/* FOOTER */}
      <footer className="py-8 text-center" style={{ borderTop: `1px solid ${C.divider}` }}>
        <p className="text-xs tracking-widest uppercase" style={{ color: C.muted, opacity: 0.4 }}>
          <a href="https://dneszitranavzdy.cz" target="_blank" rel="noopener noreferrer" className="hover:underline">
            Dnes · Zítra · Navždy
          </a>
        </p>
      </footer>

      {!editor && lightboxIndex !== null && (
        <Lightbox photos={all} currentIndex={lightboxIndex} onClose={() => setLightboxIndex(null)} onNavigate={setLightboxIndex} likes={likes} />
      )}
    </div>
  );
}
