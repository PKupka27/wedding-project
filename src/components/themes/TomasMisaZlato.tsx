"use client";
/**
 * Tomáš & Míša — "Zlato" theme (100 photos)
 * Espresso + golden amber. Justified rows, gift as featured section.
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
  bg: "#faf6ef",
  primary: "#2c2317",
  accent: "#c9963a",
  light: "#f0e8d5",
  muted: "#9e8a72",
  sectionBg: "#f5edd8",
};

const CISLA = ["", "jedna", "dvě", "tři", "čtyři", "pět", "šest", "sedm", "osm", "devět", "deset"];
/** „šest kapitol“, „dvě kapitoly“, „jedna kapitola“ */
function kapitoly(n: number) {
  const slovo = CISLA[n] ?? String(n);
  return `${slovo} ${n === 1 ? "kapitola" : n >= 2 && n <= 4 ? "kapitoly" : "kapitol"}`;
}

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

function packRows(photos: TmPhoto[], target = 3.0): TmPhoto[][] {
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

function GalleryCell({ photo, flex, height, sizes, onClick }: {
  photo: TmPhoto; flex?: number; height: number; sizes: string; onClick: () => void;
}) {
  const editor = useEditor();
  const Tag = editor ? "div" : "button";
  return (
    <Tag
      className="relative overflow-hidden rounded-sm group focus:outline-none"
      style={{ flex, minWidth: 0, height }}
      {...(!editor && { onClick, "aria-label": "Otevřít fotografii" })}
    >
      <PhotoSlot
        slotId={photo.id}
        defaultSrc={photo.src}
        defaultCrop={parseCrop(photo.objectPosition)}
        portrait={photo.portrait}
        sizes={sizes}
        className={editor ? "" : "object-cover transition-all duration-500 group-hover:scale-[1.04]"}
      />
    </Tag>
  );
}

export function TomasMisaZlato({ chapters, apiUrl, wedding, heroSrc = "/redlichovi-tm/Redlichovi-02711.jpg", heroPosition }: Props) {
  const all = flatAll(chapters);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const editor = useEditor();

  const info = {
    coupleNames:    wedding?.coupleNames     ?? weddingInfoTM.coupleNames,
    date:            wedding?.date             ?? weddingInfoTM.date,
    photographer:    wedding?.photographerName ?? weddingInfoTM.photographer,
    photographerUrl: wedding?.photographerUrl,
    closingQuote:    wedding?.closingQuote     ?? weddingInfoTM.closingQuote,
    thanksforgifts:  wedding?.thanksforgifts   ?? weddingInfoTM.thanksforgifts,
  };
  const weddingId = wedding?.id ?? "tomasmisa-100";
  const likes = usePhotoLikes(apiUrl ? weddingId : `demo-${weddingId}`, apiUrl);

  let globalCounter = 0;

  return (
    <div className="min-h-screen" style={{ backgroundColor: C.bg, fontFamily: "var(--font-raleway)", color: C.primary }}>

      {/* NAV */}
      <nav className="fixed top-0 left-0 right-0 z-50" style={{ backgroundColor: `${C.bg}f0`, backdropFilter: "blur(10px)", borderBottom: `1px solid ${C.accent}30` }}>
        <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between gap-4">
          <span className="text-xs font-semibold tracking-[0.5em] uppercase" style={{ color: C.primary }}>
            {info.coupleNames}
          </span>
          {!apiUrl && <ThemeDropdown currentThemeId="tm-zlato" />}
        </div>
      </nav>

      {/* HERO */}
      <div className="relative h-screen w-full overflow-hidden">
        <Image src={heroSrc} alt={`Svatba ${info.coupleNames}`}
          fill className="object-cover" priority sizes="100vw"
          style={{ objectPosition: heroPosition ?? "50% 20%", filter: "brightness(0.4) sepia(0.2)" }} />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
          <p className="text-[10px] tracking-[0.7em] uppercase mb-8" style={{ color: C.accent }}>{info.date}</p>
          <h1 className="text-6xl md:text-8xl font-light text-white mb-6"
            style={{ fontFamily: "var(--font-playfair)", fontStyle: "italic", textShadow: "0 2px 20px rgba(0,0,0,0.3)" }}>
            {info.coupleNames}
          </h1>
          <svg viewBox="0 0 60 20" className="w-16 my-3 opacity-70">
            <line x1="0" y1="10" x2="24" y2="10" stroke="#c9963a" strokeWidth="0.8" />
            <circle cx="30" cy="10" r="3" fill="#c9963a" />
            <line x1="36" y1="10" x2="60" y2="10" stroke="#c9963a" strokeWidth="0.8" />
          </svg>
          <p className="text-[10px] tracking-[0.45em] uppercase text-white/40 mt-4">
            {all.length} fotografií · {kapitoly(chapters.length)}
          </p>
        </div>
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/40 animate-bounce-slow">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 9l-7 7-7-7" />
          </svg>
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
              <div className="flex items-center justify-center gap-6 mb-12">
                <div className="flex-1 h-px" style={{ background: `linear-gradient(to right, transparent, ${C.accent}50)` }} />
                <div className="text-center px-2">
                  <p className="text-[9px] tracking-[0.5em] uppercase mb-1.5" style={{ color: C.accent }}>{chapter.subtitle}</p>
                  <h2 className="text-2xl font-light" style={{ fontFamily: "var(--font-playfair)", color: C.primary, fontStyle: "italic" }}>
                    {chapter.title}
                  </h2>
                </div>
                <div className="flex-1 h-px" style={{ background: `linear-gradient(to left, transparent, ${C.accent}50)` }} />
              </div>

              {normalPhotos.length > 0 && (
                <>
                  {/* Mobile */}
                  <div className="flex flex-col gap-1.5 md:hidden">
                    {mobileRows(normalPhotos).map((row, rowIdx) => {
                      if (Array.isArray(row)) {
                        return (
                          <div key={rowIdx} className="flex gap-1.5" style={{ height: 300 }}>
                            {row.map((photo) => {
                              const gi = photoIndexMap.get(photo.id) ?? 0;
                              return <GalleryCell key={photo.id} photo={photo} flex={1} height={300} sizes="50vw" onClick={() => !editor && setLightboxIndex(gi)} />;
                            })}
                          </div>
                        );
                      }
                      const gi = photoIndexMap.get(row.id) ?? 0;
                      return <GalleryCell key={rowIdx} photo={row} height={row.portrait ? 300 : 210} sizes="100vw" onClick={() => !editor && setLightboxIndex(gi)} />;
                    })}
                  </div>
                  {/* Desktop */}
                  <div className="hidden md:flex flex-col gap-2">
                    {packRows(normalPhotos).map((rowPhotos, rowIdx) => {
                      const solo = rowPhotos.length === 1;
                      const ROW_H = solo ? (rowPhotos[0].portrait ? 500 : 420) : 280;
                      return (
                        <div key={rowIdx} className="flex gap-2" style={{ height: ROW_H }}>
                          {rowPhotos.map((photo) => {
                            const gi = photoIndexMap.get(photo.id) ?? 0;
                            const flex = photo.portrait ? (2 / 3) : (3 / 2);
                            return <GalleryCell key={photo.id} photo={photo} flex={flex} height={ROW_H} sizes="30vw" onClick={() => !editor && setLightboxIndex(gi)} />;
                          })}
                        </div>
                      );
                    })}
                  </div>
                </>
              )}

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
      <div className="py-16 text-center" style={{ backgroundColor: C.light }}>
        <svg viewBox="0 0 24 24" className="w-6 h-6 mx-auto mb-6" fill={C.accent}>
          <path d="M12 21.593c-5.63-5.539-11-10.297-11-14.402 0-3.791 3.068-5.191 5.281-5.191 1.312 0 4.151.501 5.719 4.457 1.59-3.968 4.464-4.447 5.726-4.447 2.54 0 5.274 1.621 5.274 5.181 0 4.069-5.136 8.625-11 14.402z" />
        </svg>
        <p className="text-3xl font-light italic mb-3" style={{ fontFamily: "var(--font-playfair)", color: C.primary }}>
          &ldquo;{info.closingQuote}&rdquo;
        </p>
        <p className="text-[10px] tracking-[0.45em] uppercase mt-5" style={{ color: C.muted }}>
          {info.coupleNames} · {info.date}
        </p>
        <p className="text-[10px] tracking-[0.3em] uppercase mt-1" style={{ color: C.muted, opacity: 0.5 }}>
          {info.photographerUrl
            ? <a href={`https://${info.photographerUrl.replace(/^https?:\/\//, "")}`} target="_blank" rel="noopener noreferrer" style={{ color: "inherit", textDecoration: "none" }}>{info.photographer}</a>
            : info.photographer}
        </p>
      </div>

      <GuestBook
        weddingId={apiUrl ? weddingId : "demo-tm-zlato"}
        apiUrl={apiUrl}
        variant="light"
        accentColor={C.accent}
        sectionBg={C.sectionBg}
        cardsPerRow={4}
      />

      <footer className="py-8 text-center border-t" style={{ borderColor: `${C.primary}10` }}>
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
