"use client";
/**
 * Kniha 2 — decorated book variant.
 * Same flip-book mechanic as BookTheme but pages have:
 *   • SVG corner ornaments on every page
 *   • Ornamental divider between photo rows
 *   • Decorative cover with frame
 *   • Terracotta/rose accent instead of amber
 */

import { useState, useMemo, useCallback, useRef } from "react";
import { Chapter, Photo, weddingInfo } from "@/data/photos";
import { ThemeDropdown } from "@/components/ThemeDropdown";
import { GuestBook } from "@/components/GuestBook";
import { Lightbox } from "@/components/Lightbox";
import { PhotoSlot } from "@/components/editor/PhotoSlot";
import { useEditor } from "@/components/editor/EditorContext";
import type { PhotoCrop } from "@/types/editor";

type Props = { chapters: Chapter[] };

const PAGE_BG  = "#fef8f3";
const ACC      = "#9b6059"; // warm terracotta
const BOOK_BG  = "#1a1008"; // very dark mahogany

type BookPage =
  | { kind: "cover" }
  | { kind: "photos"; photos: Photo[]; photoStart: number }
  | { kind: "end" }
  | undefined;

function buildPages(chapters: Chapter[]): BookPage[] {
  const allPhotos = chapters.flatMap((ch) => ch.photos);
  const pages: BookPage[] = [{ kind: "cover" }];
  let photoStart = 0;
  for (let i = 0; i < allPhotos.length; i += 5) {
    pages.push({ kind: "photos", photos: allPhotos.slice(i, i + 5), photoStart });
    photoStart += Math.min(5, allPhotos.length - i);
  }
  pages.push({ kind: "end" });
  return pages;
}

function parseCrop(op?: string): PhotoCrop {
  if (!op || op === "center") return { x: 50, y: 50, scale: 1.0 };
  if (op === "top")    return { x: 50, y:   0, scale: 1.0 };
  if (op === "bottom") return { x: 50, y: 100, scale: 1.0 };
  if (op === "left")   return { x:  0, y:  50, scale: 1.0 };
  if (op === "right")  return { x: 100, y: 50, scale: 1.0 };
  const m = op.match(/^(\d+(?:\.\d+)?)%\s+(\d+(?:\.\d+)?)%$/);
  if (m) return { x: parseFloat(m[1]), y: parseFloat(m[2]), scale: 1.0 };
  return { x: 50, y: 50, scale: 1.0 };
}

// ── Decorative elements ───────────────────────────────────────────────────────

/** Elegant corner flourish — rotate per corner via className */
function Corner({ className }: { className?: string }) {
  return (
    <svg className={`absolute w-7 h-7 pointer-events-none ${className ?? ""}`}
      viewBox="0 0 28 28" fill="none">
      <path d="M3 25 Q3 3 25 3" stroke={ACC} strokeWidth="0.8" opacity="0.35" />
      <circle cx="4.5" cy="23" r="1.2" fill={ACC} opacity="0.3" />
      <circle cx="23" cy="4.5" r="1.2" fill={ACC} opacity="0.3" />
      <circle cx="13" cy="14" r="0.8" fill={ACC} opacity="0.2" />
    </svg>
  );
}

/** Thin horizontal ornament between photo rows */
function PageDivider() {
  return (
    <div className="flex items-center justify-center" style={{ height: 10 }}>
      <svg viewBox="0 0 160 10" width="100%" height="10" preserveAspectRatio="xMidYMid meet" fill="none">
        <line x1="0" y1="5" x2="60" y2="5" stroke={ACC} strokeWidth="0.5" opacity="0.3" />
        <rect x="66" y="2" width="6" height="6" fill={ACC} opacity="0.3"
          transform="rotate(45 69 5)" />
        <circle cx="80" cy="5" r="1.8" fill={ACC} opacity="0.4" />
        <rect x="88" y="2" width="6" height="6" fill={ACC} opacity="0.3"
          transform="rotate(45 91 5)" />
        <line x1="100" y1="5" x2="160" y2="5" stroke={ACC} strokeWidth="0.5" opacity="0.3" />
      </svg>
    </div>
  );
}

