"use client";
/**
 * Justified-gallery layout.
 *
 * Photos are grouped into rows. Every photo in the same row shares the
 * same fixed pixel height; widths differ by orientation so portrait shots
 * are narrower and landscape shots are wider — exactly like a magazine or
 * a print photo book.  All rows align perfectly at top and bottom.
 *
 * Clicking any photo opens a fullscreen lightbox with prev/next navigation.
 * On mobile (< md) each photo stacks in a single column.
 */

import { useState } from "react";
import Image from "next/image";
import { Photo } from "@/data/photos";
import { Lightbox } from "@/components/Lightbox";

// ── flex ratios ──────────────────────────────────────────────────────────────
const FLEX_PORTRAIT  = 0.667; // 2:3
const FLEX_LANDSCAPE = 1.5;   // 3:2

function flexFor(photo: Photo): number {
  return photo.portrait ? FLEX_PORTRAIT : FLEX_LANDSCAPE;
}

// ── row grouping ─────────────────────────────────────────────────────────────
function groupRows(photos: Photo[]): Photo[][] {
  const n = photos.length;
  if (n <= 2)  return [photos];
  if (n === 4) return [photos.slice(0, 2), photos.slice(2)];
  const rows: Photo[][] = [];
  for (let i = 0; i < n; i += 3) rows.push(photos.slice(i, i + 3));
  return rows;
}

// ── caption overlay ──────────────────────────────────────────────────────────
function CaptionOverlay({ caption, textClass }: { caption: string; textClass: string }) {
  return (
    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent px-3 py-3 pointer-events-none">
      <p className={`${textClass} leading-snug`}>{caption}</p>
    </div>
  );
}

// ── public props ─────────────────────────────────────────────────────────────
export interface JustifiedGalleryProps {
  photos: Photo[];
  rowHeight?: number;
  cellClass?: string;
  captionClass?: string;
  gap?: string;
  rounded?: string;
}

export function JustifiedGallery({
  photos,
  rowHeight = 360,
  cellClass = "",
  captionClass = "text-white text-xs tracking-wide",
  gap = "gap-3",
  rounded = "",
}: JustifiedGalleryProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const rows = groupRows(photos);
  const twoPhotoHeight = Math.round(rowHeight * 1.22);

  // Shared cell inner content — reused for both mobile and desktop
  function PhotoCell({
    photo,
    index,
    style,
    className,
    sizes,
  }: {
    photo: Photo;
    index: number;
    style?: React.CSSProperties;
    className: string;
    sizes: string;
  }) {
    return (
      <div
        className={`relative overflow-hidden group cursor-pointer ${rounded} ${cellClass} ${className}`}
        style={style}
        onClick={() => setLightboxIndex(index)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === "Enter" && setLightboxIndex(index)}
        aria-label={photo.caption ?? "Open photo"}
      >
        <Image
          src={photo.src}
          alt={photo.caption ?? "Wedding photo"}
          fill
          className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
          style={{ objectPosition: photo.objectPosition ?? "center" }}
          sizes={sizes}
        />
        {/* Zoom hint on hover */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300 flex items-center justify-center">
          <svg
            className="w-8 h-8 text-white opacity-0 group-hover:opacity-60 transition-opacity duration-300 drop-shadow-lg"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0zm-2 0h-4m2-2v4" />
          </svg>
        </div>
        {photo.caption && (
          <CaptionOverlay caption={photo.caption} textClass={captionClass} />
        )}
      </div>
    );
  }

  return (
    <>
      {/* ── MOBILE: single column ─────────────────────────────────────── */}
      <div className={`flex flex-col ${gap} md:hidden`}>
        {photos.map((photo, i) => (
          <PhotoCell
            key={photo.id}
            photo={photo}
            index={i}
            className="aspect-[3/2]"
            sizes="100vw"
          />
        ))}
      </div>

      {/* ── DESKTOP: justified flex rows ──────────────────────────────── */}
      <div className={`hidden md:flex flex-col ${gap}`}>
        {rows.map((row, ri) => {
          const h =
            row.length === 1 ? Math.round(rowHeight * 0.72)
            : row.length === 2 ? twoPhotoHeight
            : rowHeight;

          if (row.length === 1) {
            const p = row[0];
            const globalIdx = photos.indexOf(p);
            return (
              <PhotoCell
                key={ri}
                photo={p}
                index={globalIdx}
                className="w-full"
                style={{ height: h }}
                sizes="100vw"
              />
            );
          }

          return (
            <div key={ri} className={`flex ${gap}`} style={{ height: h }}>
              {row.map((photo) => {
                const globalIdx = photos.indexOf(photo);
                return (
                  <PhotoCell
                    key={photo.id}
                    photo={photo}
                    index={globalIdx}
                    className=""
                    style={{ flex: flexFor(photo) }}
                    sizes="(max-width: 1280px) 50vw, 33vw"
                  />
                );
              })}
            </div>
          );
        })}
      </div>

      {/* ── Lightbox ──────────────────────────────────────────────────── */}
      {lightboxIndex !== null && (
        <Lightbox
          photos={photos}
          currentIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onNavigate={setLightboxIndex}
        />
      )}
    </>
  );
}
