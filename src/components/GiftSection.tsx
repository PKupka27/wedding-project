"use client";
/**
 * GiftSection — sekce "Poděkování za dary" s featured fotografií.
 * Zobrazuje se jako samostatný blok (full-width) uvnitř Hostiny.
 */

import Image from "next/image";
import { GiftThanks } from "@/components/GiftThanks";
import { TmPhoto } from "@/data/tomasMisaPhotos";

interface Props {
  photo: TmPhoto;
  onOpenLightbox: () => void;
  weddingId: string;
  weddingSlug?: string;
  thanksforgifts?: string;
  apiUrl?: string;
  accentColor?: string;
  primaryColor?: string;
  bgColor?: string;
}

export function GiftSection({
  photo,
  onOpenLightbox,
  weddingId,
  weddingSlug,
  thanksforgifts = "",
  apiUrl,
  accentColor = "#c9a84c",
  primaryColor = "#1e3355",
  bgColor = "#f8f4ee",
}: Props) {
  return (
    <div
      className="my-8 md:my-12 rounded-2xl overflow-hidden"
      style={{ backgroundColor: bgColor, border: `1px solid ${accentColor}25` }}
    >
      {/* Section heading */}
      <div className="px-6 pt-6 pb-4 flex items-center gap-3">
        <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" fill={accentColor}>
          <path d="M20 6h-2.18c.07-.44.18-.88.18-1a3 3 0 0 0-6 0 3 3 0 0 0-6 0c0 .12.11.56.18 1H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2zm-8-4a1 1 0 0 1 1 1c0 .12-.11.56-.18 1h-1.64c-.07-.44-.18-.88-.18-1a1 1 0 0 1 1-1z" />
        </svg>
        <div>
          <h3 className="text-base font-semibold tracking-wide" style={{ color: primaryColor }}>
            Poděkování za dary
          </h3>
          <p className="text-[10px] tracking-[0.35em] uppercase" style={{ color: accentColor }}>
            od novomanželů
          </p>
        </div>
      </div>

      {/* Photo + text side by side on desktop, stacked on mobile */}
      <div className="flex flex-col md:flex-row gap-0">
        {/* Photo */}
        <button
          className="relative md:w-1/2 overflow-hidden group focus:outline-none"
          style={{ aspectRatio: "4/3" }}
          onClick={onOpenLightbox}
          aria-label="Otevřít fotografii darů"
        >
          <Image
            src={photo.src}
            alt="Dary"
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            style={{ objectPosition: photo.objectPosition ?? "center" }}
            sizes="(max-width:768px) 100vw, 50vw"
          />
        </button>

        {/* Thanks text */}
        <div className="md:w-1/2 px-6 py-5 flex flex-col justify-center">
          <GiftThanks
            weddingId={weddingId}
            weddingSlug={weddingSlug}
            defaultText={thanksforgifts}
            accentColor={accentColor}
            textColor={primaryColor}
            apiUrl={apiUrl}
          />
        </div>
      </div>
    </div>
  );
}
