"use client";
/**
 * Kniha 2 — "Dark Gallery" flip-book variant.
 * Dark page background, photos separated by visible dark matting,
 * gold corner brackets on each photo, ornamental page header strip,
 * gold accents throughout. Clearly different from Kniha 1's clean cream pages.
 */

import { useState, useMemo, useCallback, useRef, useEffect, Fragment } from "react";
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

// Dark album pages, warm gold accent
const PAGE_BG   = "#1c1810";  // dark warm brown — like a velvet/leather album page
const GOLD      = "#c9a84c";  // warm gold
const BOOK_DARK = "#120e08";  // near-black mahogany for shell
const DECO      = 18;         // px — ornamental gold separator between photos

type BookPage =
  | { kind: "cover" }
  | { kind: "chapter"; title: string; subtitle: string }
  | { kind: "photos"; photos: Photo[]; photoStart: number }
  | { kind: "end" }
  | undefined;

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

// ── Decorative photo corner bracket ──────────────────────────────────────────
// Four L-shaped gold brackets overlay each photo — like physical photo mounts
function PhotoCorners() {
  const style: React.CSSProperties = { borderColor: `${GOLD}cc`, width: 12, height: 12 };
  return (
    <>
      <span className="absolute top-1.5 left-1.5 border-t-2 border-l-2 pointer-events-none z-10" style={style} />
      <span className="absolute top-1.5 right-1.5 border-t-2 border-r-2 pointer-events-none z-10" style={style} />
      <span className="absolute bottom-1.5 left-1.5 border-b-2 border-l-2 pointer-events-none z-10" style={style} />
      <span className="absolute bottom-1.5 right-1.5 border-b-2 border-r-2 pointer-events-none z-10" style={style} />
    </>
  );
}

// ── Ornamental horizontal divider (between photo rows) ───────────────────────
function HSep() {
  return (
    <div
      className="flex-shrink-0 flex items-center"
      style={{ height: DECO, backgroundColor: PAGE_BG }}
    >
      <div className="flex-1 h-px" style={{ backgroundColor: `${GOLD}30` }} />
      <svg viewBox="0 0 10 10" width="9" height="9" style={{ flexShrink: 0, margin: "0 5px" }}>
        <polygon points="5,0 10,5 5,10 0,5" fill={GOLD} opacity="0.55" />
      </svg>
      <div className="flex-1 h-px" style={{ backgroundColor: `${GOLD}30` }} />
    </div>
  );
}

// ── Ornamental vertical divider (between side-by-side photos) ─────────────────
function VSep() {
  return (
    <div
      className="flex-shrink-0 flex flex-col items-center"
      style={{ width: DECO, backgroundColor: PAGE_BG }}
    >
      <div className="flex-1 w-px" style={{ backgroundColor: `${GOLD}30` }} />
      <svg viewBox="0 0 10 10" width="9" height="9" style={{ flexShrink: 0, margin: "5px 0" }}>
        <polygon points="5,0 10,5 5,10 0,5" fill={GOLD} opacity="0.55" />
      </svg>
      <div className="flex-1 w-px" style={{ backgroundColor: `${GOLD}30` }} />
    </div>
  );
}

// ── Page header strip ─────────────────────────────────────────────────────────
function PageHeader({ pageNumber }: { pageNumber: number }) {
  return (
    <div className="flex items-center justify-between flex-shrink-0 px-3 py-1.5"
      style={{ borderBottom: `1px solid ${GOLD}40` }}>
      <svg viewBox="0 0 60 6" width="40" height="4" fill="none">
        <line x1="0" y1="3" x2="20" y2="3" stroke={GOLD} strokeWidth="0.8" opacity="0.5" />
        <rect x="22" y="1" width="4" height="4" fill={GOLD} opacity="0.5" transform="rotate(45 24 3)" />
        <line x1="28" y1="3" x2="60" y2="3" stroke={GOLD} strokeWidth="0.8" opacity="0.5" />
      </svg>
      <span className="text-[8px] tracking-[0.3em] uppercase tabular-nums select-none"
        style={{ color: `${GOLD}80`, fontFamily: "var(--font-lato)" }}>
        {String(pageNumber).padStart(2, "0")}
      </span>
      <svg viewBox="0 0 60 6" width="40" height="4" fill="none" className="scale-x-[-1]">
        <line x1="0" y1="3" x2="20" y2="3" stroke={GOLD} strokeWidth="0.8" opacity="0.5" />
        <rect x="22" y="1" width="4" height="4" fill={GOLD} opacity="0.5" transform="rotate(45 24 3)" />
        <line x1="28" y1="3" x2="60" y2="3" stroke={GOLD} strokeWidth="0.8" opacity="0.5" />
      </svg>
    </div>
  );
}

