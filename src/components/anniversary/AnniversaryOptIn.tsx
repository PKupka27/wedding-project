"use client";

import { useEffect, useState } from "react";
import { anniversaryOfferFor, type AnniversaryOffer } from "@/app/[slug]/vyroci/actions";
import { AnniversarySubscribe } from "./AnniversarySubscribe";
import { SecretMessageForm } from "./SecretMessageForm";

/**
 * Volba ve vzkazníku: skrytý vzkaz k 1. výročí + připomenutí výročí e-mailem.
 * Zobrazí se jen tehdy, když je funkce zapnutá na FE (NEXT_PUBLIC_ANNIVERSARY_ENABLED)
 * a BE ji pro tuto svatbu nabízí.
 */
export function AnniversaryOptIn() {
  const [state, setState] = useState<{ slug: string; offer: AnniversaryOffer } | null>(null);

  useEffect(() => {
    const seg = window.location.pathname.replace(/^\/+/, "").split("/")[0];
    if (!seg || seg === "album" || seg === "admin") return;
    let alive = true;
    anniversaryOfferFor(seg)
      .then((offer) => {
        if (alive && (offer.available || offer.secretMessagesAccepting)) {
          setState({ slug: seg, offer });
        }
      })
      .catch(() => {});
    return () => { alive = false; };
  }, []);

  if (!state) return null;
  const { slug, offer } = state;

  return (
    <div className="mt-4 flex flex-col gap-4">
      {offer.secretMessagesAccepting && (
        <SecretMessageForm
          slug={slug}
          opensOn={offer.opensOn}
          photosEnabled={offer.photosEnabled}
          maxPhotos={offer.maxPhotos}
          maxBytes={offer.maxBytes}
        />
      )}
      {offer.available && offer.consentText && (
        <div>
          <p className="mb-2 text-center text-xs uppercase tracking-[0.2em] text-stone-500">Výročí svatby</p>
          <AnniversarySubscribe slug={slug} consentText={offer.consentText} />
        </div>
      )}
    </div>
  );
}
