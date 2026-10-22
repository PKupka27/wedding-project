"use client";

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
import { PhotoSlot } from "@/components/editor/PhotoSlot";
import { useEditor } from "@/components/editor/EditorContext";
import type { PhotoCrop } from "@/types/editor";

type Props = { chapters: Chapter[] };

type BookPage =
  | { kind: "cover" }
  | { kind: "chapter"; title: string; subtitle: string }
  | { kind: "photos"; photos: Photo[]; photoStart: number }
  | { kind: "end" }
  | undefined; // blank verso/recto when page count is odd

function buildPages(chapters: Chapter[]): BookPage[] {
  const pages: BookPage[] = [{ kind: "cover" }];
  let photoStart = 0;
  for (const ch of chapters) {
    pages.push({ kind: "chapter", title: ch.title, subtitle: ch.subtitle ?? "" });
    for (let i = 0; i < ch.photos.length; i += 5) {
      pages.push({ kind: "photos", photos: ch.photos.slice(i, i + 5), photoStart });
      photoStart += Math.min(5, ch.photos.length - i);
    }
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

// ── PhotoGrid ────────────────────────────────────────────────────────────────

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

  function Cell({
    photo,
    globalIdx,
    style,
    className,
    sizes,
  }: {
    photo: Photo;
    globalIdx: number;
    style?: React.CSSProperties;
    className: string;
    sizes: string;
  }) {
    const Tag = editor ? "div" : "button";
    return (
      <Tag
        type={editor ? undefined : "button"}
        className={`relative overflow-hidden group focus:outline-none ${className}`}
        style={style}
        {...(!editor && { onClick: () => onPhotoClick(globalIdx) })}
      >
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
      <div className="flex flex-col gap-1 w-full h-full min-h-0">
        <div className="flex gap-1 flex-[3] min-h-0">
          <Cell photo={photos[0]} globalIdx={photoStart} className="relative flex-[3] min-w-0" sizes="200px" />
          <Cell photo={photos[1]} globalIdx={photoStart + 1} className="relative flex-[2] min-w-0" sizes="150px" />
        </div>
        <div className="flex gap-1 flex-[2] min-h-0">
          {photos.slice(2, 5).map((p, i) => (
            <Cell key={p.id} photo={p} globalIdx={photoStart + 2 + i} className="relative flex-1 min-w-0" sizes="120px" />
          ))}
        </div>
      </div>
    );
  }

  if (n === 4) {
    return (
      <div className="flex flex-col gap-1 w-full h-full min-h-0">
        <div className="flex gap-1 flex-[3] min-h-0">
          <Cell photo={photos[0]} globalIdx={photoStart} className="relative flex-[2] min-w-0" sizes="180px" />
          <div className="flex flex-col gap-1 flex-[1]">
            <Cell photo={photos[1]} globalIdx={photoStart + 1} className="relative flex-1" sizes="100px" />
            <Cell photo={photos[2]} globalIdx={photoStart + 2} className="relative flex-1" sizes="100px" />
          </div>
        </div>
        <Cell photo={photos[3]} globalIdx={photoStart + 3} className="relative flex-[2] min-h-0" sizes="280px" />
      </div>
    );
  }

  // 1–3 photos: horizontal row
  return (
    <div className="flex gap-1 w-full h-full min-h-0">
      {photos.map((p, i) => (
        <Cell key={p.id} photo={p} globalIdx={photoStart + i} className="relative flex-1 min-h-0" sizes="200px" />
      ))}
    </div>
  );
}

// ── PageView ─────────────────────────────────────────────────────────────────

function PageView({
  page,
  pageNumber,
  onPhotoClick,
}: {
  page: BookPage;
  pageNumber: number;
  onPhotoClick: (idx: number) => void;
}) {
  const info = useThemeInfo();
  if (!page) {
    return <div className="w-full h-full bg-[#f5f0e8]" />;
  }

  if (page.kind === "chapter") {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center text-center px-8 bg-[#fdfaf5] select-none">
        <div className="w-8 h-px bg-amber-400/60 mb-5" />
        {page.subtitle && (
          <p className="text-[9px] tracking-[0.4em] text-amber-700 uppercase mb-3" style={{ fontFamily: "var(--font-lato)" }}>
            {page.subtitle}
          </p>
        )}
        <h2 className="text-2xl text-stone-700 font-light leading-tight" style={{ fontFamily: "var(--font-playfair)" }}>
          {page.title}
        </h2>
        <div className="w-8 h-px bg-amber-400/60 mt-5" />
      </div>
    );
  }

  if (page.kind === "cover") {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center text-center px-8 bg-[#fdfaf5] select-none">
        <div className="w-10 h-px bg-amber-400 mb-6" />
        <p className="text-[9px] tracking-[0.4em] text-amber-700 uppercase mb-4" style={{ fontFamily: "var(--font-lato)" }}>
          Svatební fotoknihovna
        </p>
        <h1 className="text-3xl text-stone-800 leading-tight" style={{ fontFamily: "var(--font-playfair)" }}>
          {info.coupleNames}
        </h1>
        <p className="text-[10px] text-stone-500 tracking-widest mt-3" style={{ fontFamily: "var(--font-lato)" }}>
          {info.date}
        </p>
        <div className="w-10 h-px bg-amber-400 mt-6" />
      </div>
    );
  }

  if (page.kind === "end") {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center text-center px-8 bg-[#fdfaf5] select-none">
        <p className="text-xl text-stone-700 italic leading-relaxed" style={{ fontFamily: "var(--font-playfair)" }}>
          &ldquo;{info.closingQuote}&rdquo;
        </p>
        <div className="w-10 h-px bg-amber-400 my-6" />
        <p className="text-[9px] text-stone-400 tracking-widest uppercase" style={{ fontFamily: "var(--font-lato)" }}>
          {info.photographer}
        </p>
      </div>
    );
  }

  return (
    <div className="w-full h-full p-3 flex flex-col bg-[#fdfaf5]">
      <div className="flex-1 min-h-0">
        <PhotoGrid photos={page.photos} photoStart={page.photoStart} onPhotoClick={onPhotoClick} />
      </div>
      <p className="text-right text-[9px] text-stone-300 mt-1.5 select-none tabular-nums" style={{ fontFamily: "var(--font-lato)" }}>
        {pageNumber}
      </p>
    </div>
  );
}

// ── BookTheme ─────────────────────────────────────────────────────────────────

const SPINE = 14;

function BookThemeView({ chapters }: Props) {
  const info = useThemeInfo();
  const pages = useMemo(() => buildPages(chapters), [chapters]);
  const allPhotos = useMemo(() => chapters.flatMap((ch) => ch.photos), [chapters]);

  /**
   * Desktop uses spreadIdx (0 = cover on right).
   * Spread i → left = pages[i*2-1], right = pages[i*2]
   * Each flip advances by 1 spread = reveals 2 brand-new pages.
   */
  const maxSpread = Math.ceil((pages.length - 1) / 2);

  const [spreadIdx, setSpreadIdx] = useState(0);
  const [flipping, setFlipping] = useState<"forward" | "backward" | null>(null);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [openPhase, setOpenPhase] = useState<"closed" | "opening" | "open">("closed");

  useEffect(() => {
    const t1 = setTimeout(() => setOpenPhase("opening"), 400);
    const t2 = setTimeout(() => setOpenPhase("open"),    2200);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  // Mobile: single-page advance (independent of desktop spread)
  const [mobilePage, setMobilePage] = useState(0);
  const touchStartX = useRef<number | null>(null);

  const canGoForward = spreadIdx < maxSpread && flipping === null;
  const canGoBack = spreadIdx > 0 && flipping === null;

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

  // Touch handlers for mobile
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

  // ── Current spread pages ─────────────────────────────────────────────────
  const leftPage: BookPage  = spreadIdx > 0 ? pages[spreadIdx * 2 - 1] : undefined;
  const rightPage: BookPage = pages[spreadIdx * 2];

  // ── Pages revealed/used during animation ─────────────────────────────────
  // Forward flip: right page leaf (recto=rightPage, verso=nextVerso) flips to left
  const nextVerso: BookPage = pages[spreadIdx * 2 + 1]; // back face of forward flipper → new left
  const nextRecto: BookPage = pages[spreadIdx * 2 + 2]; // revealed behind flipper on right

  // Backward flip: left page leaf (verso=leftPage, recto=prevRecto) flips to right
  const prevRecto: BookPage = spreadIdx > 0 ? pages[spreadIdx * 2 - 2] : undefined; // back face of backward flipper → new right
  const prevVerso: BookPage = spreadIdx >= 2 ? pages[spreadIdx * 2 - 3] : undefined; // revealed behind flipper on left

  const halfWidth = `calc(50% - ${SPINE / 2}px)`;

  return (
    <div className="min-h-screen bg-stone-900 flex flex-col" style={{ fontFamily: "var(--font-lato)" }}>

      {/* OPENING ANIMATION */}
      {openPhase !== "open" && (
        <div className="fixed inset-0 z-[200] flex flex-col items-center justify-center"
          style={{
            backgroundColor: "#1c1917",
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
              <div style={{ width: "min(220px, 35vw)", background: "#f0ebe0",
                borderRadius: "3px 0 0 3px",
                boxShadow: "inset -8px 0 20px rgba(0,0,0,0.12)" }} />
              <div style={{ width: "10px",
                background: "linear-gradient(to right, #3d3934 0%, #6b6560 35%, #57524e 55%, #3d3934 100%)" }} />
              <div
                className={openPhase === "opening" ? "book-cover-open" : ""}
                style={{ width: "min(220px, 35vw)", transformOrigin: "left center",
                  transformStyle: "preserve-3d", position: "relative" }}
              >
                <div style={{ position: "absolute", inset: 0, backfaceVisibility: "hidden",
                  borderRadius: "0 3px 3px 0", overflow: "hidden",
                  boxShadow: "6px 0 28px rgba(0,0,0,0.55)" }}>
                  <PageView page={{ kind: "cover" }} pageNumber={0} onPhotoClick={() => {}} />
                </div>
                <div style={{ position: "absolute", inset: 0, backfaceVisibility: "hidden",
                  transform: "rotateY(180deg)", background: "#f0ebe0",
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

      {/* NAV */}
      <nav className="fixed top-0 inset-x-0 z-50 bg-stone-900/96 backdrop-blur-sm border-b border-stone-700/50">
        <div className="max-w-5xl mx-auto px-5 py-3 flex items-center justify-between gap-4">
          <span className="text-lg text-stone-200 tracking-wide" style={{ fontFamily: "var(--font-playfair)" }}>
            {info.coupleNames}
          </span>
          {!info.live && <ThemeDropdown currentThemeId="kniha" variant="dark" />}
        </div>
      </nav>

      {/* ── DESKTOP BOOK ── */}
      <div className="flex-1 hidden md:flex flex-col items-center justify-center pt-20 pb-8 px-4">
        <div style={{ perspective: "2500px", width: "min(92vw, 880px)" }}>

          {/* Shadow */}
          <div className="mx-auto" style={{
            width: "96%", height: "18px",
            background: "radial-gradient(ellipse, rgba(0,0,0,0.55) 0%, transparent 70%)",
            marginBottom: "-8px", position: "relative", zIndex: 0,
          }} />

          {/* Book block */}
          <div className="relative flex mx-auto rounded-sm" style={{
            height: "min(62vh, 560px)",
            boxShadow: "0 20px 60px rgba(0,0,0,0.7), 0 4px 16px rgba(0,0,0,0.5)",
            transformStyle: "preserve-3d",
          }}>
            {/* Page-stack illusion edges */}
            <div className="absolute rounded-r-sm" style={{ top: "4px", bottom: "4px", right: "-3px", width: "6px", background: "#e7e2d8", zIndex: 0 }} />
            <div className="absolute rounded-r-sm" style={{ top: "6px", bottom: "6px", right: "-5px", width: "5px", background: "#d9d3c7", zIndex: 0 }} />

            {/* LEFT PANEL */}
            <div className="relative overflow-hidden rounded-l-sm" style={{ width: halfWidth, zIndex: 1 }}>
              {flipping === "backward"
                ? <PageView page={prevVerso} pageNumber={spreadIdx * 2 - 3} onPhotoClick={() => {}} />
                : <PageView page={leftPage} pageNumber={spreadIdx * 2 - 1} onPhotoClick={handlePhoto} />
              }
              <div className="absolute inset-y-0 right-0 w-10 pointer-events-none"
                style={{ background: "linear-gradient(to left, rgba(0,0,0,0.18) 0%, transparent 100%)" }} />
            </div>

            {/* SPINE */}
            <div className="relative flex-none" style={{
              width: `${SPINE}px`, zIndex: 20,
              background: "linear-gradient(to right, #3d3934 0%, #6b6560 35%, #57524e 55%, #3d3934 100%)",
              boxShadow: "inset 3px 0 6px rgba(255,255,255,0.06), inset -3px 0 6px rgba(0,0,0,0.4)",
            }} />

            {/* RIGHT PANEL */}
            <div className="relative overflow-hidden rounded-r-sm" style={{ width: halfWidth, zIndex: 1 }}>
              {flipping === "forward"
                ? <PageView page={nextRecto} pageNumber={spreadIdx * 2 + 2} onPhotoClick={() => {}} />
                : <PageView page={rightPage} pageNumber={spreadIdx * 2} onPhotoClick={handlePhoto} />
              }
              <div className="absolute inset-y-0 left-0 w-10 pointer-events-none"
                style={{ background: "linear-gradient(to right, rgba(0,0,0,0.18) 0%, transparent 100%)" }} />
            </div>

            {/* LEFT CLICK ZONE */}
            {canGoBack && (
              <button type="button" onClick={flipBackward} aria-label="Předchozí stránka"
                className="absolute top-0 bottom-0 left-0 group flex items-center justify-start pl-2"
                style={{ width: "18%", zIndex: 5, cursor: "w-resize" }}>
                <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center rounded-full"
                  style={{ width: "36px", height: "36px", background: "rgba(0,0,0,0.35)", backdropFilter: "blur(4px)" }}>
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
                <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center rounded-full"
                  style={{ width: "36px", height: "36px", background: "rgba(0,0,0,0.35)", backdropFilter: "blur(4px)" }}>
                  <svg className="w-5 h-5 text-white/80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </button>
            )}

            {/* FORWARD FLIPPER — right leaf turns to left */}
            {flipping === "forward" && rightPage && (
              <div className="book-flip-fwd absolute top-0 bottom-0" style={{
                left: `calc(${halfWidth} + ${SPINE}px)`,
                width: halfWidth,
                transformOrigin: "left center",
                transformStyle: "preserve-3d",
                zIndex: 10,
                // NOTE: no filter here — filter breaks preserve-3d/backfaceVisibility
              }}>
                {/* Front face: current right page (recto) */}
                <div className="absolute inset-0" style={{ backfaceVisibility: "hidden", boxShadow: "-8px 0 20px rgba(0,0,0,0.28)" }}>
                  <PageView page={rightPage} pageNumber={spreadIdx * 2} onPhotoClick={() => {}} />
                  <div className="absolute inset-y-0 left-0 w-6 pointer-events-none"
                    style={{ background: "linear-gradient(to right, rgba(0,0,0,0.15) 0%, transparent 100%)" }} />
                </div>
                {/* Back face: verso of this leaf = new left page after flip */}
                <div className="absolute inset-0" style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}>
                  <PageView page={nextVerso} pageNumber={spreadIdx * 2 + 1} onPhotoClick={() => {}} />
                  <div className="absolute inset-y-0 right-0 w-6 pointer-events-none"
                    style={{ background: "linear-gradient(to left, rgba(0,0,0,0.15) 0%, transparent 100%)" }} />
                </div>
              </div>
            )}

            {/* BACKWARD FLIPPER — left leaf turns to right */}
            {flipping === "backward" && leftPage && (
              <div className="book-flip-bwd absolute top-0 bottom-0" style={{
                left: 0,
                width: halfWidth,
                transformOrigin: "right center",
                transformStyle: "preserve-3d",
                zIndex: 10,
              }}>
                {/* Front face: current left page (verso) */}
                <div className="absolute inset-0" style={{ backfaceVisibility: "hidden", boxShadow: "8px 0 20px rgba(0,0,0,0.28)" }}>
                  <PageView page={leftPage} pageNumber={spreadIdx * 2 - 1} onPhotoClick={() => {}} />
                  <div className="absolute inset-y-0 right-0 w-6 pointer-events-none"
                    style={{ background: "linear-gradient(to left, rgba(0,0,0,0.15) 0%, transparent 100%)" }} />
                </div>
                {/* Back face: recto of this leaf = new right page after flip */}
                <div className="absolute inset-0" style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}>
                  <PageView page={prevRecto} pageNumber={spreadIdx * 2 - 2} onPhotoClick={() => {}} />
                  <div className="absolute inset-y-0 left-0 w-6 pointer-events-none"
                    style={{ background: "linear-gradient(to right, rgba(0,0,0,0.15) 0%, transparent 100%)" }} />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Navigation */}
        <div className="flex items-center gap-10 mt-7">
          <button onClick={flipBackward} disabled={!canGoBack}
            className="flex items-center gap-2 text-stone-400 hover:text-amber-400 disabled:opacity-20 disabled:cursor-not-allowed transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 19l-7-7 7-7" />
            </svg>
            <span className="text-xs tracking-widest uppercase">Zpět</span>
          </button>

          <span className="text-stone-600 text-xs tabular-nums" style={{ fontFamily: "var(--font-lato)" }}>
            {spreadIdx + 1} / {maxSpread + 1}
          </span>

          <button onClick={flipForward} disabled={!canGoForward}
            className="flex items-center gap-2 text-stone-400 hover:text-amber-400 disabled:opacity-20 disabled:cursor-not-allowed transition-colors">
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
      <div className="md:hidden flex flex-col" style={{ touchAction: "pan-y", height: "calc(100vh - 64px)", marginTop: "64px" }}
        onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
        <div className="flex-1 min-h-0 flex flex-col px-4 pb-2" style={{ perspective: "1200px" }}>
          <div className="relative flex-1 min-h-0">
            <div className="absolute bottom-0 inset-x-6 pointer-events-none" style={{
              height: "18px",
              background: "radial-gradient(ellipse, rgba(0,0,0,0.5) 0%, transparent 70%)",
              transform: "translateY(10px)", zIndex: 0,
            }} />
            <div className="absolute inset-0 rounded-sm shadow-2xl overflow-hidden" style={{ zIndex: 1 }}>
              {/* Base page */}
              {flipping === "forward" && pages[mobilePage + 1] ? (
                <PageView page={pages[mobilePage + 1]} pageNumber={mobilePage + 1} onPhotoClick={() => {}} />
              ) : flipping === "backward" && pages[mobilePage - 1] ? (
                <PageView page={pages[mobilePage - 1]} pageNumber={mobilePage - 1} onPhotoClick={() => {}} />
              ) : (
                <PageView page={pages[mobilePage]} pageNumber={mobilePage} onPhotoClick={handlePhoto} />
              )}
              <div className="absolute inset-y-0 left-0 w-6 pointer-events-none"
                style={{ background: "linear-gradient(to right, rgba(0,0,0,0.12), transparent)", zIndex: 2 }} />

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

        <div className="text-center py-3 select-none" style={{ fontFamily: "var(--font-lato)" }}>
          <p className="text-stone-500 text-xs tabular-nums">
            {mobilePage + 1} / {pages.length}
          </p>
          <p className="text-stone-700 text-[10px] tracking-widest mt-1 uppercase">
            přejeďte pro otočení stránky
          </p>
        </div>
      </div>

      {/* GIFT THANKS */}
      <div className="max-w-2xl mx-auto px-5 py-14">
        <div className="flex items-center gap-5 mb-8">
          <div className="h-px flex-1 bg-amber-600/30" />
          <p className="text-[10px] tracking-[0.45em] uppercase text-amber-700" style={{ fontFamily: "var(--font-lato)" }}>
            Poděkování za dary
          </p>
          <div className="h-px flex-1 bg-amber-600/30" />
        </div>
        <GiftThanks weddingId={info.weddingId} weddingSlug={info.weddingSlug} apiUrl={info.apiUrl} defaultText={info.thanksforgifts} accentColor="#92400e" textColor="#1c1917" />
      </div>

      <GuestBook weddingId={info.weddingId} apiUrl={info.apiUrl} variant="light" accentColor="#92400e" sectionBg="#f5efe6" cardsPerRow={4} />

      {lightboxIdx !== null && (
        <Lightbox photos={galleryPhotos(allPhotos, info.live)} currentIndex={lightboxIdx}
          onClose={() => setLightboxIdx(null)} onNavigate={setLightboxIdx} />
      )}
    </div>
  );
}

export function BookTheme({ chapters, wedding, apiUrl }: FlexibleThemeProps) {
  return (
    <ThemeInfoProvider value={themeInfo(wedding, apiUrl, "demo-kniha")}>
      <BookThemeView chapters={chapters} />
    </ThemeInfoProvider>
  );
}
