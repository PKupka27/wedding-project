"use client";

import { useState, useMemo, useCallback, useRef } from "react";
import Image from "next/image";
import { Chapter, Photo, weddingInfo } from "@/data/photos";
import { ThemeDropdown } from "@/components/ThemeDropdown";
import { Lightbox } from "@/components/Lightbox";

type Props = { chapters: Chapter[] };

type BookPage =
  | { kind: "cover" }
  | { kind: "photos"; photos: Photo[]; photoStart: number }
  | { kind: "end" };

function buildPages(chapters: Chapter[]): BookPage[] {
  const allPhotos = chapters.flatMap((ch) => ch.photos);
  const pages: BookPage[] = [{ kind: "cover" }];
  let photoStart = 0;
  for (let i = 0; i < allPhotos.length; i += 5) {
    const slice = allPhotos.slice(i, i + 5);
    pages.push({ kind: "photos", photos: slice, photoStart });
    photoStart += slice.length;
  }
  pages.push({ kind: "end" });
  return pages;
}

function PhotoGrid({
  photos,
  photoStart,
  onPhotoClick,
}: {
  photos: Photo[];
  photoStart: number;
  onPhotoClick: (idx: number) => void;
}) {
  const n = photos.length;

  if (n >= 5) {
    return (
      <div className="flex flex-col gap-1 w-full h-full min-h-0">
        <div className="flex gap-1 flex-[3] min-h-0">
          <button
            type="button"
            className="relative flex-[3] min-w-0 overflow-hidden group"
            onClick={() => onPhotoClick(photoStart)}
          >
            <Image
              src={photos[0].src}
              alt={photos[0].caption ?? ""}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
              sizes="200px"
              style={{ objectPosition: photos[0].objectPosition ?? "center" }}
            />
          </button>
          <button
            type="button"
            className="relative flex-[2] min-w-0 overflow-hidden group"
            onClick={() => onPhotoClick(photoStart + 1)}
          >
            <Image
              src={photos[1].src}
              alt={photos[1].caption ?? ""}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
              sizes="150px"
              style={{ objectPosition: photos[1].objectPosition ?? "center" }}
            />
          </button>
        </div>
        <div className="flex gap-1 flex-[2] min-h-0">
          {photos.slice(2, 5).map((p, i) => (
            <button
              key={p.id}
              type="button"
              className="relative flex-1 min-w-0 overflow-hidden group"
              onClick={() => onPhotoClick(photoStart + 2 + i)}
            >
              <Image
                src={p.src}
                alt={p.caption ?? ""}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-300"
                sizes="120px"
                style={{ objectPosition: p.objectPosition ?? "center" }}
              />
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (n === 4) {
    return (
      <div className="flex flex-col gap-1 w-full h-full min-h-0">
        <div className="flex gap-1 flex-[3] min-h-0">
          <button
            type="button"
            className="relative flex-[2] min-w-0 overflow-hidden group"
            onClick={() => onPhotoClick(photoStart)}
          >
            <Image
              src={photos[0].src}
              alt=""
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
              sizes="180px"
              style={{ objectPosition: photos[0].objectPosition ?? "center" }}
            />
          </button>
          <div className="flex flex-col gap-1 flex-[1]">
            {[1, 2].map((i) => (
              <button
                key={i}
                type="button"
                className="relative flex-1 overflow-hidden group"
                onClick={() => onPhotoClick(photoStart + i)}
              >
                <Image
                  src={photos[i].src}
                  alt=""
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                  sizes="100px"
                  style={{ objectPosition: photos[i].objectPosition ?? "center" }}
                />
              </button>
            ))}
          </div>
        </div>
        <button
          type="button"
          className="relative flex-[2] min-h-0 overflow-hidden group"
          onClick={() => onPhotoClick(photoStart + 3)}
        >
          <Image
            src={photos[3].src}
            alt=""
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            sizes="280px"
            style={{ objectPosition: photos[3].objectPosition ?? "center" }}
          />
        </button>
      </div>
    );
  }

  // 1–3 photos: horizontal row
  return (
    <div className="flex gap-1 w-full h-full min-h-0">
      {photos.map((p, i) => (
        <button
          key={p.id}
          type="button"
          className="relative flex-1 min-h-0 overflow-hidden group"
          onClick={() => onPhotoClick(photoStart + i)}
        >
          <Image
            src={p.src}
            alt={p.caption ?? ""}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            sizes="200px"
            style={{ objectPosition: p.objectPosition ?? "center" }}
          />
        </button>
      ))}
    </div>
  );
}

function PageView({
  page,
  pageNumber,
  onPhotoClick,
}: {
  page: BookPage;
  pageNumber: number;
  onPhotoClick: (idx: number) => void;
}) {
  if (page.kind === "cover") {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center text-center px-8 bg-[#fdfaf5] select-none">
        <div className="w-10 h-px bg-amber-400 mb-6" />
        <p
          className="text-[9px] tracking-[0.4em] text-amber-700 uppercase mb-4"
          style={{ fontFamily: "var(--font-lato)" }}
        >
          Svatební fotoknihovna
        </p>
        <h1
          className="text-3xl text-stone-800 leading-tight"
          style={{ fontFamily: "var(--font-playfair)" }}
        >
          {weddingInfo.coupleNames}
        </h1>
        <p
          className="text-[10px] text-stone-500 tracking-widest mt-3"
          style={{ fontFamily: "var(--font-lato)" }}
        >
          {weddingInfo.date}
        </p>
        <div className="w-10 h-px bg-amber-400 mt-6" />
      </div>
    );
  }

  if (page.kind === "end") {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center text-center px-8 bg-[#fdfaf5] select-none">
        <p
          className="text-xl text-stone-700 italic leading-relaxed"
          style={{ fontFamily: "var(--font-playfair)" }}
        >
          &ldquo;{weddingInfo.closingQuote}&rdquo;
        </p>
        <div className="w-10 h-px bg-amber-400 my-6" />
        <p
          className="text-[9px] text-stone-400 tracking-widest uppercase"
          style={{ fontFamily: "var(--font-lato)" }}
        >
          {weddingInfo.photographer}
        </p>
      </div>
    );
  }

  return (
    <div className="w-full h-full p-3 flex flex-col bg-[#fdfaf5]">
      <div className="flex-1 min-h-0">
        <PhotoGrid
          photos={page.photos}
          photoStart={page.photoStart}
          onPhotoClick={onPhotoClick}
        />
      </div>
      <p
        className="text-right text-[9px] text-stone-300 mt-1.5 select-none tabular-nums"
        style={{ fontFamily: "var(--font-lato)" }}
      >
        {pageNumber}
      </p>
    </div>
  );
}

const SPINE = 14; // px

export function BookTheme({ chapters }: Props) {
  const pages = useMemo(() => buildPages(chapters), [chapters]);
  const allPhotos = useMemo(() => chapters.flatMap((ch) => ch.photos), [chapters]);

  // rightIdx: index of the page shown on the RIGHT side of the book.
  // Left side shows pages[rightIdx - 1], or blank if rightIdx === 0.
  const [rightIdx, setRightIdx] = useState(0);
  const [flipping, setFlipping] = useState<"forward" | "backward" | null>(null);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const canGoForward = rightIdx < pages.length - 1 && flipping === null;
  const canGoBack = rightIdx > 0 && flipping === null;

  const flipForward = useCallback(() => {
    if (!canGoForward) return;
    setFlipping("forward");
    setTimeout(() => {
      setRightIdx((i) => i + 1);
      setFlipping(null);
    }, 660);
  }, [canGoForward]);

  const flipBackward = useCallback(() => {
    if (!canGoBack) return;
    setFlipping("backward");
    setTimeout(() => {
      setRightIdx((i) => i - 1);
      setFlipping(null);
    }, 660);
  }, [canGoBack]);

  const handlePhoto = useCallback((idx: number) => setLightboxIdx(idx), []);

  // ── Touch / swipe ──────────────────────────────────────────────────────
  const touchStartX = useRef<number | null>(null);
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  }, []);
  const handleTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      if (touchStartX.current === null) return;
      const dx = e.changedTouches[0].clientX - touchStartX.current;
      touchStartX.current = null;
      if (Math.abs(dx) < 40) return;
      if (dx < 0) flipForward();
      else flipBackward();
    },
    [flipForward, flipBackward],
  );

  const leftPage = rightIdx > 0 ? pages[rightIdx - 1] : null;
  const rightPage = pages[rightIdx];
  // Revealed behind forward flipper (new right page):
  const nextPage = rightIdx < pages.length - 1 ? pages[rightIdx + 1] : null;
  // Revealed behind backward flipper (new left page):
  const prevPage = rightIdx >= 2 ? pages[rightIdx - 2] : null;

  const halfWidth = `calc(50% - ${SPINE / 2}px)`;

  return (
    <div
      className="min-h-screen bg-stone-900 flex flex-col"
      style={{ fontFamily: "var(--font-lato)" }}
    >
      {/* ── NAV ── */}
      <nav className="fixed top-0 inset-x-0 z-50 bg-stone-900/96 backdrop-blur-sm border-b border-stone-700/50">
        <div className="max-w-5xl mx-auto px-5 py-3 flex items-center justify-between gap-4">
          <span
            className="text-lg text-stone-200 tracking-wide"
            style={{ fontFamily: "var(--font-playfair)" }}
          >
            {weddingInfo.coupleNames}
          </span>
          <ThemeDropdown currentThemeId="kniha" variant="dark" />
        </div>
      </nav>

      {/* ── BOOK STAGE (desktop) ── */}
      <div className="flex-1 hidden md:flex flex-col items-center justify-center pt-20 pb-8 px-4">
        {/* Perspective wrapper */}
        <div style={{ perspective: "2500px", width: "min(92vw, 880px)" }}>
          {/* Book shadow */}
          <div
            className="mx-auto"
            style={{
              width: "96%",
              height: "18px",
              background: "radial-gradient(ellipse, rgba(0,0,0,0.55) 0%, transparent 70%)",
              marginBottom: "-8px",
              position: "relative",
              zIndex: 0,
            }}
          />

          {/* Book block */}
          <div
            className="relative flex mx-auto rounded-sm"
            style={{
              height: "min(62vh, 560px)",
              boxShadow: "0 20px 60px rgba(0,0,0,0.7), 0 4px 16px rgba(0,0,0,0.5)",
            }}
          >
            {/* Page stack illusion (right edge) */}
            <div
              className="absolute rounded-r-sm"
              style={{
                top: "4px",
                bottom: "4px",
                right: "-3px",
                width: "6px",
                background: "#e7e2d8",
                zIndex: 0,
              }}
            />
            <div
              className="absolute rounded-r-sm"
              style={{
                top: "6px",
                bottom: "6px",
                right: "-5px",
                width: "5px",
                background: "#d9d3c7",
                zIndex: 0,
              }}
            />

            {/* ── LEFT PANEL ── */}
            <div
              className="relative overflow-hidden rounded-l-sm"
              style={{ width: halfWidth, zIndex: 1 }}
            >
              {/* Base content (revealed during backward flip) */}
              {flipping === "backward" ? (
                prevPage ? (
                  <PageView page={prevPage} pageNumber={rightIdx - 2} onPhotoClick={() => {}} />
                ) : (
                  <div className="w-full h-full bg-[#f5f0e8]" />
                )
              ) : leftPage ? (
                <PageView page={leftPage} pageNumber={rightIdx - 1} onPhotoClick={handlePhoto} />
              ) : (
                <div className="w-full h-full bg-[#f5f0e8]" />
              )}

              {/* Spine shadow overlay */}
              <div
                className="absolute inset-y-0 right-0 w-10 pointer-events-none"
                style={{
                  background:
                    "linear-gradient(to left, rgba(0,0,0,0.18) 0%, transparent 100%)",
                }}
              />
            </div>

            {/* ── SPINE ── */}
            <div
              className="relative flex-none"
              style={{
                width: `${SPINE}px`,
                zIndex: 20,
                background:
                  "linear-gradient(to right, #3d3934 0%, #6b6560 35%, #57524e 55%, #3d3934 100%)",
                boxShadow:
                  "inset 3px 0 6px rgba(255,255,255,0.06), inset -3px 0 6px rgba(0,0,0,0.4)",
              }}
            />

            {/* ── RIGHT PANEL ── */}
            <div
              className="relative overflow-hidden rounded-r-sm"
              style={{ width: halfWidth, zIndex: 1 }}
            >
              {/* Base content (revealed during forward flip) */}
              {flipping === "forward" ? (
                nextPage ? (
                  <PageView page={nextPage} pageNumber={rightIdx + 1} onPhotoClick={() => {}} />
                ) : (
                  <div className="w-full h-full bg-[#f5f0e8]" />
                )
              ) : rightPage ? (
                <PageView page={rightPage} pageNumber={rightIdx} onPhotoClick={handlePhoto} />
              ) : (
                <div className="w-full h-full bg-[#f5f0e8]" />
              )}

              {/* Spine shadow overlay */}
              <div
                className="absolute inset-y-0 left-0 w-10 pointer-events-none"
                style={{
                  background:
                    "linear-gradient(to right, rgba(0,0,0,0.18) 0%, transparent 100%)",
                }}
              />
            </div>

            {/* ── LEFT CLICK ZONE (go backward) ── */}
            {canGoBack && (
              <button
                type="button"
                onClick={flipBackward}
                aria-label="Předchozí stránka"
                className="absolute top-0 bottom-0 left-0 group flex items-center justify-start pl-2"
                style={{ width: "18%", zIndex: 5, cursor: "w-resize" }}
              >
                <div
                  className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center rounded-full"
                  style={{
                    width: "36px",
                    height: "36px",
                    background: "rgba(0,0,0,0.35)",
                    backdropFilter: "blur(4px)",
                  }}
                >
                  <svg className="w-5 h-5 text-white/80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M15 19l-7-7 7-7" />
                  </svg>
                </div>
              </button>
            )}

            {/* ── RIGHT CLICK ZONE (go forward) ── */}
            {canGoForward && (
              <button
                type="button"
                onClick={flipForward}
                aria-label="Další stránka"
                className="absolute top-0 bottom-0 right-0 group flex items-center justify-end pr-2"
                style={{ width: "18%", zIndex: 5, cursor: "e-resize" }}
              >
                <div
                  className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center rounded-full"
                  style={{
                    width: "36px",
                    height: "36px",
                    background: "rgba(0,0,0,0.35)",
                    backdropFilter: "blur(4px)",
                  }}
                >
                  <svg className="w-5 h-5 text-white/80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </button>
            )}

            {/* ── FORWARD FLIPPER (right page turns to left) ── */}
            {flipping === "forward" && rightPage && (
              <div
                className="book-flip-fwd absolute top-0 bottom-0"
                style={{
                  left: `calc(${halfWidth} + ${SPINE}px)`,
                  width: halfWidth,
                  transformOrigin: "left center",
                  transformStyle: "preserve-3d",
                  zIndex: 10,
                }}
              >
                {/* Front face */}
                <div
                  className="absolute inset-0"
                  style={{ backfaceVisibility: "hidden" }}
                >
                  <PageView
                    page={rightPage}
                    pageNumber={rightIdx}
                    onPhotoClick={() => {}}
                  />
                  {/* Page-turn shadow on leading edge */}
                  <div
                    className="absolute inset-y-0 left-0 w-6 pointer-events-none"
                    style={{
                      background:
                        "linear-gradient(to right, rgba(0,0,0,0.15) 0%, transparent 100%)",
                    }}
                  />
                </div>
                {/* Back face (lands on left, shows same content) */}
                <div
                  className="absolute inset-0"
                  style={{
                    backfaceVisibility: "hidden",
                    transform: "rotateY(180deg)",
                  }}
                >
                  <PageView
                    page={rightPage}
                    pageNumber={rightIdx}
                    onPhotoClick={() => {}}
                  />
                  <div
                    className="absolute inset-y-0 right-0 w-6 pointer-events-none"
                    style={{
                      background:
                        "linear-gradient(to left, rgba(0,0,0,0.15) 0%, transparent 100%)",
                    }}
                  />
                </div>
              </div>
            )}

            {/* ── BACKWARD FLIPPER (left page turns to right) ── */}
            {flipping === "backward" && leftPage && (
              <div
                className="book-flip-bwd absolute top-0 bottom-0"
                style={{
                  left: 0,
                  width: halfWidth,
                  transformOrigin: "right center",
                  transformStyle: "preserve-3d",
                  zIndex: 10,
                }}
              >
                {/* Front face */}
                <div
                  className="absolute inset-0"
                  style={{ backfaceVisibility: "hidden" }}
                >
                  <PageView
                    page={leftPage}
                    pageNumber={rightIdx - 1}
                    onPhotoClick={() => {}}
                  />
                  <div
                    className="absolute inset-y-0 right-0 w-6 pointer-events-none"
                    style={{
                      background:
                        "linear-gradient(to left, rgba(0,0,0,0.15) 0%, transparent 100%)",
                    }}
                  />
                </div>
                {/* Back face (lands on right, shows same content) */}
                <div
                  className="absolute inset-0"
                  style={{
                    backfaceVisibility: "hidden",
                    transform: "rotateY(180deg)",
                  }}
                >
                  <PageView
                    page={leftPage}
                    pageNumber={rightIdx - 1}
                    onPhotoClick={() => {}}
                  />
                  <div
                    className="absolute inset-y-0 left-0 w-6 pointer-events-none"
                    style={{
                      background:
                        "linear-gradient(to right, rgba(0,0,0,0.15) 0%, transparent 100%)",
                    }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ── NAVIGATION ── */}
        <div className="flex items-center gap-10 mt-7">
          <button
            onClick={flipBackward}
            disabled={!canGoBack}
            className="flex items-center gap-2 text-stone-400 hover:text-amber-400 disabled:opacity-20 disabled:cursor-not-allowed transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 19l-7-7 7-7" />
            </svg>
            <span className="text-xs tracking-widest uppercase">Zpět</span>
          </button>

          <span
            className="text-stone-600 text-xs tabular-nums"
            style={{ fontFamily: "var(--font-lato)" }}
          >
            {rightIdx + 1} / {pages.length}
          </span>

          <button
            onClick={flipForward}
            disabled={!canGoForward}
            className="flex items-center gap-2 text-stone-400 hover:text-amber-400 disabled:opacity-20 disabled:cursor-not-allowed transition-colors"
          >
            <span className="text-xs tracking-widest uppercase">Dále</span>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>

        <p className="text-stone-700 text-[10px] tracking-widest mt-2 uppercase select-none text-center">
          otočení stránky · klikněte na foto pro detail
        </p>
      </div>

      {/* ── MOBILE VIEW ── */}
      <div
        className="md:hidden flex-1 flex flex-col pt-16"
        style={{ touchAction: "none" }}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* Perspective wrapper (no overflow:hidden here so 3D isn't clipped) */}
        <div className="flex-1 flex flex-col px-4 pb-2" style={{ perspective: "1200px" }}>
          <div className="relative flex-1">
            {/* Shadow */}
            <div
              className="absolute bottom-0 inset-x-6 pointer-events-none"
              style={{
                height: "18px",
                background: "radial-gradient(ellipse, rgba(0,0,0,0.5) 0%, transparent 70%)",
                transform: "translateY(10px)",
                zIndex: 0,
              }}
            />

            {/* Page block — overflow:hidden clips the flip at ±90° boundary */}
            <div
              className="absolute inset-0 rounded-sm shadow-2xl overflow-hidden"
              style={{ zIndex: 1 }}
            >
              {/* Base content: shown behind the flipper during animation */}
              {flipping === "forward" && nextPage ? (
                <PageView page={nextPage} pageNumber={rightIdx + 1} onPhotoClick={() => {}} />
              ) : flipping === "backward" && leftPage ? (
                <PageView page={leftPage} pageNumber={rightIdx - 1} onPhotoClick={() => {}} />
              ) : (
                <PageView page={pages[rightIdx]} pageNumber={rightIdx} onPhotoClick={handlePhoto} />
              )}

              {/* Spine-side gradient depth hint */}
              <div
                className="absolute inset-y-0 left-0 w-6 pointer-events-none"
                style={{ background: "linear-gradient(to right, rgba(0,0,0,0.12), transparent)", zIndex: 2 }}
              />

              {/* ── FORWARD FLIPPER (current page peels from right to left) ── */}
              {flipping === "forward" && (
                <div
                  className="book-flip-fwd absolute inset-0"
                  style={{
                    transformOrigin: "left center",
                    transformStyle: "preserve-3d",
                    zIndex: 10,
                  }}
                >
                  <div className="absolute inset-0" style={{ backfaceVisibility: "hidden" }}>
                    <PageView page={pages[rightIdx]} pageNumber={rightIdx} onPhotoClick={() => {}} />
                    {/* Trailing edge shadow as page lifts */}
                    <div
                      className="absolute inset-y-0 right-0 w-8 pointer-events-none"
                      style={{ background: "linear-gradient(to left, rgba(0,0,0,0.2), transparent)" }}
                    />
                  </div>
                  <div
                    className="absolute inset-0"
                    style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
                  >
                    <PageView page={pages[rightIdx]} pageNumber={rightIdx} onPhotoClick={() => {}} />
                  </div>
                </div>
              )}

              {/* ── BACKWARD FLIPPER (current page peels from left to right) ── */}
              {flipping === "backward" && (
                <div
                  className="book-flip-bwd absolute inset-0"
                  style={{
                    transformOrigin: "right center",
                    transformStyle: "preserve-3d",
                    zIndex: 10,
                  }}
                >
                  <div className="absolute inset-0" style={{ backfaceVisibility: "hidden" }}>
                    <PageView page={pages[rightIdx]} pageNumber={rightIdx} onPhotoClick={() => {}} />
                    <div
                      className="absolute inset-y-0 left-0 w-8 pointer-events-none"
                      style={{ background: "linear-gradient(to right, rgba(0,0,0,0.2), transparent)" }}
                    />
                  </div>
                  <div
                    className="absolute inset-0"
                    style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
                  >
                    <PageView page={pages[rightIdx]} pageNumber={rightIdx} onPhotoClick={() => {}} />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Counter + swipe hint */}
        <div
          className="text-center py-3 select-none"
          style={{ fontFamily: "var(--font-lato)" }}
        >
          <p className="text-stone-500 text-xs tabular-nums">
            {rightIdx + 1} / {pages.length}
          </p>
          <p className="text-stone-700 text-[10px] tracking-widest mt-1 uppercase">
            přejeďte pro otočení stránky
          </p>
        </div>
      </div>

      {/* ── LIGHTBOX ── */}
      {lightboxIdx !== null && (
        <Lightbox
          photos={allPhotos}
          currentIndex={lightboxIdx}
          onClose={() => setLightboxIdx(null)}
          onNavigate={setLightboxIdx}
        />
      )}
    </div>
  );
}
