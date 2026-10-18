"use client";

import type { PhotoLikesApi } from "@/hooks/usePhotoLikes";

interface Props {
  photoId: string;
  likes: PhotoLikesApi;
  className?: string;
}

/** Srdíčko s počtem lajků (použito v Lightboxu). */
export function LikeButton({ photoId, likes, className = "" }: Props) {
  const liked = likes.liked(photoId);
  const count = likes.count(photoId);
  return (
    <button
      type="button"
      onClick={(e) => { e.stopPropagation(); likes.toggle(photoId); }}
      aria-pressed={liked}
      aria-label={liked ? "Odebrat srdíčko" : "Dát fotce srdíčko"}
      className={`group inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm text-white/85 backdrop-blur transition hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white ${className}`}
    >
      <svg
        viewBox="0 0 24 24"
        className={`h-5 w-5 transition-transform group-active:scale-125 ${liked ? "fill-rose-500 stroke-rose-500" : "fill-none stroke-current"}`}
        strokeWidth={1.6}
        aria-hidden="true"
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
      </svg>
      <span className="tabular-nums" aria-live="polite">{count > 0 ? count : ""}</span>
    </button>
  );
}
