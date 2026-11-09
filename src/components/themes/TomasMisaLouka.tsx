"use client";
/**
 * Tomáš & Míša — "Louka" theme (50 photos)
 * Forest green + terracotta. Uniform 3-column square grid.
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
import { useEditor } from "@/components/editor/EditorContext";
import type { PhotoCrop } from "@/types/editor";

const C = {
  bg: "#f2f5ee",
  primary: "#2d4a32",
  accent: "#c4622d",
  muted: "#8fa890",
  sectionBg: "#eef2ea",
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

function trimToGrid(photos: TmPhoto[], cols: number): TmPhoto[] {
  const rem = photos.length % cols;
  return rem === 0 ? photos : photos.slice(0, photos.length - rem);
}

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

function parseCrop(op?: string): PhotoCrop {
  if (!op || op === "center") return { x: 50, y: 50, scale: 1.0 };
  if (op === "top")    return { x: 50, y:   0, scale: 1.0 };
  if (op === "bottom") return { x: 50, y: 100, scale: 1.0 };
  const m = op.match(/^(\d+(?:\.\d+)?)%\s+(\d+(?:\.\d+)?)%$/);
  if (m) return { x: parseFloat(m[1]), y: parseFloat(m[2]), scale: 1.0 };
  return { x: 50, y: 50, scale: 1.0 };
}

function GalleryCell({ photo, height, sizes, onClick, style }: {
  photo: TmPhoto; height?: number; sizes: string; onClick: () => void; style?: React.CSSProperties;
}) {
  const editor = useEditor();
  const Tag = editor ? "div" : "button";
  return (
    <Tag
      className="relative overflow-hidden rounded-lg group focus:outline-none"
      style={{ height, ...style }}
      {...(!editor && { onClick, "aria-label": "Otevřít fotografii" })}
    >
      <PhotoSlot
        slotId={photo.id}
        defaultSrc={photo.src}
        defaultCrop={parseCrop(photo.objectPosition)}
        portrait={photo.portrait}
        sizes={sizes}
        className={editor ? "" : "object-cover transition-transform duration-500 group-hover:scale-105"}
      />
    </Tag>
  );
}

export function TomasMisaLouka({ chapters, apiUrl, wedding, heroSrc = "/redlichovi-tm/Redlichovi-04907.jpg", heroPosition }: Props) {
  const all = flatAll(chapters);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const editor = useEditor();

  const info = {
    coupleNames:    wedding?.coupleNames     ?? weddingInfoTM.coupleNames,
    date:           wedding?.date            ?? weddingInfoTM.date,
    photographer:    wedding?.photographerName ?? weddingInfoTM.photographer,
    photographerUrl: wedding?.photographerUrl,
    closingQuote:    wedding?.closingQuote     ?? weddingInfoTM.closingQuote,
    thanksforgifts:  wedding?.thanksforgifts   ?? weddingInfoTM.thanksforgifts,
  };
  const weddingId = wedding?.id ?? "tomasmisa-50";
  const likes = usePhotoLikes(apiUrl ? weddingId : `demo-${weddingId}`, apiUrl);

  let globalCounter = 0;

  return (
    <div className="min-h-screen" style={{ backgroundColor: C.bg, fontFamily: "var(--font-raleway)", color: C.primary }}>

      {/* NAV */}
      <nav className="fixed top-0 left-0 right-0 z-50" style={{ backgroundColor: `${C.bg}ee`, backdropFilter: "blur(8px)", borderBottom: `1px solid ${C.primary}18` }}>
        <div className="max-w-6xl mx-auto px-5 py-3 flex items-center justify-between">
          <span className="text-xs font-bold tracking-[0.35em] uppercase" style={{ color: C.primary }}>{info.coupleNames}</span>
          {!apiUrl && <ThemeDropdown currentThemeId="tm-louka" />}
        </div>
      </nav>

      {/* HERO */}
      <div className="relative h-screen w-full overflow-hidden">
        <Image src={heroSrc} alt={`Svatba ${info.coupleNames}`}
          fill className="object-cover" priority sizes="100vw"
          style={{ objectPosition: heroPosition ?? "50% 30%", filter: "brightness(0.55) saturate(0.9)" }} />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-white px-6">
          <div className="w-12 h-px mb-8" style={{ backgroundColor: C.accent, opacity: 0.8 }} />
          <p className="text-[11px] tracking-[0.6em] uppercase mb-5" style={{ color: "#d4f0d4" }}>{info.date}</p>
          <h1 className="text-5xl md:text-7xl font-light mb-4" style={{ fontFamily: "var(--font-playfair)", fontStyle: "italic" }}>
            {info.coupleNames}
          </h1>
          <div className="w-12 h-px my-5" style={{ backgroundColor: C.accent }} />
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
          const giftPhoto = chapter.photos.find((p) => p.isGift);
          const normalPhotos = chapter.photos.filter((p) => !p.isGift);

          const photoIndexMap = new Map<string, number>();
          chapter.photos.forEach((p) => { photoIndexMap.set(p.id, globalCounter++); });
          const giftGlobalIndex = giftPhoto ? (photoIndexMap.get(giftPhoto.id) ?? 0) : 0;

          const COLS = 3;
          const gridPhotos = trimToGrid(normalPhotos, COLS);

          return (
            <section key={chapter.id} className="mb-20">
              {/* Chapter header */}
              <div className="flex items-center gap-4 mb-10">
                <div className="w-2 h-8 rounded-full" style={{ backgroundColor: C.accent }} />
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.4em] uppercase mb-0.5" style={{ color: C.muted }}>{chapter.subtitle}</p>
                  <h2 className="text-xl font-bold tracking-wide" style={{ color: C.primary }}>{chapter.title}</h2>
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
                          return <GalleryCell key={photo.id} photo={photo} height={280} sizes="50vw" style={{ flex: 1 }} onClick={() => !editor && setLightboxIndex(gi)} />;
                        })}
                      </div>
                    );
                  }
                  const gi = photoIndexMap.get(row.id) ?? 0;
                  return <GalleryCell key={rowIdx} photo={row} height={row.portrait ? 280 : 200} sizes="100vw" onClick={() => !editor && setLightboxIndex(gi)} />;
                })}
              </div>

              {/* Desktop: 3-col square grid */}
              <div className="hidden md:grid md:grid-cols-3 gap-4">
                {gridPhotos.map((photo) => {
                  const gi = photoIndexMap.get(photo.id) ?? 0;
                  const Tag = editor ? "div" : "button";
                  return (
                    <Tag
                      key={photo.id}
                      className="relative w-full overflow-hidden rounded-lg focus:outline-none group"
                      style={{ aspectRatio: "1 / 1" }}
                      {...(!editor && { onClick: () => setLightboxIndex(gi), "aria-label": "Otevřít fotografii" })}
                    >
                      <PhotoSlot
                        slotId={photo.id}
                        defaultSrc={photo.src}
                        defaultCrop={parseCrop(photo.objectPosition)}
                        portrait={photo.portrait}
                        sizes="(max-width:768px) 50vw, 33vw"
                        className={editor ? "" : "object-cover transition-transform duration-500 group-hover:scale-105"}
                      />
                    </Tag>
                  );
                })}
              </div>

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
          {info.photographerUrl
            ? <a href={`https://${info.photographerUrl.replace(/^https?:\/\//, "")}`} target="_blank" rel="noopener noreferrer" style={{ color: "inherit", textDecoration: "none" }}>{info.photographer}</a>
            : info.photographer}
        </p>
      </div>

      <GuestBook
        weddingId={apiUrl ? weddingId : "demo-tm-louka"}
        apiUrl={apiUrl}
        variant="light"
        accentColor={C.accent}
        sectionBg={C.sectionBg}
        cardsPerRow={4}
      />

      <footer className="py-8 text-center" style={{ borderTop: `1px solid ${C.primary}12` }}>
        <p className="text-xs tracking-widest uppercase" style={{ color: C.muted, opacity: 0.5 }}>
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