// ── PhotoGrid ─────────────────────────────────────────────────────────────────

function PhotoGrid({ photos, photoStart, onPhotoClick }: {
  photos: Photo[];
  photoStart: number;
  onPhotoClick: (idx: number) => void;
}) {
  const editor = useEditor();
  const n = photos.length;

  function Cell({ photo, globalIdx, className, sizes }: {
    photo: Photo; globalIdx: number; className: string; sizes: string;
  }) {
    const Tag = editor ? "div" : "button";
    return (
      <Tag type={editor ? undefined : "button"}
        className={`relative overflow-hidden group focus:outline-none ${className}`}
        {...(!editor && { onClick: () => onPhotoClick(globalIdx) })}>
        <PhotoSlot
          slotId={photo.id}
          defaultSrc={photo.src}
          defaultCrop={parseCrop(photo.objectPosition)}
          portrait={photo.portrait}
          sizes={sizes}
          className={editor ? "" : "object-cover group-hover:scale-105 transition-transform duration-500"}
        />
        {!editor && <PhotoCorners />}
        {!editor && (
          <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
            style={{ boxShadow: `inset 0 0 0 1px ${GOLD}40` }} />
        )}
      </Tag>
    );
  }

  if (n >= 5) {
    return (
      <div className="flex flex-col w-full h-full min-h-0" style={{ backgroundColor: PAGE_BG }}>
        <div className="flex flex-[3] min-h-0">
          <Cell photo={photos[0]} globalIdx={photoStart}     className="flex-[3] min-w-0 h-full" sizes="200px" />
          <VSep />
          <Cell photo={photos[1]} globalIdx={photoStart + 1} className="flex-[2] min-w-0 h-full" sizes="150px" />
        </div>
        <HSep />
        <div className="flex flex-[2] min-h-0">
          <Cell photo={photos[2]} globalIdx={photoStart + 2} className="flex-1 min-w-0 h-full" sizes="120px" />
          <VSep />
          <Cell photo={photos[3]} globalIdx={photoStart + 3} className="flex-1 min-w-0 h-full" sizes="120px" />
          <VSep />
          <Cell photo={photos[4]} globalIdx={photoStart + 4} className="flex-1 min-w-0 h-full" sizes="120px" />
        </div>
      </div>
    );
  }

  if (n === 4) {
    return (
      <div className="flex flex-col w-full h-full min-h-0" style={{ backgroundColor: PAGE_BG }}>
        <div className="flex flex-[3] min-h-0">
          <Cell photo={photos[0]} globalIdx={photoStart} className="flex-[2] min-w-0 h-full" sizes="180px" />
          <VSep />
          <div className="flex flex-col flex-1 min-w-0 h-full">
            <Cell photo={photos[1]} globalIdx={photoStart + 1} className="flex-1 min-h-0 w-full" sizes="100px" />
            <HSep />
            <Cell photo={photos[2]} globalIdx={photoStart + 2} className="flex-1 min-h-0 w-full" sizes="100px" />
          </div>
        </div>
        <HSep />
        <Cell photo={photos[3]} globalIdx={photoStart + 3} className="flex-[2] min-h-0 w-full" sizes="280px" />
      </div>
    );
  }

  // n <= 3
  return (
    <div className="flex w-full h-full min-h-0" style={{ backgroundColor: PAGE_BG }}>
      {photos.map((p, i) => (
        <Fragment key={p.id}>
          {i > 0 && <VSep />}
          <Cell photo={p} globalIdx={photoStart + i} className="flex-1 min-h-0" sizes="200px" />
        </Fragment>
      ))}
    </div>
  );
}

// ── PageView ─────────────────────────────────────────────────────────────────

