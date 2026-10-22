"use client";
/**
 * Kniha 3 — "Scrapbook" flip-book.
 * 1 photo per page, after every 4 photos a decorative spread:
 * hearts / rings / floral / diamond + quote. Warm cream palette.
 */

import { useState, useMemo, useCallback, useRef, useEffect } from "react";
import Image from "next/image";
import { Chapter, Photo } from "@/data/photos";
import type { FlexibleThemeProps } from "@/themes/types";
import { themeInfo, galleryPhotos } from "@/themes/info";
import { ThemeInfoProvider, useThemeInfo } from "@/themes/ThemeInfoContext";
import { ThemeDropdown } from "@/components/ThemeDropdown";
import { GuestBook } from "@/components/GuestBook";
import { GiftThanks } from "@/components/GiftThanks";
import { Lightbox } from "@/components/Lightbox";

type Props = { chapters: Chapter[] };

const PAGE_BG = "#fdf8f2";   // warm cream
const ROSE    = "#b05870";   // deep rose
const GOLD    = "#b8892a";   // warm gold
const TEXT    = "#3c2020";   // dark warm brown
const FRAME   = "#ddc8b0";   // subtle frame border

const HEART = "M12 21.593c-5.63-5.539-11-10.297-11-14.402 0-3.791 3.068-5.191 5.281-5.191 1.312 0 4.151.501 5.719 4.457 1.59-3.968 4.464-4.447 5.726-4.447 2.54 0 5.274 1.621 5.274 5.181 0 4.069-5.136 8.625-11 14.402z";

const QUOTES = [
  "Každý příběh lásky je krásný, ale ten náš je můj oblíbený.",
  "Domov je tam, kde jsi ty.",
  "Na věčnost a déle.",
  "Dva jako jeden — teď a navždy.",
  "Láska roste, když ji dáváme.",
  "S tebou je každý den dobrodružství.",
];

type DecoType = "hearts" | "rings" | "floral" | "diamond";
const DECO_CYCLE: DecoType[] = ["hearts", "rings", "floral", "diamond"];

type ShapeSet = "blobs" | "clouds" | "hearts";

type BookPage3 =
  | { kind: "cover" }
  | { kind: "chapter"; title: string; subtitle: string }
  | { kind: "photos";  photos: Photo[]; photoStart: number }
  | { kind: "photos3"; photos: Photo[]; photoStart: number; shapeSet: ShapeSet }
  | { kind: "deco"; decoType: DecoType; quote: string }
  | { kind: "end" };

// Cycle: photos per page, then which shape set for 3-photo pages
const PAGE_PATTERN  = [2, 2, 3, 2, 3];
const SHAPE_SETS: ShapeSet[] = ["blobs", "clouds", "hearts"];

function buildPages(chapters: Chapter[]): BookPage3[] {
  const pages: BookPage3[] = [{ kind: "cover" }];
  let photoStart = 0;
  let pageNum    = 0;
  let decoIndex  = 0;
  let shape3Idx  = 0;

  for (const ch of chapters) {
    pages.push({ kind: "chapter", title: ch.title, subtitle: ch.subtitle ?? "" });

    const chPhotos = ch.photos;
    let i = 0;

    while (i < chPhotos.length) {
      const target = PAGE_PATTERN[pageNum % PAGE_PATTERN.length];
      const slice  = chPhotos.slice(i, i + target);

      if (slice.length === 3) {
        pages.push({
          kind:      "photos3",
          photos:    slice,
          photoStart: photoStart + i,
          shapeSet:  SHAPE_SETS[shape3Idx % SHAPE_SETS.length],
        });
        shape3Idx++;
      } else {
        pages.push({ kind: "photos", photos: slice, photoStart: photoStart + i });
      }

      i += slice.length;
      pageNum++;

      if (pageNum % 4 === 0 && i < chPhotos.length) {
        pages.push({
          kind:     "deco",
          decoType: DECO_CYCLE[decoIndex % DECO_CYCLE.length],
          quote:    QUOTES[decoIndex % QUOTES.length],
        });
        decoIndex++;
      }
    }

    photoStart += chPhotos.length;
  }

  pages.push({ kind: "end" });
  return pages;
}

// ── Decorative SVG ornaments ──────────────────────────────────────────────────

function HeartsDecor() {
  return (
    <svg viewBox="0 0 180 160" width="170" height="150" fill="none">
      {/* large center heart */}
      <g transform="translate(90,82) scale(4.8) translate(-12,-14)">
        <path d={HEART} fill={ROSE} opacity="0.10" />
        <path d={HEART} stroke={ROSE} strokeWidth="0.45" fill="none" opacity="0.50" />
      </g>
      {/* medium corner hearts */}
      <g transform="translate(22,30) scale(1.9) translate(-12,-14)">
        <path d={HEART} fill={ROSE} opacity="0.22" />
      </g>
      <g transform="translate(158,28) scale(1.7) translate(-12,-14)">
        <path d={HEART} fill={ROSE} opacity="0.20" />
      </g>
      <g transform="translate(18,130) scale(1.5) translate(-12,-14)">
        <path d={HEART} fill={ROSE} opacity="0.18" />
      </g>
      <g transform="translate(162,128) scale(1.6) translate(-12,-14)">
        <path d={HEART} fill={ROSE} opacity="0.18" />
      </g>
      {/* small accent hearts */}
      <g transform="translate(52,14) scale(0.9) translate(-12,-14)">
        <path d={HEART} fill={ROSE} opacity="0.18" />
      </g>
      <g transform="translate(130,12) scale(0.85) translate(-12,-14)">
        <path d={HEART} fill={ROSE} opacity="0.16" />
      </g>
      {/* dots */}
      <circle cx="75"  cy="12"  r="2.5" fill={ROSE} opacity="0.22" />
      <circle cx="107" cy="10"  r="2"   fill={ROSE} opacity="0.18" />
      <circle cx="50"  cy="147" r="2"   fill={ROSE} opacity="0.18" />
      <circle cx="132" cy="150" r="2.5" fill={ROSE} opacity="0.20" />
    </svg>
  );
}

