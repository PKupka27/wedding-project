"use client";
/**
 * Editorial theme — 40 photos.
 * Stark white background, bold typography, coral accent (#E0522A).
 * Each chapter uses CSS columns masonry so mixed portrait/landscape photos
 * fit naturally without layout jumps.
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


const ACCENT = "#E0522A";

function flatPhotos(chapters: FlexibleThemeProps["chapters"]): Photo[] {
  return chapters.flatMap((c) => c.photos);
}

// Chapter column counts alternate for visual variety
const COLS = [3, 2, 3, 2, 3] as const;

export function EditorialTheme({ chapters, wedding, apiUrl, heroSrc, heroPosition }: FlexibleThemeProps) {
  const info = themeInfo(wedding, apiUrl, "demo-editorial");
  const all = flatPhotos(chapters);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  let globalIndex = 0;

  return (
    <div
      className="min-h-screen bg-white text-[#111111]"
      style={{ fontFamily: "var(--font-dm-sans)" }}
    >

      {/* ── NAV ──────────────────────────────────────────────────────────── */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-sm border-b border-black/8">
        <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between gap-4">
          <Link href={info.live ? "#" : "/"} className="text-xs font-bold tracking-[0.3em] uppercase text-black/40 hover:text-black transition-colors">
            ← {info.coupleNames}
          </Link>
          {!info.live && <ThemeDropdown currentThemeId="editorial" />}
        </div>
      </nav>

      {/* ── HERO ─────────────────────────────────────────────────────────── */}
      <div className="relative h-screen w-full overflow-hidden">
        <Image
          src={heroSrc ?? "/redlichovi/Redlichovi-03308.jpg"}
          alt="Hero"
          fill
          className="object-cover brightness-[0.35]"
          priority
          sizes="100vw"
          style={{ objectPosition: heroSrc ? heroPosition ?? "50% 40%" : "50% 35%" }}
        />
        {/* Large typography overlay */}
        <div className="absolute inset-0 flex flex-col justify-end px-8 md:px-16 pb-14 md:pb-20">
          <p
            className="text-xs md:text-sm font-bold tracking-[0.6em] uppercase mb-5 animate-fadeIn"
            style={{ color: ACCENT, animationDelay: "0.1s" }}
          >
            {info.date}
          </p>
          <div className="overflow-hidden">
            <h1
              className="text-[15vw] md:text-[11vw] font-black leading-none text-white animate-fadeInUp"
              style={{ animationDelay: "0.2s" }}
            >
              {info.first.toUpperCase()}
            </h1>
          </div>
          <div className="overflow-hidden">
            <h1
              className="text-[15vw] md:text-[11vw] font-black leading-none animate-fadeInUp"
              style={{ color: ACCENT, animationDelay: "0.35s" }}
            >
              &amp;
            </h1>
          </div>
          <div className="overflow-hidden">
            <h1
              className="text-[15vw] md:text-[11vw] font-black leading-none text-white animate-fadeInUp"
              style={{ animationDelay: "0.5s" }}
            >
              {info.second.toUpperCase()}
            </h1>
          </div>
          <div className="flex items-center gap-4 mt-6 animate-fadeIn" style={{ animationDelay: "0.8s" }}>
            <div className="h-px flex-1 max-w-[80px]" style={{ backgroundColor: ACCENT }} />
            <p className="text-white/40 text-xs tracking-[0.4em] uppercase">
              Editorial
            </p>
          </div>
        </div>
      </div>

      {/* ── CHAPTERS ─────────────────────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-5 md:px-10">
        {chapters.map((chapter, chIdx) => {
          const cols = COLS[chIdx % COLS.length];
          const chapterPhotos = chapter.photos.map((photo) => ({
            photo,
            index: globalIndex++,
          }));

          return (
            <section key={chapter.id} className="pt-24 pb-4">

              {/* ── Chapter header ───────────────────────────────────────── */}
              <div className="mb-12 border-t-2 border-black pt-8 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
                <div>
                  {chapter.subtitle && (
                    <p
                      className="text-xs font-bold tracking-[0.4em] uppercase mb-2"
                      style={{ color: ACCENT }}
                    >
                      {chapter.subtitle}
                    </p>
                  )}
                  <h2 className="text-4xl md:text-6xl font-black uppercase leading-none">
                    {chapter.title}
                  </h2>
                </div>
                <span
                  className="text-[6rem] md:text-[8rem] font-black leading-none tabular-nums select-none"
                  style={{ color: ACCENT, opacity: 0.12 }}
                >
                  {String(chIdx + 1).padStart(2, "0")}
                </span>
              </div>

              {/* ── Masonry columns ──────────────────────────────────────── */}
              {/* Mobile: 1 column */}
              <div className="flex flex-col gap-3 md:hidden">
                {chapterPhotos.map(({ photo, index }, pi) => (
                  <button
                    key={photo.id}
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
                      sizes="100vw"
                    />
                    {(info.live || pi % 5 === 4) && photo.caption && (
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent px-3 py-3 pointer-events-none">
                        <p className="text-white text-xs uppercase tracking-widest font-medium leading-snug">{photo.caption}</p>
                      </div>
                    )}
                  </button>
                ))}
              </div>

              {/* Desktop: CSS columns masonry */}
              <div
                className="hidden md:block"
                style={{ columns: cols, columnGap: "12px" }}
              >
                {chapterPhotos.map(({ photo, index }, pi) => (
                  <div
                    key={photo.id}
                    className="break-inside-avoid mb-3 overflow-hidden group relative cursor-pointer"
                    onClick={() => setLightboxIndex(index)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === "Enter" && setLightboxIndex(index)}
                    aria-label={photo.caption ?? "Open photo"}
                  >
                    <div className="relative w-full" style={{ aspectRatio: photo.portrait ? "2/3" : "3/2" }}>
                      <Image
                        src={photo.src}
                        alt={photo.caption ?? "Wedding photo"}
                        fill
                        className="object-cover transition-transform duration-700 group-hover:scale-[1.02]"
                        style={{ objectPosition: photo.objectPosition ?? "center" }}
                        sizes="(max-width: 1280px) 50vw, 33vw"
                      />
                      {/* Hover accent line at bottom */}
                      <div
                        className="absolute bottom-0 left-0 h-1 w-0 group-hover:w-full transition-all duration-500"
                        style={{ backgroundColor: ACCENT }}
                      />
                    </div>
                    {(info.live || pi % 5 === 4) && photo.caption && (
                      <p className="text-[11px] uppercase tracking-widest font-bold text-black/40 mt-2 mb-1 leading-tight px-0.5">
                        {photo.caption}
                      </p>
                    )}
                  </div>
                ))}
              </div>

            </section>
          );
        })}
      </div>

      <GuestBook weddingId={info.weddingId} apiUrl={info.apiUrl} variant="light" accentColor="#E0522A" cardsPerRow={4} />

      {/* ── CLOSING STRIP ────────────────────────────────────────────────── */}
      <div className="mt-20 py-20 text-center" style={{ backgroundColor: "#111111" }}>
        <p
          className="text-4xl md:text-6xl font-black text-white uppercase tracking-tight mb-4"
        >
          {info.coupleNames}
        </p>
        <div className="w-12 h-1 mx-auto mb-6" style={{ backgroundColor: ACCENT }} />
        <p className="text-xs font-bold tracking-[0.5em] uppercase" style={{ color: ACCENT }}>
          {info.date} · {info.photographerUrl ? (
            <a href={`https://${info.photographerUrl.replace(/^https?:\/\//, "")}`} target="_blank" rel="noopener noreferrer" className="hover:underline">{info.photographer}</a>
          ) : info.photographer}
        </p>
      </div>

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
