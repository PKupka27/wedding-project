"use client";
/**
 * Redlichovi — Editorial theme (200 photos showcase)
 * White bg, bold typography, coral accent. CSS columns masonry layout.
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

type Props = Omit<ThemeProps, "chapters"> & { chapters: AlbumChapter[] };

const ACCENT = "#E0522A";

function flatPhotos(chapters: AlbumChapter[]): Photo[] {
  return chapters.flatMap((c) => c.photos);
}

// Column counts per chapter (alternating 3 / 2 for variety)
const COLS = [3, 2, 3, 2, 3];

export function RedlichoviEditorial({ chapters, wedding, apiUrl, heroSrc, heroPosition }: Props) {
  const info = themeInfo(wedding, apiUrl, "redlichovi-200", weddingInfoPB);
  const all = flatPhotos(chapters);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  let globalIndex = 0;

  return (
    <div className="min-h-screen bg-white text-[#111111]" style={{ fontFamily: "var(--font-dm-sans)" }}>

      {/* NAV */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-sm border-b border-black/8">
        <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between gap-4">
          <span className="text-xs font-bold tracking-[0.3em] uppercase text-black/40">
            {info.coupleNames}
          </span>
          <span className="text-[10px] tracking-[0.4em] uppercase hidden sm:block" style={{ color: ACCENT }}>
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
          className="object-cover brightness-[0.35]"
          priority
          sizes="100vw"
          style={{ objectPosition: heroSrc ? heroPosition ?? "50% 40%" : "50% 30%" }}
        />
        <div className="absolute inset-0 flex flex-col justify-end px-8 md:px-16 pb-14 md:pb-20">
          <p
            className="text-xs md:text-sm font-bold tracking-[0.6em] uppercase mb-5 animate-fadeIn"
            style={{ color: ACCENT, animationDelay: "0.1s" }}
          >
            {info.date}
          </p>
          <div className="overflow-hidden">
            <h1
              className="text-[14vw] md:text-[10vw] font-black leading-none text-white animate-fadeInUp"
              style={{ animationDelay: "0.2s" }}
            >
              {info.first.toUpperCase()}
            </h1>
          </div>
          <div className="overflow-hidden">
            <h1
              className="text-[14vw] md:text-[10vw] font-black leading-none animate-fadeInUp"
              style={{ color: ACCENT, animationDelay: "0.35s" }}
            >
              &amp; {info.second.toUpperCase()}
            </h1>
          </div>
          <p
            className="text-xs tracking-[0.4em] uppercase text-white/45 mt-6 animate-fadeIn"
            style={{ animationDelay: "0.6s" }}
          >
            {all.length} fotografií · {info.photographerUrl ? (
            <a href={`https://${info.photographerUrl.replace(/^https?:\/\//, "")}`} target="_blank" rel="noopener noreferrer" className="hover:underline">{info.photographer}</a>
          ) : info.photographer}
          </p>
        </div>
        <div className="absolute bottom-8 right-8 text-white/30 animate-bounce-slow">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>

      {/* CHAPTERS */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 pt-20 pb-16">
        {chapters.map((chapter, chIdx) => {
          const cols = COLS[chIdx % COLS.length];
          const chapterPhotos = chapter.photos.map((photo) => ({ photo, gIdx: globalIndex++ }));

          return (
            <section key={chapter.id} className="mb-24">
              {/* Chapter header */}
              <div className={`flex items-end gap-5 mb-10 pb-5 border-b-2`} style={{ borderColor: ACCENT }}>
                <div
                  className="text-[70px] md:text-[90px] font-black leading-none select-none"
                  style={{ color: `${ACCENT}18`, lineHeight: 1 }}
                >
                  {String(chIdx + 1).padStart(2, "0")}
                </div>
                <div className="pb-2">
                  <p className="text-[10px] font-bold tracking-[0.45em] uppercase text-black/30 mb-1">
                    {chapter.subtitle}
                  </p>
                  <h2 className="text-2xl md:text-3xl font-black uppercase tracking-tight leading-none">
                    {chapter.title}
                  </h2>
                </div>
                <div className="ml-auto pb-2">
                  <span className="text-xs tracking-[0.3em] text-black/30 uppercase">
                    {chapter.photos.length} foto
                  </span>
                </div>
              </div>

              {/* Masonry via CSS columns — mobile single, desktop multi */}
              <div className="md:hidden flex flex-col gap-3">
                {chapterPhotos.map(({ photo, gIdx }) => (
                  <button
                    key={photo.id}
                    className="relative w-full overflow-hidden group cursor-pointer"
                    style={{ aspectRatio: photo.portrait ? "2/3" : "3/2" }}
                    onClick={() => setLightboxIndex(gIdx)}
                    aria-label={photo.caption ?? "Otevřít fotografii"}
                  >
                    <Image src={photo.src} alt={photo.caption ?? "Svatební fotografie"} fill
                      className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                      style={{ objectPosition: photo.objectPosition ?? "center" }} sizes="100vw" />
                    {photo.caption && (
                      <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/60 to-transparent p-3">
                        <p className="text-white text-xs italic">{photo.caption}</p>
                      </div>
                    )}
                  </button>
                ))}
              </div>

              {/* Desktop columns (CSS masonry) */}
              <div
                className="hidden md:block"
                style={{ columnCount: cols, columnGap: "12px" }}
              >
                {chapterPhotos.map(({ photo, gIdx }) => (
                  <button
                    key={photo.id}
                    className="relative w-full overflow-hidden group cursor-pointer mb-3 block"
                    style={{
                      breakInside: "avoid",
                      aspectRatio: photo.portrait ? "2/3" : "3/2",
                    }}
                    onClick={() => setLightboxIndex(gIdx)}
                    aria-label={photo.caption ?? "Otevřít fotografii"}
                  >
                    <Image src={photo.src} alt={photo.caption ?? "Svatební fotografie"} fill
                      className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                      style={{ objectPosition: photo.objectPosition ?? "center" }}
                      sizes={`${Math.round(100 / cols)}vw`} />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/15 transition-colors duration-300" />
                    {photo.caption && (
                      <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/60 to-transparent p-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <p className="text-white text-xs italic">{photo.caption}</p>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </section>
          );
        })}
      </div>

      {/* CLOSING */}
      <div className="py-20 text-center border-t-4" style={{ borderColor: ACCENT }}>
        <p className="text-4xl md:text-6xl font-black uppercase tracking-tight">
          {info.first.toUpperCase()}
        </p>
        <p className="text-4xl md:text-6xl font-black uppercase tracking-tight" style={{ color: ACCENT }}>
          &amp; {info.second.toUpperCase()}
        </p>
        <p className="text-xs tracking-[0.4em] uppercase text-black/30 mt-6">{info.date}</p>
        <p className="text-xs tracking-[0.3em] uppercase text-black/20 mt-1">{info.photographerUrl ? (
            <a href={`https://${info.photographerUrl.replace(/^https?:\/\//, "")}`} target="_blank" rel="noopener noreferrer" className="hover:underline">{info.photographer}</a>
          ) : info.photographer}</p>
      </div>

      {/* GUESTBOOK */}
      <GuestBook weddingId={info.weddingId} apiUrl={info.apiUrl} variant="light" />

      {/* FOOTER — značka platformy vždy viditelná (akvizice) */}
      <footer className="py-8 text-center border-t border-black/10">
        <p className="text-xs font-bold tracking-[0.4em] uppercase text-black/20">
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