function RingsDecor() {
  return (
    <svg viewBox="0 0 190 120" width="180" height="115" fill="none">
      {/* left ring */}
      <circle cx="65"  cy="60" r="40" stroke={GOLD} strokeWidth="4.5" fill="none" opacity="0.65" />
      <circle cx="65"  cy="60" r="35" stroke={GOLD} strokeWidth="0.6" fill="none" opacity="0.18" />
      {/* right ring */}
      <circle cx="125" cy="60" r="40" stroke={GOLD} strokeWidth="4.5" fill="none" opacity="0.65" />
      <circle cx="125" cy="60" r="35" stroke={GOLD} strokeWidth="0.6" fill="none" opacity="0.18" />
      {/* gem on left ring */}
      <polygon points="65,20 73,32 65,44 57,32" fill={ROSE} opacity="0.50" />
      <line x1="65" y1="20" x2="65" y2="44" stroke={ROSE} strokeWidth="0.5" opacity="0.3" />
      <line x1="57" y1="32" x2="73" y2="32" stroke={ROSE} strokeWidth="0.5" opacity="0.3" />
      {/* shine dots */}
      <circle cx="38"  cy="38"  r="2.5" fill={GOLD} opacity="0.28" />
      <circle cx="152" cy="38"  r="2.5" fill={GOLD} opacity="0.28" />
      <circle cx="95"  cy="18"  r="2"   fill={GOLD} opacity="0.20" />
      <circle cx="95"  cy="102" r="2"   fill={GOLD} opacity="0.20" />
    </svg>
  );
}

function FloralDecor() {
  const angles = [0, 60, 120, 180, 240, 300];
  return (
    <svg viewBox="0 0 160 160" width="155" height="155" fill="none">
      {/* outer petals filled */}
      {angles.map((a) => (
        <ellipse key={`f-${a}`} cx="80" cy="40" rx="11" ry="31"
          fill={ROSE} opacity="0.13" transform={`rotate(${a} 80 80)`} />
      ))}
      {/* outer petals stroked */}
      {angles.map((a) => (
        <ellipse key={`s-${a}`} cx="80" cy="40" rx="11" ry="31"
          stroke={ROSE} strokeWidth="0.9" fill="none" opacity="0.35"
          transform={`rotate(${a} 80 80)`} />
      ))}
      {/* inner petals */}
      {angles.map((a) => (
        <ellipse key={`i-${a}`} cx="80" cy="62" rx="5" ry="12"
          fill={ROSE} opacity="0.22" transform={`rotate(${a} 80 80)`} />
      ))}
      {/* center */}
      <circle cx="80" cy="80" r="13" fill={ROSE} opacity="0.16" />
      <circle cx="80" cy="80" r="13" stroke={ROSE} strokeWidth="1.2" fill="none" opacity="0.38" />
      <circle cx="80" cy="80" r="5"  fill={ROSE} opacity="0.65" />
      {/* petal tip dots */}
      {angles.map((a) => {
        const rad = (a * Math.PI) / 180;
        return (
          <circle key={`d-${a}`}
            cx={80 + 40 * Math.sin(rad)}
            cy={80 - 40 * Math.cos(rad)}
            r="2.2" fill={ROSE} opacity="0.30" />
        );
      })}
    </svg>
  );
}

function DiamondDecor() {
  return (
    <svg viewBox="0 0 140 160" width="130" height="150" fill="none">
      {/* gem body fill */}
      <polygon points="70,8 128,58 70,152 12,58" fill={GOLD} opacity="0.07" />
      {/* gem body outline */}
      <polygon points="70,8 128,58 70,152 12,58" stroke={GOLD} strokeWidth="2" fill="none" opacity="0.62" />
      {/* top facets */}
      <line x1="70"  y1="8"   x2="38"  y2="58" stroke={GOLD} strokeWidth="0.7" opacity="0.32" />
      <line x1="70"  y1="8"   x2="102" y2="58" stroke={GOLD} strokeWidth="0.7" opacity="0.32" />
      <line x1="38"  y1="58"  x2="102" y2="58" stroke={GOLD} strokeWidth="0.7" opacity="0.32" />
      {/* bottom facets */}
      <line x1="38"  y1="58"  x2="70"  y2="152" stroke={GOLD} strokeWidth="0.5" opacity="0.22" />
      <line x1="102" y1="58"  x2="70"  y2="152" stroke={GOLD} strokeWidth="0.5" opacity="0.22" />
      <line x1="70"  y1="58"  x2="70"  y2="152" stroke={GOLD} strokeWidth="0.5" opacity="0.18" />
      {/* shine */}
      <line x1="56" y1="22" x2="48" y2="15" stroke="white" strokeWidth="1.3" opacity="0.55" strokeLinecap="round" />
      <line x1="76" y1="26" x2="84" y2="18" stroke="white" strokeWidth="0.9" opacity="0.35" strokeLinecap="round" />
      {/* small diamond accents */}
      <polygon points="14,32 18,26 22,32 18,38" stroke={GOLD} strokeWidth="0.9" fill="none"      opacity="0.32" />
      <polygon points="118,32 122,26 126,32 122,38" stroke={GOLD} strokeWidth="0.9" fill="none" opacity="0.32" />
      <polygon points="13,110 17,104 21,110 17,116" stroke={GOLD} strokeWidth="0.8" fill={GOLD} fillOpacity="0.10" opacity="0.35" />
      <polygon points="119,108 123,102 127,108 123,114" stroke={GOLD} strokeWidth="0.8" fill={GOLD} fillOpacity="0.10" opacity="0.35" />
    </svg>
  );
}

function Decor({ type }: { type: DecoType }) {
  switch (type) {
    case "hearts":  return <HeartsDecor />;
    case "rings":   return <RingsDecor />;
    case "floral":  return <FloralDecor />;
    case "diamond": return <DiamondDecor />;
  }
}