// ── PhotoGrid (same layout as BookTheme) ─────────────────────────────────────

function PhotoGrid({
  photos,
  photoStart,
  onPhotoClick,
}: {
  photos: Photo[];
  photoStart: number;
  onPhotoClick: (idx: number) => void;
}) {
  const editor = useEditor();
  const n = photos.length;

  function Cell({ photo, globalIdx, style, className, sizes }: {
    photo: Photo; globalIdx: number; style?: React.CSSProperties;
    className: string; sizes: string;
  }) {
    const Tag = editor ? "div" : "button";
    return (
      <Tag type={editor ? undefined : "button"}
        className={`relative overflow-hidden group focus:outline-none ${className}`}
        style={style}
        {...(!editor && { onClick: () => onPhotoClick(globalIdx) })}>
        <PhotoSlot
          slotId={photo.id}
          defaultSrc={photo.src}
          defaultCrop={parseCrop(photo.objectPosition)}
          portrait={photo.portrait}
          sizes={sizes}
          className={editor ? "" : "object-cover group-hover:scale-105 transition-transform duration-300"}
        />
      </Tag>
    );
  }

  if (n >= 5) {
    return (
      <div className="flex flex-col w-full h-full min-h-0" style={{ gap: 0 }}>
        <div className="flex flex-[3] min-h-0" style={{ gap: 2 }}>
          <Cell photo={photos[0]} globalIdx={photoStart} className="relative flex-[3] min-w-0" sizes="200px" />
          <Cell photo={photos[1]} globalIdx={photoStart + 1} className="relative flex-[2] min-w-0" sizes="150px" />
        </div>
        <PageDivider />
        <div className="flex flex-[2] min-h-0" style={{ gap: 2 }}>
          {photos.slice(2, 5).map((p, i) => (
            <Cell key={p.id} photo={p} globalIdx={photoStart + 2 + i} className="relative flex-1 min-w-0" sizes="120px" />
          ))}
        </div>
      </div>
    );
  }

  if (n === 4) {
    return (
      <div className="flex flex-col w-full h-full min-h-0" style={{ gap: 0 }}>
        <div className="flex flex-[3] min-h-0" style={{ gap: 2 }}>
          <Cell photo={photos[0]} globalIdx={photoStart} className="relative flex-[2] min-w-0" sizes="180px" />
          <div className="flex flex-col flex-[1]" style={{ gap: 2 }}>
            <Cell photo={photos[1]} globalIdx={photoStart + 1} className="relative flex-1" sizes="100px" />
            <Cell photo={photos[2]} globalIdx={photoStart + 2} className="relative flex-1" sizes="100px" />
          </div>
        </div>
        <PageDivider />
        <Cell photo={photos[3]} globalIdx={photoStart + 3} className="relative flex-[2] min-h-0" sizes="280px" />
      </div>
    );
  }

  return (
    <div className="flex w-full h-full min-h-0" style={{ gap: 2 }}>
      {photos.map((p, i) => (
        <Cell key={p.id} photo={p} globalIdx={photoStart + i} className="relative flex-1 min-h-0" sizes="200px" />
      ))}
    </div>
  );
}

// ── PageView ─────────────────────────────────────────────────────────────────

