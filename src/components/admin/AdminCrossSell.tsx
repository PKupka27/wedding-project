"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * Admin: páry jen s přípravným webem, kterým je teď vhodné nabídnout album se slevou
 * (7–1 den před svatbou a 1–14 dní po ní, BE CrossSellPlanner). Sleva 15 % na album, platí do 14 dní po svatbě. Nic se neodesílá automaticky:
 * text si zkopírujete, pošlete sami a pak označíte jako odeslané.
 */

type Api = (path: string, init?: RequestInit, base?: string) => Promise<any>; // eslint-disable-line @typescript-eslint/no-explicit-any
type Candidate = { slug: string; couple: string; weddingDate: string; contactEmail?: string; phase: "BEFORE" | "AFTER" };

const fmt = (iso: string) => { const [y, m, d] = iso.split("-").map(Number); return `${d}. ${m}. ${y}`; };

/** Sleva na album pro páry s webem před svatbou (BE Pricing.CROSS_SELL_DISCOUNT_PERCENT). */
export const CROSS_SELL_DISCOUNT = 15;
/** Nabídka platí do 14 dní po svatbě. */
export const CROSS_SELL_DAYS_AFTER = 14;

/** Datum (ISO) posledního dne nabídky = svatba + 14 dní. */
export function offerValidUntil(weddingDate: string) {
  const [y, m, d] = weddingDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + CROSS_SELL_DAYS_AFTER));
  return dt.toISOString().slice(0, 10);
}

export function offerText(c: Candidate) {
  const before = c.phase === "BEFORE";
  return [
    "Dobrý den,",
    "",
    before
      ? `za pár dní máte svatbu, moc vám přejeme, ať všechno klapne. Jestli chcete mít po svatbě fotky pohromadě na stejném odkazu, který už hosté znají z pozvánky, můžeme z vašeho webu udělat digitální svatební album.`
      : `doufáme, že se svatba vydařila! Fotky můžete mít pohromadě na stejném odkazu, který už hosté znají z pozvánky. Stačí z vašeho webu udělat digitální svatební album.`,
    "",
    `Protože už web u nás máte, dáme vám na album slevu ${CROSS_SELL_DISCOUNT} %. Platí do ${fmt(offerValidUntil(c.weddingDate))}.`,
    "Ceník: https://dneszitranavzdy.cz/cenik",
    "",
    "Stačí odpovědět na tento e-mail.",
    "",
    "S pozdravem",
    "Petr Kupka",
    "Dnes · Zítra · Navždy",
  ].join("\n");
}

export function AdminCrossSell({ api }: { api: Api }) {
  const [date, setDate] = useState("");
  const [list, setList] = useState<Candidate[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);

  const load = useCallback(async () => {
    try { setList(await api(date ? `?date=${date}` : "", undefined, "/admin/cross-sell")); setError(null); }
    catch (e) { setError((e as Error).message); }
  }, [api, date]);
  useEffect(() => { load(); }, [load]);

  const mark = async (c: Candidate) => {
    if (!confirm(`Označit nabídku pro ${c.couple} jako odeslanou?`)) return;
    try { await api(`/${encodeURIComponent(c.slug)}`, { method: "PATCH", body: JSON.stringify({ sent: c.phase }) }, "/admin/cross-sell"); load(); }
    catch (e) { setError((e as Error).message); }
  };

  return (
    <section className="rounded-2xl bg-white p-6 shadow-sm">
      <h2 className="text-lg font-medium text-stone-800">Nabídka alba párům jen s webem</h2>
      <p className="mt-1 text-sm text-stone-500">
        Páry se zaškrtnutým „Jen web“ a vyplněným e-mailem, které mají svatbu za 1–7 dní nebo před 1–14 dny. Sleva na album {CROSS_SELL_DISCOUNT} %.
        Nic se neposílá samo. Zkopírujte text, pošlete ho a označte jako odeslané.
      </p>
      <label className="mt-4 flex items-center gap-2 text-sm text-stone-600">
        Ke dni <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="rounded border border-stone-300 px-2 py-1" />
        {date && <button className="text-xs underline" onClick={() => setDate("")}>dnes</button>}
      </label>
      {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
      {!list ? <p className="mt-4 text-sm text-stone-500">Načítám…</p> : list.length === 0 ? (
        <p className="mt-4 text-sm italic text-stone-400">Teď nikomu. Zkontrolujte, že páry mají „Jen web“ a e-mail.</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {list.map((c) => (
            <li key={c.slug + c.phase} className="rounded-xl border border-stone-200 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-medium text-stone-800">{c.couple}</p>
                  <p className="text-xs text-stone-500">{c.slug} · svatba {fmt(c.weddingDate)} · {c.contactEmail}</p>
                </div>
                <span className={`rounded-full px-2.5 py-1 text-xs ${c.phase === "BEFORE" ? "bg-amber-50 text-amber-800" : "bg-emerald-50 text-emerald-800"}`}>
                  {c.phase === "BEFORE" ? "Před svatbou" : "Po svatbě"}
                </span>
              </div>
              <div className="mt-3 flex gap-3 text-xs">
                <button className="underline" onClick={() => setOpen(open === c.slug ? null : c.slug)}>{open === c.slug ? "Skrýt text" : "Návrh e-mailu"}</button>
                <button className="underline" onClick={() => navigator.clipboard.writeText(offerText(c))}>Kopírovat text</button>
                <button className="underline" onClick={() => mark(c)}>Označit jako odeslané</button>
              </div>
              {open === c.slug && <pre className="mt-3 whitespace-pre-wrap rounded-lg bg-stone-50 p-3 text-xs text-stone-700">{offerText(c)}</pre>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
