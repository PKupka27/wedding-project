"use client";

import { useEffect, useRef } from "react";
import { LikeButton } from "@/components/LikeButton";
import type { PhotoLikesApi } from "@/hooks/usePhotoLikes";

/**
 * Fotky z /public servírujeme přes Next image optimizer (WebP/AVIF, zmenšené),
 * jinak by lightbox stahoval originály (1–2 MB na fotku).
 *
 * Relativní /_next/image na hlavní doméně (multi-zone rewrite /album…) obsluhuje
 * marketingový web a vrací 404. Použijeme stejnou cestu jako images.path
 * v next.config.ts, aby optimalizace vždy běžela na album app.
 */
const IMAGE_PATH =
  process.env.NEXT_PUBLIC_IMAGE_PATH ??
  (process.env.NODE_ENV === "production"
    ? "https://album.dneszitranavzdy.cz/_next/image"
    : "/_next/image");

function optimized(src: string, w: number) {
  if (!src.startsWith("/") || src.startsWith("/_next/")) return src;
  return `${IMAGE_PATH}?url=${encodeURIComponent(src)}&w=${w}&q=75`;
}
const WIDTHS = [828, 1200, 1920, 2048];

interface LightboxPhoto {
  id: string;
  src: string;
  portrait?: boolean;
  caption?: string;
  objectPosition?: string;
}

interface Props {
  photos: LightboxPhoto[];
  currentIndex: number;
  onClose: () => void;
  onNavigate: (index: number) => void;
  /** Volitelné lajky – když chybí, srdíčko se nezobrazí. */
  likes?: PhotoLikesApi;
}

export function Lightbox({ photos, currentIndex, onClose, onNavigate, likes }: Props) {
  const photo = photos[currentIndex];
  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex < photos.length - 1;

  // Keyboard navigation
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape")     onClose();
      if (e.key === "ArrowLeft"  && hasPrev) onNavigate(currentIndex - 1);
      if (e.key === "ArrowRight" && hasNext) onNavigate(currentIndex + 1);
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [currentIndex, hasPrev, hasNext, onClose, onNavigate]);

  // Swipe na mobilu
  const touchX = useRef<number | null>(null);
  function onTouchStart(e: React.TouchEvent) { touchX.current = e.touches[0].clientX; }
  function onTouchEnd(e: React.TouchEvent) {
    if (touchX.current == null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) < 50) return;
    if (dx < 0 && hasNext) onNavigate(currentIndex + 1);
    if (dx > 0 && hasPrev) onNavigate(currentIndex - 1);
  }

  // Přednačíst sousední fotky → okamžité listování
  useEffect(() => {
    [currentIndex - 1, currentIndex + 1].forEach((i) => {
      const p = photos[i];
      if (p) { const img = new Image(); img.src = optimized(p.src, 1920); }
    });
  }, [currentIndex, photos]);

  // Focus na zavírací tlačítko + návrat focusu po zavření
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    return () => prev?.focus?.();
  }, []);

  // Lock body scroll
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  return (
    /* Backdrop — click closes */
    <div
      className="fixed inset-0 z-[300] bg-black/92 backdrop-blur-sm flex items-center justify-center"
      onClick={onClose}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      role="dialog"
      aria-modal="true"
      aria-label={`Fotografie ${currentIndex + 1} z ${photos.length}`}
    >
      {/* ── Close button ─────────────────────────────────────────────── */}
      <button
        ref={closeRef}
        className="absolute top-4 right-5 p-2 text-white/60 hover:text-white focus-visible:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white/70 rounded-full transition-colors"
        onClick={onClose}
        aria-label="Zavřít (Esc)"
      >
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>

      {/* ── Prev arrow ───────────────────────────────────────────────── */}
      {hasPrev && (
        <button
          className="absolute left-1 md:left-6 top-1/2 -translate-y-1/2 p-2 text-white/60 hover:text-white focus-visible:text-white transition-colors z-10"
          onClick={(e) => { e.stopPropagation(); onNavigate(currentIndex - 1); }}
          aria-label="Předchozí fotka"
        >
          <svg className="w-10 h-10 md:w-14 md:h-14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
      )}

      {/* ── Next arrow ───────────────────────────────────────────────── */}
      {hasNext && (
        <button
          className="absolute right-1 md:right-6 top-1/2 -translate-y-1/2 p-2 text-white/60 hover:text-white focus-visible:text-white transition-colors z-10"
          onClick={(e) => { e.stopPropagation(); onNavigate(currentIndex + 1); }}
          aria-label="Další fotka"
        >
          <svg className="w-10 h-10 md:w-14 md:h-14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      )}

      {/* ── Photo + caption — click inside does NOT close ────────────── */}
      <div
        className="flex flex-col items-center gap-4 px-14 md:px-20 max-w-full"
        onClick={(e) => e.stopPropagation()}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          key={photo.src}
          src={optimized(photo.src, 1920)}
          srcSet={photo.src.startsWith("/") ? WIDTHS.map((w) => `${optimized(photo.src, w)} ${w}w`).join(", ") : undefined}
          sizes="88vw"
          alt={photo.caption ?? `Svatební fotografie ${currentIndex + 1} z ${photos.length}`}
          decoding="async"
          className="max-h-[82vh] max-w-[88vw] w-auto h-auto select-none"
          style={{ objectFit: "contain" }}
          draggable={false}
        />
        {likes && <LikeButton photoId={photo.id} likes={likes} />}
        {photo.caption && (
          <p className="text-white/65 text-sm italic tracking-wide text-center max-w-xl">
            {photo.caption}
          </p>
        )}
      </div>

      {/* ── Counter ──────────────────────────────────────────────────── */}
      <p className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/50 text-xs tracking-widest tabular-nums" aria-hidden="true">
        {currentIndex + 1} / {photos.length}
      </p>
    </div>
  );
}