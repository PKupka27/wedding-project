"use client";

import { useEffect } from "react";
import { LikeButton } from "@/components/LikeButton";
import type { PhotoLikesApi } from "@/hooks/usePhotoLikes";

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
    >
      {/* ── Close button ─────────────────────────────────────────────── */}
      <button
        className="absolute top-4 right-5 text-white/50 hover:text-white transition-colors"
        onClick={onClose}
        aria-label="Close"
      >
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>

      {/* ── Prev arrow ───────────────────────────────────────────────── */}
      {hasPrev && (
        <button
          className="absolute left-3 md:left-6 top-1/2 -translate-y-1/2 text-white/50 hover:text-white transition-colors z-10"
          onClick={(e) => { e.stopPropagation(); onNavigate(currentIndex - 1); }}
          aria-label="Previous photo"
        >
          <svg className="w-10 h-10 md:w-14 md:h-14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
      )}

      {/* ── Next arrow ───────────────────────────────────────────────── */}
      {hasNext && (
        <button
          className="absolute right-3 md:right-6 top-1/2 -translate-y-1/2 text-white/50 hover:text-white transition-colors z-10"
          onClick={(e) => { e.stopPropagation(); onNavigate(currentIndex + 1); }}
          aria-label="Next photo"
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
          src={photo.src}
          alt={photo.caption ?? "Wedding photo"}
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
      <p className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/30 text-xs tracking-widest tabular-nums">
        {currentIndex + 1} / {photos.length}
      </p>
    </div>
  );
}