// ── Corner bracket ornament ───────────────────────────────────────────────────
function CornerOrn({ pos }: { pos: "tl" | "tr" | "bl" | "br" }) {
  const rotate = { tl: 0, tr: 90, br: 180, bl: 270 }[pos];
  return (
    <svg viewBox="0 0 28 28" width="22" height="22" fill="none"
      style={{ transform: `rotate(${rotate}deg)` }}>
      <path d="M2 26 L2 2 L26 2" stroke={FRAME} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="2" cy="2" r="1.8" fill={FRAME} opacity="0.6" />
    </svg>
  );
}

// ── Small heart divider ───────────────────────────────────────────────────────
function HeartDivider() {
  return (
    <div className="flex items-center gap-3" style={{ opacity: 0.38 }}>
      <div className="h-px flex-1" style={{ backgroundColor: ROSE }} />
      <svg viewBox="0 0 24 24" width="10" height="10" fill={ROSE}><path d={HEART} /></svg>
      <div className="h-px flex-1" style={{ backgroundColor: ROSE }} />
    </div>
  );
}

// ── Page views ────────────────────────────────────────────────────────────────

function CoverPage() {
  const info = useThemeInfo();
  return (
    <div className="w-full h-full flex flex-col items-center justify-center relative select-none"
      style={{ backgroundColor: PAGE_BG }}>
      <div className="absolute inset-4" style={{ border: `1px solid ${FRAME}`, borderRadius: 1 }} />
      <div className="absolute inset-[22px]" style={{ border: `0.5px solid ${FRAME}60`, borderRadius: 1 }} />
      <div className="absolute top-4    left-4"><CornerOrn pos="tl" /></div>
      <div className="absolute top-4    right-4"><CornerOrn pos="tr" /></div>
      <div className="absolute bottom-4 left-4"><CornerOrn pos="bl" /></div>
      <div className="absolute bottom-4 right-4"><CornerOrn pos="br" /></div>
      <div className="flex flex-col items-center px-10 text-center gap-3">
        {/* Heart row */}
        <div className="flex gap-3 items-end mb-1" style={{ opacity: 0.45 }}>
          {[8, 12, 8].map((size, i) => (
            <svg key={i} viewBox="0 0 24 24" width={size} height={size} fill={ROSE}>
              <path d={HEART} />
            </svg>
          ))}
        </div>
        <p className="text-[8px] tracking-[0.5em] uppercase"
          style={{ color: ROSE, opacity: 0.65, fontFamily: "var(--font-lato)" }}>
          Svatební fotokniha
        </p>
        <h1 className="text-2xl leading-tight italic"
          style={{ fontFamily: "var(--font-playfair)", color: TEXT }}>
          {info.coupleNames}
        </h1>
        <HeartDivider />
        <p className="text-[9px] tracking-[0.35em]"
          style={{ color: TEXT, opacity: 0.38, fontFamily: "var(--font-lato)" }}>
          {info.date}
        </p>
      </div>
    </div>
  );
}

function PhotoCell({ photo, globalIdx, onPhotoClick }: {
  photo: Photo; globalIdx: number; onPhotoClick: (i: number) => void;
}) {
  return (
    <button
      type="button"
      className="relative w-full h-full overflow-hidden group focus:outline-none"
      onClick={() => onPhotoClick(globalIdx)}
      aria-label={photo.caption ?? "Zobrazit foto"}
      style={{ boxShadow: "0 3px 18px rgba(0,0,0,0.12)" }}
    >
      <Image
        src={photo.src}
        alt={photo.caption ?? "Wedding photo"}
        fill
        className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
        style={{ objectPosition: photo.objectPosition ?? "center" }}
        sizes="350px"
      />
      <div className="absolute inset-0 pointer-events-none"
        style={{ boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.15)" }} />
    </button>
  );
}

function PhotosPage({ page, onPhotoClick }: {
  page: Extract<BookPage3, { kind: "photos" }>;
  onPhotoClick: (i: number) => void;
}) {
  const { photos, photoStart } = page;
  const single = photos.length === 1;

  return (
    <div className="w-full h-full flex flex-col relative"
      style={{ backgroundColor: PAGE_BG }}>
      {/* Corner ornaments */}
      <div className="absolute top-3    left-3  z-10"><CornerOrn pos="tl" /></div>
      <div className="absolute top-3    right-3 z-10"><CornerOrn pos="tr" /></div>
      <div className="absolute bottom-3 left-3  z-10"><CornerOrn pos="bl" /></div>
      <div className="absolute bottom-3 right-3 z-10"><CornerOrn pos="br" /></div>
      <div className="absolute inset-3 pointer-events-none" style={{ border: `1px solid ${FRAME}50` }} />

      {single ? (
        /* Single photo — centred with more breathing room */
        <div className="flex-1 p-7 min-h-0">
          <PhotoCell photo={photos[0]} globalIdx={photoStart} onPhotoClick={onPhotoClick} />
        </div>
      ) : (
        /* Two photos stacked with ornament divider */
        <>
          <div className="flex-1 px-6 pt-6 pb-1.5 min-h-0">
            <PhotoCell photo={photos[0]} globalIdx={photoStart} onPhotoClick={onPhotoClick} />
          </div>

          {/* Ornament divider between photos */}
          <div className="flex-shrink-0 flex items-center px-8 py-1">
            <HeartDivider />
          </div>

          <div className="flex-1 px-6 pt-1.5 pb-6 min-h-0">
            <PhotoCell photo={photos[1]} globalIdx={photoStart + 1} onPhotoClick={onPhotoClick} />
          </div>
        </>
      )}
    </div>
  );
}

// ── 3-photo scrapbook page — organic/cloud-shaped clips ──────────────────────

// ── SVG clip-path definitions (rendered once in BookTheme3) ──────────────────
// cloud-1/2/3: overlapping ellipses → bumpy cloud silhouette
// heart:        classic heart curve in objectBoundingBox coords

function ClipDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute", overflow: "hidden" }} aria-hidden>
      <defs>
        {/*
          Clouds: wide body ellipse (smooth round bottom) + only TOP bumps.
          rx > ry compensates for portrait containers so bumps appear circular.
          No bottom fill ellipses — they caused the "flat cake" look.
        */}

        {/* Cloud 1 — 3 bumps, container ~234×267 px (portrait 0.88:1) → rx≈1.14×ry */}
        <clipPath id="b3-cloud-1" clipPathUnits="objectBoundingBox">
          <ellipse cx="0.50" cy="0.66" rx="0.46" ry="0.28" />  {/* body — smooth round bottom */}
          <ellipse cx="0.26" cy="0.44" rx="0.25" ry="0.22" />  {/* left bump */}
          <ellipse cx="0.50" cy="0.26" rx="0.27" ry="0.24" />  {/* center bump (highest) */}
          <ellipse cx="0.74" cy="0.44" rx="0.25" ry="0.22" />  {/* right bump */}
        </clipPath>

        {/* Cloud 2 — 3 bumps, slightly offset, container ~215×255 px (portrait 0.84:1) */}
        <clipPath id="b3-cloud-2" clipPathUnits="objectBoundingBox">
          <ellipse cx="0.50" cy="0.67" rx="0.45" ry="0.28" />
          <ellipse cx="0.24" cy="0.45" rx="0.24" ry="0.21" />
          <ellipse cx="0.50" cy="0.27" rx="0.26" ry="0.23" />
          <ellipse cx="0.76" cy="0.45" rx="0.24" ry="0.21" />
        </clipPath>

        {/* Cloud 3 — 4 bumps, wider container ~294×267 px (near-square 1.10:1) → rx≈0.91×ry */}
        <clipPath id="b3-cloud-3" clipPathUnits="objectBoundingBox">
          <ellipse cx="0.50" cy="0.66" rx="0.47" ry="0.28" />
          <ellipse cx="0.20" cy="0.46" rx="0.20" ry="0.22" />
          <ellipse cx="0.38" cy="0.28" rx="0.21" ry="0.24" />
          <ellipse cx="0.62" cy="0.28" rx="0.21" ry="0.24" />
          <ellipse cx="0.80" cy="0.46" rx="0.20" ry="0.22" />
        </clipPath>

        {/* Heart — wider (control points push lobes outward) */}
        <clipPath id="b3-heart" clipPathUnits="objectBoundingBox">
          <path d="M0.5 0.86 C0.04 0.56,-0.10 0.26,0.13 0.11 C0.29-0.03,0.50 0.09,0.50 0.28 C0.50 0.09,0.71-0.03,0.87 0.11 C1.10 0.26,0.96 0.56,0.50 0.86 Z" />
        </clipPath>
      </defs>
    </svg>
  );
}