function PageView({ page, pageNumber, onPhotoClick }: {
  page: BookPage; pageNumber: number; onPhotoClick: (idx: number) => void;
}) {
  const info = useThemeInfo();
  if (!page) return <div className="w-full h-full" style={{ backgroundColor: PAGE_BG }} />;

  if (page.kind === "chapter") {
    return (
      <div className="w-full h-full relative flex flex-col items-center justify-center text-center select-none"
        style={{ backgroundColor: PAGE_BG }}>
        <div className="absolute inset-4 pointer-events-none" style={{ border: `1px solid ${GOLD}20` }} />
        <div className="w-8 h-px mb-5" style={{ backgroundColor: `${GOLD}60` }} />
        {page.subtitle && (
          <p className="text-[8px] tracking-[0.4em] uppercase mb-3"
            style={{ color: `${GOLD}90`, fontFamily: "var(--font-lato)" }}>
            {page.subtitle}
          </p>
        )}
        <h2 className="text-xl font-light leading-tight italic px-8"
          style={{ fontFamily: "var(--font-playfair)", color: "#d8cbb8" }}>
          {page.title}
        </h2>
        <div className="w-8 h-px mt-5" style={{ backgroundColor: `${GOLD}60` }} />
      </div>
    );
  }

  if (page.kind === "cover") {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center text-center select-none"
        style={{ backgroundColor: PAGE_BG }}>
        {/* Outer frame */}
        <div className="absolute inset-4 pointer-events-none" style={{ border: `1px solid ${GOLD}35` }} />
        <div className="absolute inset-6 pointer-events-none" style={{ border: `1px solid ${GOLD}20` }} />
        {/* Corner ornaments (large) */}
        {(['top-4 left-4', 'top-4 right-4 rotate-90', 'bottom-4 right-4 rotate-180', 'bottom-4 left-4 -rotate-90'] as const).map((pos, i) => (
          <svg key={i} className={`absolute w-8 h-8 pointer-events-none ${pos}`}
            viewBox="0 0 32 32" fill="none">
            <path d="M3 29 L3 3 L29 3" stroke={GOLD} strokeWidth="1.2" opacity="0.55" />
            <circle cx="3" cy="3" r="2" fill={GOLD} opacity="0.55" />
          </svg>
        ))}
        {/* Content */}
        <div className="px-10 flex flex-col items-center">
          <div className="w-12 h-px mb-8" style={{ backgroundColor: `${GOLD}80` }} />
          <p className="text-[8px] tracking-[0.5em] uppercase mb-5"
            style={{ color: `${GOLD}90`, fontFamily: "var(--font-lato)" }}>
            Svatební fotokniha
          </p>
          <h1 className="text-2xl leading-tight mb-3"
            style={{ fontFamily: "var(--font-playfair)", color: "#e8dcc8", fontStyle: "italic" }}>
            {info.coupleNames}
          </h1>
          <p className="text-[9px] tracking-[0.4em]"
            style={{ color: `${GOLD}70`, fontFamily: "var(--font-lato)" }}>
            {info.date}
          </p>
          <div className="w-12 h-px mt-8" style={{ backgroundColor: `${GOLD}80` }} />
        </div>
      </div>
    );
  }

  if (page.kind === "end") {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center text-center px-10 select-none"
        style={{ backgroundColor: PAGE_BG }}>
        <div className="absolute inset-4 pointer-events-none" style={{ border: `1px solid ${GOLD}35` }} />
        {(['top-4 left-4', 'top-4 right-4 rotate-90', 'bottom-4 right-4 rotate-180', 'bottom-4 left-4 -rotate-90'] as const).map((pos, i) => (
          <svg key={i} className={`absolute w-8 h-8 pointer-events-none ${pos}`}
            viewBox="0 0 32 32" fill="none">
            <path d="M3 29 L3 3 L29 3" stroke={GOLD} strokeWidth="1.2" opacity="0.55" />
            <circle cx="3" cy="3" r="2" fill={GOLD} opacity="0.55" />
          </svg>
        ))}
        <svg viewBox="0 0 40 6" width="40" height="6" fill="none" className="mb-6">
          <line x1="0" y1="3" x2="14" y2="3" stroke={GOLD} strokeWidth="0.8" opacity="0.6" />
          <circle cx="20" cy="3" r="3" fill={GOLD} opacity="0.5" />
          <line x1="26" y1="3" x2="40" y2="3" stroke={GOLD} strokeWidth="0.8" opacity="0.6" />
        </svg>
        <p className="text-lg leading-relaxed italic"
          style={{ fontFamily: "var(--font-playfair)", color: "#d8cbb8" }}>
          &ldquo;{info.closingQuote}&rdquo;
        </p>
        <p className="text-[8px] tracking-[0.3em] uppercase mt-6"
          style={{ color: `${GOLD}55`, fontFamily: "var(--font-lato)" }}>
          {info.photographer}
        </p>
      </div>
    );
  }

  // Photo page
  return (
    <div className="w-full h-full flex flex-col" style={{ backgroundColor: PAGE_BG }}>
      <PageHeader pageNumber={pageNumber} />
      <div className="flex-1 min-h-0 p-1" style={{ backgroundColor: PAGE_BG }}>
        <PhotoGrid photos={page.photos} photoStart={page.photoStart} onPhotoClick={onPhotoClick} />
      </div>
    </div>
  );
}