function PageView({ page, pageNumber, onPhotoClick }: {
  page: BookPage; pageNumber: number; onPhotoClick: (idx: number) => void;
}) {
  if (!page) return <div className="w-full h-full" style={{ backgroundColor: PAGE_BG }} />;

  if (page.kind === "cover") {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center text-center px-8 relative select-none"
        style={{ backgroundColor: PAGE_BG }}>
        {/* Corner ornaments */}
        <Corner className="top-3 left-3" />
        <Corner className="top-3 right-3 rotate-90" />
        <Corner className="bottom-3 right-3 rotate-180" />
        <Corner className="bottom-3 left-3 -rotate-90" />
        {/* Outer frame */}
        <div className="absolute inset-[14px] border pointer-events-none" style={{ borderColor: ACC + "22" }} />
        {/* Content */}
        <svg viewBox="0 0 120 12" className="mb-5" width="80" height="8" fill="none">
          <line x1="0" y1="6" x2="50" y2="6" stroke={ACC} strokeWidth="0.7" opacity="0.4" />
          <circle cx="60" cy="6" r="4" fill={ACC} opacity="0.35" />
          <line x1="70" y1="6" x2="120" y2="6" stroke={ACC} strokeWidth="0.7" opacity="0.4" />
        </svg>
        <p className="text-[9px] tracking-[0.45em] uppercase mb-4" style={{ color: ACC, fontFamily: "var(--font-lato)" }}>
          Svatební fotokniha
        </p>
        <h1 className="text-3xl leading-tight mb-2" style={{ fontFamily: "var(--font-playfair)", color: "#2a1a14" }}>
          {weddingInfo.coupleNames}
        </h1>
        <p className="text-[10px] tracking-widest mt-1" style={{ color: "#6a4a40", fontFamily: "var(--font-lato)" }}>
          {weddingInfo.date}
        </p>
        <svg viewBox="0 0 120 12" className="mt-5" width="80" height="8" fill="none">
          <line x1="0" y1="6" x2="50" y2="6" stroke={ACC} strokeWidth="0.7" opacity="0.4" />
          <circle cx="60" cy="6" r="4" fill={ACC} opacity="0.35" />
          <line x1="70" y1="6" x2="120" y2="6" stroke={ACC} strokeWidth="0.7" opacity="0.4" />
        </svg>
      </div>
    );
  }

  if (page.kind === "end") {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center text-center px-8 relative select-none"
        style={{ backgroundColor: PAGE_BG }}>
        <Corner className="top-3 left-3" />
        <Corner className="top-3 right-3 rotate-90" />
        <Corner className="bottom-3 right-3 rotate-180" />
        <Corner className="bottom-3 left-3 -rotate-90" />
        <div className="absolute inset-[14px] border pointer-events-none" style={{ borderColor: ACC + "22" }} />
        <p className="text-xl italic leading-relaxed" style={{ fontFamily: "var(--font-playfair)", color: "#4a2820" }}>
          &ldquo;{weddingInfo.closingQuote}&rdquo;
        </p>
        <PageDivider />
        <p className="text-[9px] tracking-widest uppercase mt-2" style={{ color: ACC + "bb", fontFamily: "var(--font-lato)" }}>
          {weddingInfo.photographer}
        </p>
      </div>
    );
  }

  // Photo page
  return (
    <div className="w-full h-full flex flex-col relative" style={{ backgroundColor: PAGE_BG, padding: "10px 10px 6px" }}>
      <Corner className="top-2 left-2" />
      <Corner className="top-2 right-2 rotate-90" />
      <Corner className="bottom-4 right-2 rotate-180" />
      <Corner className="bottom-4 left-2 -rotate-90" />
      <div className="flex-1 min-h-0">
        <PhotoGrid photos={page.photos} photoStart={page.photoStart} onPhotoClick={onPhotoClick} />
      </div>
      <p className="text-right text-[9px] mt-1.5 select-none tabular-nums"
        style={{ color: ACC + "55", fontFamily: "var(--font-lato)" }}>
        {pageNumber}
      </p>
    </div>
  );
}

// ── BookTheme2 ────────────────────────────────────────────────────────────────

const SPINE = 14;