// ── Shape config tables ───────────────────────────────────────────────────────

interface P3Config { style: React.CSSProperties; sizes: string; }

const PHOTO3_BLOBS: P3Config[] = [
  {
    style: { width: "50%", height: "46%", top: "6%",   left:  "2%", borderRadius: "42% 58% 30% 70% / 56% 36% 64% 44%", transform: "rotate(-6deg)", boxShadow: "0 6px 22px rgba(0,0,0,0.20)" },
    sizes: "220px",
  },
  {
    style: { width: "47%", height: "42%", top: "9%",   right: "2%", borderRadius: "62% 38% 65% 35% / 38% 62% 38% 62%", transform: "rotate(5deg)",  boxShadow: "0 6px 20px rgba(0,0,0,0.17)" },
    sizes: "210px",
  },
  {
    style: { width: "60%", height: "50%", bottom: "4%", left: "20%", borderRadius: "50% 50% 48% 52% / 46% 46% 54% 54%", transform: "rotate(-2deg)", boxShadow: "0 8px 26px rgba(0,0,0,0.20)" },
    sizes: "268px",
  },
];

// drop-shadow follows the clip-path contour; box-shadow does not
const CLOUD_SHADOW = "drop-shadow(0 6px 14px rgba(0,0,0,0.22))";
const HEART_SHADOW = "drop-shadow(0 5px 12px rgba(0,0,0,0.20))";

const PHOTO3_CLOUDS: P3Config[] = [
  {
    // landscape container — clouds are wider than tall
    style: { width: "54%", height: "46%", top: "5%", left: "1%", clipPath: "url(#b3-cloud-1)", transform: "rotate(-3deg)", filter: CLOUD_SHADOW },
    sizes: "240px",
  },
  {
    style: { width: "50%", height: "44%", top: "8%", right: "1%", clipPath: "url(#b3-cloud-2)", transform: "rotate(2deg)",  filter: CLOUD_SHADOW },
    sizes: "225px",
  },
  {
    // 4-bump cloud — wider, for the bottom photo
    style: { width: "68%", height: "46%", bottom: "5%", left: "16%", clipPath: "url(#b3-cloud-3)", transform: "rotate(-1deg)", filter: CLOUD_SHADOW },
    sizes: "300px",
  },
];

const PHOTO3_HEARTS: P3Config[] = [
  {
    // roughly square so the heart isn't too elongated
    style: { width: "50%", height: "50%", top: "2%", left: "2%", clipPath: "url(#b3-heart)", transform: "rotate(-8deg)", filter: HEART_SHADOW },
    sizes: "225px",
  },
  {
    style: { width: "48%", height: "48%", top: "4%", right: "2%", clipPath: "url(#b3-heart)", transform: "rotate(7deg)",  filter: HEART_SHADOW },
    sizes: "215px",
  },
  {
    style: { width: "60%", height: "60%", bottom: "2%", left: "20%", clipPath: "url(#b3-heart)", transform: "rotate(-3deg)", filter: HEART_SHADOW },
    sizes: "270px",
  },
];

