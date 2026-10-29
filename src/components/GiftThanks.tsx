"use client";
/**
 * GiftThanks — poděkování k fotografii darů (jen zobrazení pro hosty).
 * Novomanželé text píší ve správě alba (/{slug}/sprava → Poděkování za dary); v albu se už needituje.
 * Text: /api/settings?type=gifts, jinak výchozí wedding.thanksforgifts; v demo režimu (bez apiUrl) jen výchozí text.
 */

import { useState, useEffect } from "react";

interface Props {
  weddingId: string;      // MongoDB _id — klíč pro settings uložiště
  /** @deprecated nepoužívá se (dřív pro ověření PINu v albu) */
  weddingSlug?: string;
  defaultText?: string;
  apiUrl?: string;
  accentColor?: string;
  textColor?: string;
}

export function GiftThanks({
  weddingId,
  defaultText = "",
  apiUrl,
  accentColor = "#c9a84c",
  textColor = "#3d3d3d",
}: Props) {
  const [text, setText] = useState<string | null>(null);

  useEffect(() => {
    if (!apiUrl || !weddingId) return;
    fetch(`${apiUrl}/settings?weddingId=${encodeURIComponent(weddingId)}&type=gifts`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setText(d?.text ?? null))
      .catch(() => {});
  }, [weddingId, apiUrl]);

  const displayText = text ?? defaultText;
  if (!displayText) return null;

  return (
    <div className="mt-4 rounded-xl px-5 py-4" style={{ backgroundColor: `${accentColor}12`, border: `1px solid ${accentColor}30` }}>
      <div className="flex items-center gap-2 mb-2">
        <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" fill={accentColor} aria-hidden>
          <path d="M20 6h-2.18c.07-.44.18-.88.18-1a3 3 0 0 0-6 0 3 3 0 0 0-6 0c0 .12.11.56.18 1H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2zm-8-4a1 1 0 0 1 1 1c0 .12-.11.56-.18 1h-1.64c-.07-.44-.18-.88-.18-1a1 1 0 0 1 1-1z" />
        </svg>
        <span className="text-[11px] font-semibold tracking-widest uppercase" style={{ color: accentColor }}>
          Poděkování za dary
        </span>
      </div>
      <p className="text-sm leading-relaxed whitespace-pre-line" style={{ color: textColor, fontStyle: "italic" }}>
        {displayText}
      </p>
    </div>
  );
}