export function BookTheme2({ chapters }: Props) {
  const pages    = useMemo(() => buildPages(chapters), [chapters]);
  const allPhotos = useMemo(() => chapters.flatMap((ch) => ch.photos), [chapters]);

  const maxSpread = Math.ceil((pages.length - 1) / 2);
  const [spreadIdx, setSpreadIdx]   = useState(0);
  const [flipping,  setFlipping]    = useState<"forward" | "backward" | null>(null);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const [mobilePage, setMobilePage] = useState(0);
  const touchStartX = useRef<number | null>(null);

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

  const handlePhoto = useCallback((idx: number) => setLightboxIdx(idx), []);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  }, []);
  const handleTouchEnd = useCallback((e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) < 40) return;
    if (dx < 0 && mobilePage < pages.length - 1) setMobilePage((p) => p + 1);
    if (dx > 0 && mobilePage > 0) setMobilePage((p) => p - 1);
  }, [mobilePage, pages.length]);

  const leftPage:  BookPage = spreadIdx > 0 ? pages[spreadIdx * 2 - 1] : undefined;
  const rightPage: BookPage = pages[spreadIdx * 2];
  const nextVerso: BookPage = pages[spreadIdx * 2 + 1];
  const nextRecto: BookPage = pages[spreadIdx * 2 + 2];
  const prevRecto: BookPage = spreadIdx > 0 ? pages[spreadIdx * 2 - 2] : undefined;
  const prevVerso: BookPage = spreadIdx >= 2 ? pages[spreadIdx * 2 - 3] : undefined;

  const halfWidth = `calc(50% - ${SPINE / 2}px)`;

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: BOOK_BG, fontFamily: "var(--font-lato)" }}>

      {/* NAV */}
      <nav className="fixed top-0 inset-x-0 z-50 backdrop-blur-sm border-b border-stone-700/50"
        style={{ backgroundColor: BOOK_BG + "f8" }}>
        <div className="max-w-5xl mx-auto px-5 py-3 flex items-center justify-between gap-4">
          <span className="text-lg text-stone-200 tracking-wide" style={{ fontFamily: "var(--font-playfair)" }}>
            {weddingInfo.coupleNames}
          </span>
          <ThemeDropdown currentThemeId="kniha-2" variant="dark" />
        </div>
      </nav>

      {/* ── DESKTOP BOOK ── */}
      <div className="flex-1 hidden md:flex flex-col items-center justify-center pt-20 pb-8 px-4">
        <div style={{ perspective: "2500px", width: "min(92vw, 880px)" }}>
          {/* Shadow */}
          <div className="mx-auto" style={{
            width: "96%", height: "18px",
            background: "radial-gradient(ellipse, rgba(0,0,0,0.6) 0%, transparent 70%)",
            marginBottom: "-8px", position: "relative", zIndex: 0,
          }} />

          {/* Book block */}
          <div className="relative flex mx-auto rounded-sm" style={{
            height: "min(62vh, 560px)",
            boxShadow: "0 20px 60px rgba(0,0,0,0.75), 0 4px 16px rgba(0,0,0,0.5)",
            transformStyle: "preserve-3d",
          }}>
            {/* Page-stack edge */}
            <div className="absolute rounded-r-sm" style={{ top: "4px", bottom: "4px", right: "-3px", width: "6px", background: "#e0d8cc", zIndex: 0 }} />
            <div className="absolute rounded-r-sm" style={{ top: "6px", bottom: "6px", right: "-5px", width: "5px", background: "#d0c8bc", zIndex: 0 }} />

            {/* LEFT PANEL */}
            <div className="relative overflow-hidden rounded-l-sm" style={{ width: halfWidth, zIndex: 1 }}>
              {flipping === "backward"
                ? <PageView page={prevVerso} pageNumber={spreadIdx * 2 - 3} onPhotoClick={() => {}} />
                : <PageView page={leftPage}  pageNumber={spreadIdx * 2 - 1} onPhotoClick={handlePhoto} />}
              <div className="absolute inset-y-0 right-0 w-10 pointer-events-none"
                style={{ background: "linear-gradient(to left, rgba(0,0,0,0.14) 0%, transparent 100%)" }} />
            </div>

            {/* SPINE */}
            <div className="relative flex-none" style={{
              width: `${SPINE}px`, zIndex: 20,
              background: "linear-gradient(to right, #3a2518 0%, #6a4030 35%, #553228 55%, #3a2518 100%)",
              boxShadow: "inset 3px 0 6px rgba(255,255,255,0.04), inset -3px 0 6px rgba(0,0,0,0.4)",
            }} />

            {/* RIGHT PANEL */}
            <div className="relative overflow-hidden rounded-r-sm" style={{ width: halfWidth, zIndex: 1 }}>
              {flipping === "forward"
                ? <PageView page={nextRecto} pageNumber={spreadIdx * 2 + 2} onPhotoClick={() => {}} />
                : <PageView page={rightPage} pageNumber={spreadIdx * 2}     onPhotoClick={handlePhoto} />}
              <div className="absolute inset-y-0 left-0 w-10 pointer-events-none"
                style={{ background: "linear-gradient(to right, rgba(0,0,0,0.14) 0%, transparent 100%)" }} />
            </div>

            {/* LEFT CLICK ZONE */}
            {canGoBack && (
              <button type="button" onClick={flipBackward} aria-label="Předchozí stránka"
                className="absolute top-0 bottom-0 left-0 group flex items-center justify-start pl-2"
                style={{ width: "18%", zIndex: 5, cursor: "w-resize" }}>
                <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-full"
                  style={{ width: "36px", height: "36px", background: "rgba(0,0,0,0.3)", backdropFilter: "blur(4px)" }}>
                  <svg className="w-5 h-5 text-white/80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M15 19l-7-7 7-7" />
                  </svg>
                </div>
              </button>
            )}

            {/* RIGHT CLICK ZONE */}
            {canGoForward && (
              <button type="button" onClick={flipForward} aria-label="Další stránka"
                className="absolute top-0 bottom-0 right-0 group flex items-center justify-end pr-2"
                style={{ width: "18%", zIndex: 5, cursor: "e-resize" }}>
                <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-full"
                  style={{ width: "36px", height: "36px", background: "rgba(0,0,0,0.3)", backdropFilter: "blur(4px)" }}>
                  <svg className="w-5 h-5 text-white/80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </button>
            )}

            {/* FORWARD FLIPPER */}
            {flipping === "forward" && rightPage && (
              <div className="book-flip-fwd absolute top-0 bottom-0" style={{
                left: `calc(${halfWidth} + ${SPINE}px)`, width: halfWidth,
                transformOrigin: "left center", transformStyle: "preserve-3d",
                zIndex: 10, filter: "drop-shadow(-8px 0 16px rgba(0,0,0,0.35))",
              }}>
                <div className="absolute inset-0" style={{ backfaceVisibility: "hidden" }}>
                  <PageView page={rightPage} pageNumber={spreadIdx * 2} onPhotoClick={() => {}} />
                  <div className="absolute inset-y-0 left-0 w-6 pointer-events-none"
                    style={{ background: "linear-gradient(to right, rgba(0,0,0,0.12) 0%, transparent 100%)" }} />
                </div>
                <div className="absolute inset-0" style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}>
                  <PageView page={nextVerso} pageNumber={spreadIdx * 2 + 1} onPhotoClick={() => {}} />
                  <div className="absolute inset-y-0 right-0 w-6 pointer-events-none"
                    style={{ background: "linear-gradient(to left, rgba(0,0,0,0.12) 0%, transparent 100%)" }} />
                </div>
              </div>
            )}

            {/* BACKWARD FLIPPER */}
            {flipping === "backward" && leftPage && (
              <div className="book-flip-bwd absolute top-0 bottom-0" style={{
                left: 0, width: halfWidth,
                transformOrigin: "right center", transformStyle: "preserve-3d",
                zIndex: 10, filter: "drop-shadow(8px 0 16px rgba(0,0,0,0.35))",
              }}>
                <div className="absolute inset-0" style={{ backfaceVisibility: "hidden" }}>
                  <PageView page={leftPage} pageNumber={spreadIdx * 2 - 1} onPhotoClick={() => {}} />
                  <div className="absolute inset-y-0 right-0 w-6 pointer-events-none"
                    style={{ background: "linear-gradient(to left, rgba(0,0,0,0.12) 0%, transparent 100%)" }} />
                </div>
                <div className="absolute inset-0" style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}>
                  <PageView page={prevRecto} pageNumber={spreadIdx * 2 - 2} onPhotoClick={() => {}} />
                  <div className="absolute inset-y-0 left-0 w-6 pointer-events-none"
                    style={{ background: "linear-gradient(to right, rgba(0,0,0,0.12) 0%, transparent 100%)" }} />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Navigation */}
        <div className="flex items-center gap-10 mt-7">
          <button onClick={flipBackward} disabled={!canGoBack}
            className="flex items-center gap-2 disabled:opacity-20 disabled:cursor-not-allowed transition-colors"
            style={{ color: canGoBack ? ACC : "#555" }}>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 19l-7-7 7-7" />
            </svg>
            <span className="text-xs tracking-widest uppercase">Zpět</span>
          </button>
          <span className="text-stone-600 text-xs tabular-nums">{spreadIdx + 1} / {maxSpread + 1}</span>
          <button onClick={flipForward} disabled={!canGoForward}
            className="flex items-center gap-2 disabled:opacity-20 disabled:cursor-not-allowed transition-colors"
            style={{ color: canGoForward ? ACC : "#555" }}>
            <span className="text-xs tracking-widest uppercase">Dále</span>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
        <p className="text-stone-700 text-[10px] tracking-widest mt-2 uppercase select-none text-center">
          klikněte na kraj stránky · klikněte na foto pro detail
        </p>
      </div>

      {/* ── MOBILE VIEW ── */}
      <div className="md:hidden flex-1 flex flex-col pt-16" style={{ touchAction: "none" }}
        onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
        <div className="flex-1 flex flex-col px-4 pb-2" style={{ perspective: "1200px" }}>
          <div className="relative flex-1">
            <div className="absolute bottom-0 inset-x-6 pointer-events-none" style={{
              height: "18px",
              background: "radial-gradient(ellipse, rgba(0,0,0,0.5) 0%, transparent 70%)",
              transform: "translateY(10px)", zIndex: 0,
            }} />
            <div className="absolute inset-0 rounded-sm shadow-2xl overflow-hidden" style={{ zIndex: 1 }}>
              {flipping === "forward" && pages[mobilePage + 1]
                ? <PageView page={pages[mobilePage + 1]} pageNumber={mobilePage + 1} onPhotoClick={() => {}} />
                : flipping === "backward" && pages[mobilePage - 1]
                ? <PageView page={pages[mobilePage - 1]} pageNumber={mobilePage - 1} onPhotoClick={() => {}} />
                : <PageView page={pages[mobilePage]} pageNumber={mobilePage} onPhotoClick={handlePhoto} />}
              <div className="absolute inset-y-0 left-0 w-6 pointer-events-none"
                style={{ background: "linear-gradient(to right, rgba(0,0,0,0.1), transparent)", zIndex: 2 }} />

              {flipping === "forward" && (
                <div className="book-flip-fwd absolute inset-0"
                  style={{ transformOrigin: "left center", transformStyle: "preserve-3d", zIndex: 10 }}>
                  <div className="absolute inset-0" style={{ backfaceVisibility: "hidden" }}>
                    <PageView page={pages[mobilePage]} pageNumber={mobilePage} onPhotoClick={() => {}} />
                  </div>
                  <div className="absolute inset-0" style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}>
                    <PageView page={pages[mobilePage]} pageNumber={mobilePage} onPhotoClick={() => {}} />
                  </div>
                </div>
              )}
              {flipping === "backward" && (
                <div className="book-flip-bwd absolute inset-0"
                  style={{ transformOrigin: "right center", transformStyle: "preserve-3d", zIndex: 10 }}>
                  <div className="absolute inset-0" style={{ backfaceVisibility: "hidden" }}>
                    <PageView page={pages[mobilePage]} pageNumber={mobilePage} onPhotoClick={() => {}} />
                  </div>
                  <div className="absolute inset-0" style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}>
                    <PageView page={pages[mobilePage]} pageNumber={mobilePage} onPhotoClick={() => {}} />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="text-center py-3 select-none">
          <p className="text-stone-500 text-xs tabular-nums">{mobilePage + 1} / {pages.length}</p>
          <p className="text-stone-700 text-[10px] tracking-widest mt-1 uppercase">přejeďte pro otočení stránky</p>
        </div>
      </div>

      <GuestBook weddingId="demo-kniha-2" variant="light" accentColor={ACC} sectionBg="#f5ece8" cardsPerRow={4} />

      {lightboxIdx !== null && (
        <Lightbox photos={allPhotos} currentIndex={lightboxIdx}
          onClose={() => setLightboxIdx(null)} onNavigate={setLightboxIdx} />
      )}
    </div>
  );
}
