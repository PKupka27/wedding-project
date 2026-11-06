"use client";

import { useState } from "react";

export type ZipTicketResult =
  | { ok: true; url: string; filename: string }
  | { ok: false; error: string; status?: number };

/**
 * PIN-autorizované stažení ZIPu všech fotek.
 * 1) server action POST /admin/photos/download-ticket (X-Edit-Token z httpOnly cookie)
 * 2) přesměrování prohlížeče na absolutní ticket URL (GET stream) — cookie hlavičku nepošle.
 */
export function ZipDownloadButton({
  requestTicket,
  slug,
}: {
  requestTicket: () => Promise<ZipTicketResult>;
  slug: string;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onClick = async () => {
    setBusy(true);
    setError(null);
    try {
      const r = await requestTicket();
      if (!r.ok) {
        setError(r.error);
        return;
      }
      // Navigace na ticket URL spustí stažení (Content-Disposition: attachment).
      const a = document.createElement("a");
      a.href = r.url;
      a.download = r.filename || `${slug}-fotky.zip`;
      a.rel = "noopener";
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch {
      setError("Stažení se nepovedlo. Zkuste to znovu, případně se odhlaste a přihlaste PINem.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-xl border border-stone-200 bg-stone-50 p-4">
      <h3 className="text-sm font-medium text-stone-800">Stáhnout všechny fotky (ZIP)</h3>
      <p className="mt-1 text-xs text-stone-500">
        Archiv se všemi fotkami alba ve plné kvalitě, uspořádanými podle kapitol. Funguje i po uzamčení alba
        (po skončení hostingu), dokud fotky nesmažeme. Stažení je vázané na váš PIN.
      </p>
      <button
        type="button"
        onClick={onClick}
        disabled={busy}
        className="mt-3 rounded-full bg-stone-800 px-4 py-2 text-sm text-white hover:bg-stone-700 disabled:opacity-50"
      >
        {busy ? "Připravuji archiv…" : "Stáhnout ZIP"}
      </button>
      {error && <p role="alert" className="mt-2 text-xs text-red-700">{error}</p>}
    </div>
  );
}