// ── BookTheme2 ────────────────────────────────────────────────────────────────

const SPINE = 14;

function BookTheme2View({ chapters }: Props) {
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
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: BOOK_DARK, fontFamily: "var(--font-lato)" }}>

      {/* OPENING ANIMATION */}
      {openPhase !== "open" && (
        <div className="fixed inset-0 z-[200] flex flex-col items-center justify-center"
          style={{
            backgroundColor: BOOK_DARK,
            opacity: openPhase === "opening" ? 0 : 1,
            transition: openPhase === "opening" ? "opacity 0.7s 0.85s ease-out" : "none",
            pointerEvents: openPhase === "opening" ? "none" : "auto",
          }}
        >
          <div style={{ width: "calc(min(220px, 35vw) * 2 + 10px)", height: "14px",
            background: "radial-gradient(ellipse, rgba(0,0,0,0.7) 0%, transparent 70%)",
            marginBottom: "-8px", position: "relative", zIndex: 0 }} />
          <div style={{ perspective: "2000px", position: "relative", zIndex: 1 }}>
            <div style={{ display: "flex", height: "min(308px, 52vw)" }}>
              <div style={{ width: "min(220px, 35vw)", background: PAGE_BG,
                borderRadius: "3px 0 0 3px",
                boxShadow: "inset -8px 0 20px rgba(0,0,0,0.3)" }} />
              <div style={{ width: "10px",
                background: "linear-gradient(to right, #2a1a08 0%, #5a3a18 35%, #3a2510 55%, #1a0e04 100%)" }} />
              <div
                className={openPhase === "opening" ? "book-cover-open" : ""}
                style={{ width: "min(220px, 35vw)", transformOrigin: "left center",
                  transformStyle: "preserve-3d", position: "relative" }}
              >
                <div style={{ position: "absolute", inset: 0, backfaceVisibility: "hidden",
                  borderRadius: "0 3px 3px 0", overflow: "hidden",
                  boxShadow: "6px 0 28px rgba(0,0,0,0.7)" }}>
                  <PageView page={{ kind: "cover" }} pageNumber={0} onPhotoClick={() => {}} />
                </div>
                <div style={{ position: "absolute", inset: 0, backfaceVisibility: "hidden",
                  transform: "rotateY(180deg)", background: PAGE_BG,
                  borderRadius: "0 3px 3px 0" }} />
              </div>
            </div>
          </div>
          <p style={{ marginTop: "52px", color: `${GOLD}40`, fontSize: "9px",
            letterSpacing: "0.45em", textTransform: "uppercase", fontFamily: "var(--font-lato)" }}>
            otevírám album
          </p>
        </div>
      )}

      {/* NAV */}
      <nav className="fixed top-0 inset-x-0 z-50 backdrop-blur-sm" style={{ backgroundColor: BOOK_DARK + "f5", borderBottom: `1px solid ${GOLD}20` }}>
        <div className="max-w-5xl mx-auto px-5 py-3 flex items-center justify-between gap-4">
          <span className="text-base tracking-wide" style={{ fontFamily: "var(--font-playfair)", color: "#d8cbb8", fontStyle: "italic" }}>
            {info.coupleNames}
          </span>
          {!info.live && <ThemeDropdown currentThemeId="kniha-2" variant="dark" />}
        </div>
      </nav>

      {/* ── DESKTOP BOOK ── */}
      <div className="flex-1 hidden md:flex flex-col items-center justify-center pt-20 pb-8 px-4">
        <div style={{ perspective: "2500px", width: "min(92vw, 880px)" }}>
          {/* Shadow */}
          <div className="mx-auto" style={{
            width: "96%", height: "18px",
            background: "radial-gradient(ellipse, rgba(0,0,0,0.7) 0%, transparent 70%)",
            marginBottom: "-8px", position: "relative", zIndex: 0,
          }} />

          {/* Book block */}
          <div className="relative flex mx-auto" style={{
            height: "min(62vh, 560px)",
            boxShadow: "0 24px 70px rgba(0,0,0,0.8), 0 4px 20px rgba(0,0,0,0.6)",
            transformStyle: "preserve-3d",
          }}>
            {/* Page edge stack (ivory color for contrast) */}
            <div className="absolute" style={{ top: "3px", bottom: "3px", right: "-3px", width: "6px", background: "#b8a888", zIndex: 0 }} />
            <div className="absolute" style={{ top: "5px", bottom: "5px", right: "-5px", width: "5px", background: "#a89878", zIndex: 0 }} />

            {/* LEFT PANEL */}
            <div className="relative overflow-hidden" style={{ width: halfWidth, zIndex: 1 }}>
              {flipping === "backward"
                ? <PageView page={prevVerso} pageNumber={spreadIdx * 2 - 3} onPhotoClick={() => {}} />
                : <PageView page={leftPage}  pageNumber={spreadIdx * 2 - 1} onPhotoClick={handlePhoto} />}
              <div className="absolute inset-y-0 right-0 w-8 pointer-events-none"
                style={{ background: "linear-gradient(to left, rgba(0,0,0,0.25) 0%, transparent 100%)" }} />
            </div>

            {/* SPINE */}
            <div className="relative flex-none" style={{
              width: `${SPINE}px`, zIndex: 20,
              background: `linear-gradient(to right, #2a1a08 0%, #5a3a18 35%, #3a2510 55%, #1a0e04 100%)`,
              boxShadow: "inset 3px 0 6px rgba(255,255,255,0.04), inset -3px 0 8px rgba(0,0,0,0.5)",
            }}>
              {/* Gold spine line */}
              <div className="absolute inset-y-8 left-1/2 -translate-x-1/2 w-px"
                style={{ backgroundColor: `${GOLD}30` }} />
            </div>

            {/* RIGHT PANEL */}
            <div className="relative overflow-hidden" style={{ width: halfWidth, zIndex: 1 }}>
              {flipping === "forward"
                ? <PageView page={nextRecto} pageNumber={spreadIdx * 2 + 2} onPhotoClick={() => {}} />
                : <PageView page={rightPage} pageNumber={spreadIdx * 2}     onPhotoClick={handlePhoto} />}
              <div className="absolute inset-y-0 left-0 w-8 pointer-events-none"
                style={{ background: "linear-gradient(to right, rgba(0,0,0,0.25) 0%, transparent 100%)" }} />
            </div>

            {/* CLICK ZONES */}
            {canGoBack && (
              <button type="button" onClick={flipBackward} aria-label="Předchozí stránka"
                className="absolute top-0 bottom-0 left-0 group flex items-center justify-start pl-2"
                style={{ width: "18%", zIndex: 5, cursor: "w-resize" }}>
                <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-full"
                  style={{ width: "36px", height: "36px", background: "rgba(0,0,0,0.5)", backdropFilter: "blur(4px)", border: `1px solid ${GOLD}30` }}>
                  <svg className="w-4 h-4" fill="none" stroke={GOLD} strokeOpacity="0.8" viewBox="0 0 24 24">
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
                  style={{ width: "36px", height: "36px", background: "rgba(0,0,0,0.5)", backdropFilter: "blur(4px)", border: `1px solid ${GOLD}30` }}>
                  <svg className="w-4 h-4" fill="none" stroke={GOLD} strokeOpacity="0.8" viewBox="0 0 24 24">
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
                <div className="absolute inset-0" style={{ backfaceVisibility: "hidden", boxShadow: "-8px 0 20px rgba(0,0,0,0.35)" }}>
                  <PageView page={rightPage} pageNumber={spreadIdx * 2} onPhotoClick={() => {}} />
                </div>
                <div className="absolute inset-0" style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}>
                  <PageView page={nextVerso} pageNumber={spreadIdx * 2 + 1} onPhotoClick={() => {}} />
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
                <div className="absolute inset-0" style={{ backfaceVisibility: "hidden", boxShadow: "8px 0 20px rgba(0,0,0,0.35)" }}>
                  <PageView page={leftPage} pageNumber={spreadIdx * 2 - 1} onPhotoClick={() => {}} />
                </div>
                <div className="absolute inset-0" style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}>
                  <PageView page={prevRecto} pageNumber={spreadIdx * 2 - 2} onPhotoClick={() => {}} />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Navigation */}
        <div className="flex items-center gap-10 mt-7">
          <button onClick={flipBackward} disabled={!canGoBack}
            className="flex items-center gap-2 disabled:opacity-20 disabled:cursor-not-allowed transition-colors"
            style={{ color: canGoBack ? GOLD : "#555" }}>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 19l-7-7 7-7" />
            </svg>
            <span className="text-xs tracking-widest uppercase">Zpět</span>
          </button>
          <span className="text-xs tabular-nums" style={{ color: `${GOLD}60` }}>
            {spreadIdx + 1} / {maxSpread + 1}
          </span>
          <button onClick={flipForward} disabled={!canGoForward}
            className="flex items-center gap-2 disabled:opacity-20 disabled:cursor-not-allowed transition-colors"
            style={{ color: canGoForward ? GOLD : "#555" }}>
            <span className="text-xs tracking-widest uppercase">Dále</span>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
        <p className="text-[10px] tracking-widest mt-2 uppercase select-none text-center"
          style={{ color: `${GOLD}35` }}>
          klikněte na kraj stránky · klikněte na foto pro detail
        </p>
      </div>

      {/* ── MOBILE VIEW ── */}
      <div className="md:hidden flex flex-col" style={{ touchAction: "pan-y", height: "calc(100vh - 64px)", marginTop: "64px" }}
        onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
        <div className="flex-1 min-h-0 flex flex-col px-4 pb-2">
          <div className="relative flex-1 min-h-0">
            <div className="absolute bottom-0 inset-x-6 pointer-events-none" style={{
              height: "18px",
              background: "radial-gradient(ellipse, rgba(0,0,0,0.6) 0%, transparent 70%)",
              transform: "translateY(10px)", zIndex: 0,
            }} />
            <div className="absolute inset-0 shadow-2xl overflow-hidden" style={{ zIndex: 1 }}>
              <PageView page={pages[mobilePage]} pageNumber={mobilePage} onPhotoClick={handlePhoto} />
            </div>
          </div>
        </div>
        <div className="text-center py-3 select-none">
          <p className="text-xs tabular-nums" style={{ color: `${GOLD}50` }}>
            {mobilePage + 1} / {pages.length}
          </p>
          <p className="text-[10px] tracking-widest mt-1 uppercase" style={{ color: `${GOLD}30` }}>
            přejeďte pro otočení stránky
          </p>
        </div>
      </div>

      {/* GIFT THANKS */}
      <div className="max-w-2xl mx-auto px-5 py-14">
        <div className="flex items-center gap-5 mb-8">
          <div className="h-px flex-1" style={{ backgroundColor: `${GOLD}30` }} />
          <p className="text-[9px] tracking-[0.45em] uppercase" style={{ color: `${GOLD}90`, fontFamily: "var(--font-lato)" }}>
            Poděkování za dary
          </p>
          <div className="h-px flex-1" style={{ backgroundColor: `${GOLD}30` }} />
        </div>
        <GiftThanks weddingId={info.weddingId} weddingSlug={info.weddingSlug} apiUrl={info.apiUrl} defaultText={info.thanksforgifts} accentColor={GOLD} textColor="#d8cbb8" />
      </div>

      <GuestBook weddingId={info.weddingId} apiUrl={info.apiUrl} variant="dark" accentColor={GOLD} sectionBg={BOOK_DARK} cardsPerRow={4} />

      {lightboxIdx !== null && (
        <Lightbox photos={galleryPhotos(allPhotos, info.live)} currentIndex={lightboxIdx}
          onClose={() => setLightboxIdx(null)} onNavigate={setLightboxIdx} />
      )}
    </div>
  );
}

export function BookTheme2({ chapters, wedding, apiUrl }: FlexibleThemeProps) {
  return (
    <ThemeInfoProvider value={themeInfo(wedding, apiUrl, "demo-kniha-2")}>
      <BookTheme2View chapters={chapters} />
    </ThemeInfoProvider>
  );
}