function Sparkle({ style }: { style: React.CSSProperties }) {
  return (
    <div className="absolute pointer-events-none" style={style}>
      <svg viewBox="0 0 20 20" width="11" height="11" fill={GOLD} opacity="0.45">
        <path d="M10 0 L11.8 8.2 L20 10 L11.8 11.8 L10 20 L8.2 11.8 L0 10 L8.2 8.2 Z" />
      </svg>
    </div>
  );
}

function Photos3Page({ page, onPhotoClick }: {
  page: Extract<BookPage3, { kind: "photos3" }>;
  onPhotoClick: (i: number) => void;
}) {
  const { photos, photoStart, shapeSet } = page;
  const configs = shapeSet === "clouds" ? PHOTO3_CLOUDS
                : shapeSet === "hearts" ? PHOTO3_HEARTS
                : PHOTO3_BLOBS;

  return (
    <div
      className="w-full h-full relative overflow-hidden"
      style={{
        backgroundColor: PAGE_BG,
        backgroundImage: `radial-gradient(circle, ${ROSE}16 1.2px, transparent 1.2px)`,
        backgroundSize: "20px 20px",
      }}
    >
      {/* Corner ornaments */}
      <div className="absolute top-3    left-3  z-20"><CornerOrn pos="tl" /></div>
      <div className="absolute top-3    right-3 z-20"><CornerOrn pos="tr" /></div>
      <div className="absolute bottom-3 left-3  z-20"><CornerOrn pos="bl" /></div>
      <div className="absolute bottom-3 right-3 z-20"><CornerOrn pos="br" /></div>

      {/* Photos */}
      {photos.map((photo, idx) => (
        <button
          key={photo.id}
          type="button"
          onClick={() => onPhotoClick(photoStart + idx)}
          aria-label={photo.caption ?? "Zobrazit foto"}
          className="absolute overflow-hidden focus:outline-none group"
          style={configs[idx].style}
        >
          <Image
            src={photo.src}
            alt={photo.caption ?? "Wedding photo"}
            fill
            className="object-cover transition-transform duration-700 group-hover:scale-[1.06]"
            style={{ objectPosition: photo.objectPosition ?? "center" }}
            sizes={configs[idx].sizes}
          />
        </button>
      ))}

      {/* Small hearts in gaps */}
      <div className="absolute pointer-events-none" style={{ top: "52%", left: "6%",  transform: "rotate(-12deg)" }}>
        <svg viewBox="0 0 24 24" width="16" height="16" fill={ROSE} opacity="0.30"><path d={HEART} /></svg>
      </div>
      <div className="absolute pointer-events-none" style={{ top: "55%", right: "6%", transform: "rotate(10deg)" }}>
        <svg viewBox="0 0 24 24" width="13" height="13" fill={ROSE} opacity="0.26"><path d={HEART} /></svg>
      </div>
      <Sparkle style={{ top: "2%",    left:  "51%", transform: "rotate(20deg)"  }} />
      <Sparkle style={{ bottom: "54%", left:  "2%", transform: "rotate(-8deg)"  }} />
      <Sparkle style={{ bottom: "3%", right:  "3%", transform: "rotate(12deg)"  }} />
    </div>
  );
}

function DecoPage({ page }: { page: Extract<BookPage3, { kind: "deco" }> }) {
  const info = useThemeInfo();
  const isRose = page.decoType === "floral" || page.decoType === "hearts";
  const accent = isRose ? ROSE : GOLD;
  return (
    <div className="w-full h-full flex flex-col items-center justify-center relative overflow-hidden"
      style={{
        backgroundColor: PAGE_BG,
        backgroundImage: `radial-gradient(circle, ${accent}1a 1.3px, transparent 1.3px)`,
        backgroundSize: "22px 22px",
      }}>
      {/* Frame */}
      <div className="absolute inset-4 pointer-events-none"
        style={{ border: `1px solid ${accent}22` }} />
      {/* Corners */}
      <div className="absolute top-4    left-4"><CornerOrn pos="tl" /></div>
      <div className="absolute top-4    right-4"><CornerOrn pos="tr" /></div>
      <div className="absolute bottom-4 left-4"><CornerOrn pos="bl" /></div>
      <div className="absolute bottom-4 right-4"><CornerOrn pos="br" /></div>

      {/* Content */}
      <div className="flex flex-col items-center text-center px-10 gap-5 relative z-10">
        {/* Main ornament */}
        <Decor type={page.decoType} />

        {/* Divider */}
        <div className="flex items-center gap-2 w-full">
          <div className="flex-1 h-px" style={{ backgroundColor: `${accent}30` }} />
          <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: `${accent}55` }} />
          <div className="flex-1 h-px" style={{ backgroundColor: `${accent}30` }} />
        </div>

        {/* Quote */}
        <p className="text-sm leading-relaxed italic"
          style={{ fontFamily: "var(--font-cormorant)", color: TEXT, lineHeight: 1.7, fontSize: "1rem" }}>
          &ldquo;{page.quote}&rdquo;
        </p>

        {/* Divider */}
        <div className="flex items-center gap-2 w-full">
          <div className="flex-1 h-px" style={{ backgroundColor: `${accent}30` }} />
          <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: `${accent}55` }} />
          <div className="flex-1 h-px" style={{ backgroundColor: `${accent}30` }} />
        </div>

        {/* Couple name */}
        <p className="text-[8px] tracking-[0.45em] uppercase"
          style={{ color: accent, opacity: 0.5, fontFamily: "var(--font-lato)" }}>
          {info.coupleNames}
        </p>
      </div>
    </div>
  );
}

