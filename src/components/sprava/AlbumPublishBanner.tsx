"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { ArrangeResult } from "@/app/[slug]/sprava/actions";

type Status = "PRE_EVENT" | "PUBLISHED" | "LOCKED";

/**
 * Stav alba ve správě + tlačítko „Zveřejnit album“ / „Skrýt album“ (s potvrzením).
 * Dokud je album PRE_EVENT, hosté na adrese alba vidí „Album se připravuje“ (nebo web pro hosty),
 * nahrané fotky vidí jen pár ve správě.
 */
export function AlbumPublishBanner({ slug, status, photoCount, siteVisible, setStatus }: {
  slug: string; status: Status; photoCount: number; siteVisible: boolean;
  setStatus: (s: "PUBLISHED" | "PRE_EVENT") => Promise<ArrangeResult<unknown>>;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  if (status === "LOCKED") {
    return (
      <div role="status" className="mb-8 rounded-2xl bg-stone-200/70 p-5 text-sm text-stone-700" data-testid="album-status">
        <p className="font-medium text-stone-800">Album je uzamčené</p>
        <p className="mt-1">Hosté ho teď nevidí. Pokud ho chcete znovu otevřít nebo prodloužit hosting, napište nám na info@dneszitranavzdy.cz.</p>
      </div>
    );
  }

  const published = status === "PUBLISHED";

  const change = (target: "PUBLISHED" | "PRE_EVENT") => {
    let question: string;
    if (target === "PUBLISHED") {
      question = photoCount === 0
        ? "V albu zatím nejsou žádné fotky. Hosté uvidí prázdné album. Opravdu ho chcete zveřejnit?"
        : `Zveřejnit album? Hosté na adrese dneszitranavzdy.cz/${slug} uvidí ${photoCount} ${photoCount === 1 ? "fotku" : photoCount <= 4 ? "fotky" : "fotek"}.`;
      if (siteVisible) question += "\n\nPozor: místo webu pro hosty (program, informace) se na této adrese ukáže album.";
    } else {
      question = "Skrýt album? Hosté místo fotek uvidí „Album se připravuje“" + (siteVisible ? " nebo váš web pro hosty" : "") + ". Fotky ani vzkazy se nesmažou.";
    }
    if (!window.confirm(question)) return;
    setError(null);
    start(async () => {
      const r = await setStatus(target);
      if (!r.ok) setError(r.error);
      else router.refresh();
    });
  };

  return (
    <div role="status" data-testid="album-status"
      className={`mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5 text-sm ${published ? "bg-emerald-50 text-emerald-900" : "bg-amber-50 text-amber-900"}`}>
      <div className="min-w-0">
        {published ? (
          <>
            <p className="font-medium">Album je zveřejněné</p>
            <p className="mt-1">Hosté ho vidí na <a href={`/${slug}`} target="_blank" rel="noopener noreferrer" className="underline">dneszitranavzdy.cz/{slug}</a>.</p>
          </>
        ) : (
          <>
            <p className="font-medium">Album zatím vidíte jen vy</p>
            <p className="mt-1">
              Hosté na adrese alba vidí {siteVisible ? "váš web pro hosty" : "„Album se připravuje“"}. Až budete s fotkami spokojení, album zveřejněte.
              {photoCount === 0 && <> V albu zatím nejsou žádné fotky.</>}
            </p>
          </>
        )}
        {error && <p role="alert" className="mt-2 text-red-700">{error}</p>}
      </div>
      {published ? (
        <button type="button" disabled={pending} onClick={() => change("PRE_EVENT")}
          className="shrink-0 rounded-full border border-stone-300 bg-white px-5 py-2 text-stone-700 hover:bg-stone-100 disabled:opacity-50">
          {pending ? "Ukládám…" : "Skrýt album"}
        </button>
      ) : (
        <button type="button" disabled={pending} onClick={() => change("PUBLISHED")}
          className="shrink-0 rounded-full bg-stone-800 px-5 py-2 text-white hover:bg-stone-700 disabled:opacity-50">
          {pending ? "Zveřejňuji…" : "Zveřejnit album"}
        </button>
      )}
    </div>
  );
}
