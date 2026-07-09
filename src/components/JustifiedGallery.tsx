"use client";
/**
 * Justified-gallery layout.
 * In edit mode (EditorContext present): renders PhotoSlot instead of Image,
 * disables lightbox (PhotoSlot overlay intercepts clicks).
 */

import { useState } from "react";
import { Photo } from "@/data/photos";
import { Lightbox } from "@/components/Lightbox";
import { PhotoSlot } from "@/components/editor/PhotoSlot";
import { useEditor } from "@/components/editor/EditorContext";
import type { PhotoCrop } from "@/types/editor";

// ── flex ratios ──────────────────────────────────────────────────────────────
const FLEX_PORTRAIT  = 0.667;
const FLEX_LANDSCAPE = 1.5;

function flexFor(photo: Photo): number {
  return photo.portrait ? FLEX_PORTRAIT : FLEX_LANDSCAPE;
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
  const editor = useEditor();

  const rows = groupRows(photos);
  const twoPhotoHeight = Math.round(rowHeight * 1.22);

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
    const Tag = editor ? "div" : "div"; // always div; click handled inside
    return (
      <div
        className={`relative overflow-hidden group cursor-pointer ${rounded} ${cellClass} ${className}`}
        style={style}
        onClick={editor ? undefined : () => setLightboxIndex(index)}
        role={editor ? undefined : "button"}
        tabIndex={editor ? undefined : 0}
        onKeyDown={editor ? undefined : (e) => e.key === "Enter" && setLightboxIndex(index)}
        aria-label={editor ? undefined : (photo.caption ?? "Open photo")}
      >
        <PhotoSlot
          slotId={photo.id}
          defaultSrc={photo.src}
          defaultCrop={parseCrop(photo.objectPosition)}
          portrait={photo.portrait}
          sizes={sizes}
          className={editor ? "" : "object-cover transition-transform duration-700 group-hover:scale-[1.03]"}
        />

        {/* Zoom hint (view mode only) */}
        {!editor && (
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300 flex items-center justify-center pointer-events-none">
            <svg className="w-8 h-8 text-white opacity-0 group-hover:opacity-60 transition-opacity duration-300 drop-shadow-lg"
              fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0zm-2 0h-4m2-2v4" />
            </svg>
          </div>
        )}

        {photo.caption && !editor && (
          <CaptionOverlay caption={photo.caption} textClass={captionClass} />
        )}
      </div>
    );
  }

  return (
    <>
      {/* MOBILE: single column */}
      <div className={`flex flex-col ${gap} md:hidden`}>
        {photos.map((photo, i) => (
          <PhotoCell key={photo.id} photo={photo} index={i} className="aspect-[3/2]" sizes="100vw" />
        ))}
      </div>

      {/* DESKTOP: justified flex rows */}
      <div className={`hidden md:flex flex-col ${gap}`}>
        {rows.map((row, ri) => {
          const h = row.length === 1 ? Math.round(rowHeight * 0.72)
            : row.length === 2 ? twoPhotoHeight
            : rowHeight;

          if (row.length === 1) {
            const p = row[0];
            return (
              <PhotoCell key={ri} photo={p} index={photos.indexOf(p)}
                className="w-full" style={{ height: h }} sizes="100vw" />
            );
          }

          return (
            <div key={ri} className={`flex ${gap}`} style={{ height: h }}>
              {row.map((photo) => (
                <PhotoCell key={photo.id} photo={photo} index={photos.indexOf(photo)}
                  className="" style={{ flex: flexFor(photo) }} sizes="(max-width: 1280px) 50vw, 33vw" />
              ))}
            </div>
          );
        })}
      </div>

      {!editor && lightboxIndex !== null && (
        <Lightbox photos={photos} currentIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)} onNavigate={setLightboxIndex} />
      )}
    </>
  );
}