function EndPage() {
  const info = useThemeInfo();
  return (
    <div className="w-full h-full flex flex-col items-center justify-center relative select-none"
      style={{ backgroundColor: PAGE_BG }}>
      <div className="absolute inset-4" style={{ border: `1px solid ${FRAME}`, borderRadius: 1 }} />
      <div className="absolute top-4    left-4"><CornerOrn pos="tl" /></div>
      <div className="absolute top-4    right-4"><CornerOrn pos="tr" /></div>
      <div className="absolute bottom-4 left-4"><CornerOrn pos="bl" /></div>
      <div className="absolute bottom-4 right-4"><CornerOrn pos="br" /></div>
      <div className="flex flex-col items-center px-10 text-center gap-4">
        <HeartsDecor />
        <p className="text-sm leading-relaxed italic"
          style={{ fontFamily: "var(--font-cormorant)", color: TEXT, opacity: 0.65 }}>
          &ldquo;{info.closingQuote}&rdquo;
        </p>
        <HeartDivider />
        <p className="text-[8px] tracking-[0.32em] uppercase"
          style={{ color: TEXT, opacity: 0.30, fontFamily: "var(--font-lato)" }}>
          {info.coupleNames} · {info.date}
        </p>
      </div>
    </div>
  );
}

function ChapterPage({ page }: { page: Extract<BookPage3, { kind: "chapter" }> }) {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center relative select-none"
      style={{ backgroundColor: PAGE_BG }}>
      <div className="absolute inset-4" style={{ border: `1px solid ${FRAME}`, borderRadius: 1 }} />
      <div className="absolute top-4    left-4"><CornerOrn pos="tl" /></div>
      <div className="absolute top-4    right-4"><CornerOrn pos="tr" /></div>
      <div className="absolute bottom-4 left-4"><CornerOrn pos="bl" /></div>
      <div className="absolute bottom-4 right-4"><CornerOrn pos="br" /></div>
      <div className="flex flex-col items-center px-10 text-center gap-3">
        <div className="flex gap-3 items-end mb-1" style={{ opacity: 0.38 }}>
          {[7, 11, 7].map((size, i) => (
            <svg key={i} viewBox="0 0 24 24" width={size} height={size} fill={ROSE}><path d={HEART} /></svg>
          ))}
        </div>
        {page.subtitle && (
          <p className="text-[8px] tracking-[0.45em] uppercase"
            style={{ color: ROSE, opacity: 0.55, fontFamily: "var(--font-lato)" }}>
            {page.subtitle}
          </p>
        )}
        <h2 className="text-2xl leading-snug"
          style={{ fontFamily: "var(--font-playfair)", color: TEXT, fontStyle: "italic" }}>
          {page.title}
        </h2>
        <HeartDivider />
      </div>
    </div>
  );
}

function PageView3({
  page,
  onPhotoClick,
}: {
  page: BookPage3 | undefined;
  onPhotoClick: (i: number) => void;
}) {
  if (!page) return <div className="w-full h-full" style={{ backgroundColor: PAGE_BG }} />;
  switch (page.kind) {
    case "cover":   return <CoverPage />;
    case "chapter": return <ChapterPage page={page} />;
    case "end":     return <EndPage />;
    case "photos":  return <PhotosPage  page={page} onPhotoClick={onPhotoClick} />;
    case "photos3": return <Photos3Page page={page} onPhotoClick={onPhotoClick} />;
    case "deco":    return <DecoPage page={page} />;
  }
}

// ── BookTheme3 main component ─────────────────────────────────────────────────

const SPINE = 14;

