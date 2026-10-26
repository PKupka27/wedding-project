"use client";

import { useEffect, useState } from "react";
import { anniversaryOfferFor } from "@/app/[slug]/vyroci/actions";
import { AnniversarySubscribe } from "./AnniversarySubscribe";

/**
 * Nabídka e-mailového připomenutí výročí pod vzkazníkem. Zobrazí se jen když je funkce zapnutá
 * (NEXT_PUBLIC_ANNIVERSARY_ENABLED) a BE pro tuto svatbu připomenutí nabízí (před výročím, hosting pokrývá okno).
 * Slug se bere z adresy (/{slug}), protože vzkazník ho nedostává; neplatný slug = BE vrátí 404 a nic se neukáže.
 */
export function AnniversaryOptIn() {
  const [offer, setOffer] = useState<{ slug: string; consentText: string } | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const slug = window.location.pathname.split("/").filter(Boolean)[0];
    if (!slug || !/^[a-z0-9-]{3,80}$/i.test(slug)) return;
    anniversaryOfferFor(slug)
      .then((r) => { if (r.available && r.consentText) setOffer({ slug, consentText: r.consentText }); })
      .catch(() => {});
  }, []);

  if (!offer) return null;
  return (
    <div className="mx-auto mt-10 max-w-xl text-center">
      {!open ? (
        <button type="button" onClick={() => setOpen(true)} className="text-xs underline opacity-70 hover:opacity-100">
          Chci, aby mi e-mailem přišlo připomenutí výročí svatby
        </button>
      ) : (
        <div className="rounded-2xl bg-white/70 p-5 text-left text-stone-800">
          <AnniversarySubscribe slug={offer.slug} consentText={offer.consentText} />
        </div>
      )}
    </div>
  );
}