function BookTheme3View({ chapters }: Props) {
  const info = useThemeInfo();
  const pages     = useMemo(() => buildPages(chapters), [chapters]);
  const allPhotos = useMemo(() => chapters.flatMap((ch) => ch.photos), [chapters]);

  const maxSpread = Math.ceil((pages.length - 1) / 2);
  const [spreadIdx,   setSpreadIdx]   = useState(0);
  const [flipping,    setFlipping]    = useState<"forward" | "backward" | null>(null);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [mobilePage,  setMobilePage]  = useState(0);
  const [openPhase,   setOpenPhase]   = useState<"closed" | "opening" | "open">("closed");
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    const t1 = setTimeout(() => setOpenPhase("opening"), 400);
    const t2 = setTimeout(() => setOpenPhase("open"),    2200);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  const canGoForward = spreadIdx < maxSpread && flipping === null;
  const canGoBack    = spreadIdx > 0          && flipping === null;

  const flipForward = useCallback(() => {
    if (!canGoForward) return;
    setFlipping("forward");
    setTimeout(() => { setSpreadIdx((i) => i + 1); setFlipping(null); }, 750);
  }, [canGoForward]);

  const flipBackward = useCallback(() => {
    if (!canGoBack) return;
    setFlipping("backward");
    setTimeout(() => { setSpreadIdx((i) => i - 1); setFlipping(null); }, 750);
  }, [canGoBack]);

  const handlePhoto      = useCallback((idx: number) => setLightboxIdx(idx), []);
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  }, []);
  const handleTouchEnd   = useCallback((e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) < 40) return;
    if (dx < 0 && mobilePage < pages.length - 1) setMobilePage((p) => p + 1);
    if (dx > 0 && mobilePage > 0)                setMobilePage((p) => p - 1);
  }, [mobilePage, pages.length]);

  const leftPage  = spreadIdx > 0  ? pages[spreadIdx * 2 - 1] : undefined;
  const rightPage = pages[spreadIdx * 2];
  const nextVerso = pages[spreadIdx * 2 + 1];
  const nextRecto = pages[spreadIdx * 2 + 2];
  const prevRecto = spreadIdx > 0  ? pages[spreadIdx * 2 - 2] : undefined;
  const prevVerso = spreadIdx >= 2 ? pages[spreadIdx * 2 - 3] : undefined;

  const halfWidth = `calc(50% - ${SPINE / 2}px)`;

  return (
    <div className="min-h-screen flex flex-col"
      style={{ backgroundColor: "#e4d9cc", fontFamily: "var(--font-lato)" }}>

      {/* OPENING ANIMATION */}
      {openPhase !== "open" && (
        <div className="fixed inset-0 z-[200] flex flex-col items-center justify-center"
          style={{
            backgroundColor: "#2c2417",
            opacity: openPhase === "opening" ? 0 : 1,
            transition: openPhase === "opening" ? "opacity 0.7s 0.85s ease-out" : "none",
            pointerEvents: openPhase === "opening" ? "none" : "auto",
          }}
        >
          <div style={{ width: "calc(min(220px, 35vw) * 2 + 10px)", height: "14px",
            background: "radial-gradient(ellipse, rgba(0,0,0,0.65) 0%, transparent 70%)",
            marginBottom: "-8px", position: "relative", zIndex: 0 }} />
          <div style={{ perspective: "2000px", position: "relative", zIndex: 1 }}>
            <div style={{ display: "flex", height: "min(308px, 52vw)" }}>
              <div style={{ width: "min(220px, 35vw)", background: PAGE_BG,
                borderRadius: "3px 0 0 3px",
                boxShadow: "inset -8px 0 20px rgba(0,0,0,0.1)" }} />
              <div style={{ width: "10px",
                background: "linear-gradient(to right, #5c4030 0%, #8a6040 35%, #6a4830 55%, #4a3020 100%)" }} />
              <div
                className={openPhase === "opening" ? "book-cover-open" : ""}
                style={{ width: "min(220px, 35vw)", transformOrigin: "left center",
                  transformStyle: "preserve-3d", position: "relative" }}
              >
                <div style={{ position: "absolute", inset: 0, backfaceVisibility: "hidden",
                  borderRadius: "0 3px 3px 0", overflow: "hidden",
                  boxShadow: "6px 0 28px rgba(0,0,0,0.5)" }}>
                  <PageView3 page={{ kind: "cover" }} onPhotoClick={() => {}} />
                </div>
                <div style={{ position: "absolute", inset: 0, backfaceVisibility: "hidden",
                  transform: "rotateY(180deg)", background: PAGE_BG,
                  borderRadius: "0 3px 3px 0" }} />
              </div>
            </div>
          </div>
          <p style={{ marginTop: "52px", color: "rgba(255,255,255,0.2)", fontSize: "9px",
            letterSpacing: "0.45em", textTransform: "uppercase", fontFamily: "var(--font-lato)" }}>
            otevírám album
          </p>
        </div>
      )}

      {/* SVG clip-path defs — cloud and heart masks used by Photos3Page */}
      <ClipDefs />

      {/* NAV */}
      <nav className="fixed top-0 inset-x-0 z-50 backdrop-blur-sm"
        style={{ backgroundColor: "#e4d9ccf5", borderBottom: `1px solid ${FRAME}80` }}>
        <div className="max-w-5xl mx-auto px-5 py-3 flex items-center justify-between gap-4">
          <span className="text-base tracking-wide italic"
            style={{ fontFamily: "var(--font-playfair)", color: TEXT, opacity: 0.72 }}>
            {info.coupleNames}
          </span>
          {!info.live && <ThemeDropdown currentThemeId="kniha-3" />}
        </div>
      </nav>

      {/* ── DESKTOP BOOK ── */}
      <div className="flex-1 hidden md:flex flex-col items-center justify-center pt-20 pb-8 px-4">
        <div style={{ perspective: "2500px", width: "min(92vw, 880px)" }}>
          {/* Shadow */}
          <div className="mx-auto" style={{
            width: "96%", height: "18px",
            background: "radial-gradient(ellipse, rgba(0,0,0,0.35) 0%, transparent 70%)",
            marginBottom: "-8px", position: "relative", zIndex: 0,
          }} />

          {/* Book block */}
          <div className="relative flex mx-auto" style={{
            height: "min(64vh, 580px)",
            boxShadow: "0 20px 60px rgba(0,0,0,0.30), 0 4px 16px rgba(0,0,0,0.18)",
            transformStyle: "preserve-3d",
          }}>
            {/* Page edge stack — cream page edges */}
            <div className="absolute" style={{ top: "3px", bottom: "3px", right: "-3px", width: "6px", background: "#ece4d8", zIndex: 0 }} />
            <div className="absolute" style={{ top: "5px", bottom: "5px", right: "-5px", width: "5px", background: "#e0d8cc", zIndex: 0 }} />

            {/* LEFT PAGE */}
            <div className="relative overflow-hidden" style={{ width: halfWidth, zIndex: 1 }}>
              {flipping === "backward"
                ? <PageView3 page={prevVerso} onPhotoClick={() => {}} />
                : <PageView3 page={leftPage}  onPhotoClick={handlePhoto} />}
              <div className="absolute inset-y-0 right-0 w-6 pointer-events-none"
                style={{ background: "linear-gradient(to left, rgba(0,0,0,0.08) 0%, transparent 100%)" }} />
            </div>

            {/* SPINE */}
            <div className="relative flex-none" style={{
              width: `${SPINE}px`, zIndex: 20,
              background: "linear-gradient(to right, #c8b89a 0%, #ddd0b8 40%, #cec0a0 60%, #b8a888 100%)",
              boxShadow: "inset 2px 0 4px rgba(255,255,255,0.18), inset -2px 0 6px rgba(0,0,0,0.14)",
            }} />

            {/* RIGHT PAGE */}
            <div className="relative overflow-hidden" style={{ width: halfWidth, zIndex: 1 }}>
              {flipping === "forward"
                ? <PageView3 page={nextRecto} onPhotoClick={() => {}} />
                : <PageView3 page={rightPage} onPhotoClick={handlePhoto} />}
              <div className="absolute inset-y-0 left-0 w-6 pointer-events-none"
                style={{ background: "linear-gradient(to right, rgba(0,0,0,0.08) 0%, transparent 100%)" }} />
            </div>

            {/* CLICK ZONES */}
            {canGoBack && (
              <button type="button" onClick={flipBackward} aria-label="Předchozí stránka"
                className="absolute top-0 bottom-0 left-0 group flex items-center justify-start pl-2"
                style={{ width: "18%", zIndex: 5, cursor: "w-resize" }}>
                <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-full"
                  style={{ width: "36px", height: "36px", background: "rgba(255,255,255,0.55)", backdropFilter: "blur(4px)", border: `1px solid ${ROSE}35` }}>
                  <svg className="w-4 h-4" fill="none" stroke={ROSE} strokeOpacity="0.7" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </div>
              </button>
            )}
            {canGoForward && (
              <button type="button" onClick={flipForward} aria-label="Další stránka"
                className="absolute top-0 bottom-0 right-0 group flex items-center justify-end pr-2"
                style={{ width: "18%", zIndex: 5, cursor: "e-resize" }}>
                <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-full"
                  style={{ width: "36px", height: "36px", background: "rgba(255,255,255,0.55)", backdropFilter: "blur(4px)", border: `1px solid ${ROSE}35` }}>
                  <svg className="w-4 h-4" fill="none" stroke={ROSE} strokeOpacity="0.7" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </button>
            )}

            {/* FORWARD FLIPPER */}
            {flipping === "forward" && rightPage && (
              <div className="book-flip-fwd absolute top-0 bottom-0" style={{
                left: `calc(${halfWidth} + ${SPINE}px)`, width: halfWidth,
                transformOrigin: "left center", transformStyle: "preserve-3d",
                zIndex: 10,
              }}>
                <div className="absolute inset-0" style={{ backfaceVisibility: "hidden", boxShadow: "-8px 0 20px rgba(0,0,0,0.22)" }}>
                  <PageView3 page={rightPage} onPhotoClick={() => {}} />
                </div>
                <div className="absolute inset-0" style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}>
                  <PageView3 page={nextVerso} onPhotoClick={() => {}} />
                </div>
              </div>
            )}

            {/* BACKWARD FLIPPER */}
            {flipping === "backward" && leftPage && (
              <div className="book-flip-bwd absolute top-0 bottom-0" style={{
                left: 0, width: halfWidth,
                transformOrigin: "right center", transformStyle: "preserve-3d",
                zIndex: 10,
              }}>
                <div className="absolute inset-0" style={{ backfaceVisibility: "hidden", boxShadow: "8px 0 20px rgba(0,0,0,0.22)" }}>
                  <PageView3 page={leftPage} onPhotoClick={() => {}} />
                </div>
                <div className="absolute inset-0" style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}>
                  <PageView3 page={prevRecto} onPhotoClick={() => {}} />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Navigation */}
        <div className="flex items-center gap-10 mt-7">
          <button onClick={flipBackward} disabled={!canGoBack}
            className="flex items-center gap-2 disabled:opacity-20 disabled:cursor-not-allowed transition-colors"
            style={{ color: canGoBack ? ROSE : "#aaa" }}>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 19l-7-7 7-7" />
            </svg>
            <span className="text-xs tracking-widest uppercase">Zpět</span>
          </button>
          <span className="text-xs tabular-nums" style={{ color: `${TEXT}48` }}>
            {spreadIdx + 1} / {maxSpread + 1}
          </span>
          <button onClick={flipForward} disabled={!canGoForward}
            className="flex items-center gap-2 disabled:opacity-20 disabled:cursor-not-allowed transition-colors"
            style={{ color: canGoForward ? ROSE : "#aaa" }}>
            <span className="text-xs tracking-widest uppercase">Dále</span>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
        <p className="text-[10px] tracking-widest mt-2 uppercase select-none text-center"
          style={{ color: `${TEXT}28` }}>
          klikněte na kraj stránky · klikněte na foto pro detail
        </p>
      </div>

      {/* ── MOBILE VIEW ── */}
      <div className="md:hidden flex flex-col" style={{ touchAction: "pan-y", height: "calc(100vh - 64px)", marginTop: "64px" }}
        onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
        <div className="flex-1 min-h-0 flex flex-col px-4 pb-2">
          <div className="relative flex-1 min-h-0">
            <div className="absolute bottom-0 inset-x-6 pointer-events-none" style={{
              height: "16px",
              background: "radial-gradient(ellipse, rgba(0,0,0,0.28) 0%, transparent 70%)",
              transform: "translateY(10px)", zIndex: 0,
            }} />
            <div className="absolute inset-0 shadow-xl overflow-hidden" style={{ zIndex: 1 }}>
              <PageView3 page={pages[mobilePage]} onPhotoClick={handlePhoto} />
            </div>
          </div>
        </div>
        <div className="text-center py-3 select-none">
          <p className="text-xs tabular-nums" style={{ color: `${TEXT}45` }}>
            {mobilePage + 1} / {pages.length}
          </p>
          <p className="text-[10px] tracking-widest mt-1 uppercase" style={{ color: `${TEXT}25` }}>
            přejeďte pro otočení stránky
          </p>
        </div>
      </div>

      {/* GIFT THANKS */}
      <div className="max-w-2xl mx-auto px-5 py-14 w-full">
        <div className="flex items-center gap-5 mb-8">
          <div className="h-px flex-1" style={{ backgroundColor: `${ROSE}30` }} />
          <p className="text-[9px] tracking-[0.45em] uppercase"
            style={{ color: `${ROSE}90`, fontFamily: "var(--font-lato)" }}>
            Poděkování za dary
          </p>
          <div className="h-px flex-1" style={{ backgroundColor: `${ROSE}30` }} />
        </div>
        <GiftThanks weddingId={info.weddingId} weddingSlug={info.weddingSlug} apiUrl={info.apiUrl} defaultText={info.thanksforgifts} accentColor={ROSE} textColor={TEXT} />
      </div>

      <GuestBook weddingId={info.weddingId} apiUrl={info.apiUrl} variant="light" accentColor={ROSE} sectionBg="#f0e8de" cardsPerRow={4} />

      {lightboxIdx !== null && (
        <Lightbox photos={galleryPhotos(allPhotos, info.live)} currentIndex={lightboxIdx}
          onClose={() => setLightboxIdx(null)} onNavigate={setLightboxIdx} />
      )}
    </div>
  );
}

export function BookTheme3({ chapters, wedding, apiUrl }: FlexibleThemeProps) {
  return (
    <ThemeInfoProvider value={themeInfo(wedding, apiUrl, "demo-kniha-3")}>
      <BookTheme3View chapters={chapters} />
    </ThemeInfoProvider>
  );
}
