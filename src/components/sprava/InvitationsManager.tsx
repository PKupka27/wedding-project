"use client";

import { useState, useTransition } from "react";
import type { ArrangeResult, InvitationInput } from "@/app/[slug]/sprava/actions";
import { missingMeal, osob, type AdminInvitation, type InvitationSummary } from "@/lib/invitations";
import { INVITATION_TEMPLATES } from "@/components/invitation/templates";
import QRCode from "qrcode";

const input = "w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-stone-800 outline-none focus:border-stone-500 focus:ring-2 focus:ring-stone-200";

type Actions = {
  create: (i: InvitationInput) => Promise<ArrangeResult>;
  bulk: (text: string) => Promise<ArrangeResult<unknown[]>>;
  update: (id: string, i: InvitationInput) => Promise<ArrangeResult>;
  remove: (id: string) => Promise<ArrangeResult>;
  regenerate: (id: string) => Promise<ArrangeResult>;
  markSent: (id: string, invited: boolean) => Promise<ArrangeResult>;
  clearResponse: (id: string) => Promise<ArrangeResult>;
};

type Filter = "all" | "yes" | "no" | "pending" | "notSent" | "meal";

export function InvitationsManager({ slug, items, summary, couple, actions, meals = [] }: {
  slug: string; items: AdminInvitation[]; summary: InvitationSummary | null; couple: string; actions: Actions;
  meals?: { id: string; label: string }[];
}) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [editing, setEditing] = useState<string | null>(null);
  const [bulkOpen, setBulkOpen] = useState(false);

  const run = (fn: () => Promise<ArrangeResult<unknown>>, ok?: string) => start(async () => {
    setError(null); setNotice(null);
    const r = await fn();
    if (!r.ok) setError(r.error);
    else if (ok) setNotice(ok);
  });

  const copy = async (text: string, what: string) => {
    try { await navigator.clipboard.writeText(text); setNotice(`${what} zkopírován ✓`); } catch { setError("Kopírování se nepovedlo, označte text ručně."); }
  };
  const message = (i: AdminInvitation) =>
    `Ahoj, posíláme vám pozvánku na naši svatbu. Je jen pro vás (${i.addressee}), tak ji prosím nepřeposílejte. Budeme rádi, když nám přes ni dáte vědět, jestli dorazíte: ${i.url}\n${couple}`;
  const share = async (i: AdminInvitation) => {
    if (navigator.share) {
      try { await navigator.share({ title: "Pozvánka na svatbu", text: message(i) }); return; } catch { return; }
    }
    copy(message(i), "Text zprávy");
  };

  const mealLabel = (id?: string | null) => meals.find((m) => m.id === id)?.label;
  const needsMeal = (i: AdminInvitation) => (meals.length > 0 ? missingMeal(i.response, meals) : !!i.needsMealChoice);
  const mealMissing = items.filter(needsMeal);
  const mealMessage = (i: AdminInvitation) =>
    `Ahoj ${i.addressee}, děkujeme, že jste potvrdili účast na naší svatbě! Mezitím jsme doplnili výběr jídla. Vyberte prosím jídlo pro každého z vás (případně napište dietu nebo alergie) na stejném odkazu jako pozvánka: ${i.url}\n${couple}`;
  const downloadQr = async (i: AdminInvitation) => {
    try {
      const data = await QRCode.toDataURL(i.url, { width: 1024, margin: 2, errorCorrectionLevel: "M" });
      const a = document.createElement("a");
      a.href = data;
      a.download = `pozvanka-${i.addressee.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.png`;
      a.click();
    } catch { setError("QR kód se nepodařilo vytvořit."); }
  };
  const importFile = async (f: File) => {
    if (f.size > 200_000) { setError("Soubor je moc velký (max. 200 kB)."); return; }
    const buf = await f.arrayBuffer();
    // Excel ukládá CSV v UTF-8 (s BOM) nebo ve Windows-1250
    let text = new TextDecoder("utf-8").decode(buf);
    if (text.includes("\uFFFD")) text = new TextDecoder("windows-1250").decode(buf);
    run(() => actions.bulk(text), "Hosté ze souboru přidaní ✓");
  };

  const shown = items.filter((i) => {
    if (filter === "yes") return i.response?.attending;
    if (filter === "no") return i.response && !i.response.attending;
    if (filter === "pending") return !i.response;
    if (filter === "notSent") return !i.invitedAt;
    if (filter === "meal") return needsMeal(i);
    return true;
  });

  return (
    <div className="space-y-8">
      {summary && summary.invitations > 0 && (
        <>
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat label="Přijde" value={`${summary.attendingPeople}`} sub={`z ${summary.invitedPeople} pozvaných`} onClick={() => setFilter("yes")} />
          <Stat label="Potvrdili" value={`${summary.attending}`} sub="pozvánek" onClick={() => setFilter("yes")} />
          <Stat label="Nepřijdou" value={`${summary.declined}`} sub="pozvánek" onClick={() => setFilter("no")} />
          <Stat label="Čekáme" value={`${summary.pending}`} sub={summary.notSent ? `${summary.notSent} ještě neodesláno` : "na odpověď"} onClick={() => setFilter("pending")} />
        </dl>
        {((summary.meals?.length ?? 0) > 0 || (summary.withDiet ?? 0) > 0) && (
          <div className="rounded-xl bg-stone-50 p-4 text-sm text-stone-700">
            <p className="mb-2 text-[11px] uppercase tracking-wider text-stone-500">Jídlo pro kuchyni</p>
            <ul className="flex flex-wrap gap-x-6 gap-y-1">
              {summary.meals?.map((m) => <li key={m.id}><span className="font-medium">{m.count}×</span> {m.label}</li>)}
              {(summary.withoutMeal ?? 0) > 0 && <li className="text-stone-500">{summary.withoutMeal}× zatím bez výběru</li>}
              {(summary.withDiet ?? 0) > 0 && <li className="text-stone-500">{summary.withDiet}× zvláštní strava (viz odpovědi nebo CSV)</li>}
            </ul>
          </div>
        )}
        </>
      )}

      {mealMissing.length > 0 && (
        <div role="status" className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-stone-700">
          <p className="font-medium text-stone-800">
            {mealMissing.length === 1 ? "1 pozvánce chybí" : `${mealMissing.length} pozvánkám chybí`} výběr jídla
          </p>
          <p className="mt-1 text-stone-600">
            Tihle hosté odpověděli dřív, než jste přidali jídla. Pošlete jim zprávu se stejným odkazem, jídlo doplní sami.
            Nic neodesíláme za vás, zprávu jen zkopírujete.
          </p>
          <ul className="mt-3 space-y-2">
            {mealMissing.map((i) => (
              <li key={i.id} className="flex flex-wrap items-center justify-between gap-2">
                <span>{i.addressee}</span>
                <button type="button" onClick={() => copy(mealMessage(i), "Text zprávy")}
                  className="rounded-full border border-stone-300 bg-white px-3 py-1.5 text-xs hover:bg-stone-100">
                  Kopírovat zprávu o jídle
                </button>
              </li>
            ))}
          </ul>
          <button type="button" onClick={() => setFilter("meal")} className="mt-3 text-xs underline underline-offset-4">Zobrazit jen tyto pozvánky</button>
        </div>
      )}

      <AddForm busy={pending} onSubmit={(v, reset) => run(async () => { const r = await actions.create(v); if (r.ok) reset(); return r; }, "Pozvánka přidaná ✓")} />

      <div>
        <button type="button" onClick={() => setBulkOpen(!bulkOpen)} className="text-sm text-stone-600 underline underline-offset-4">
          {bulkOpen ? "Zavřít hromadné vložení" : "Vložit víc hostů najednou"}
        </button>
        <label className="ml-4 cursor-pointer text-sm text-stone-600 underline underline-offset-4">
          Nahrát CSV z Excelu
          <input type="file" accept=".csv,text/csv,text/plain" className="hidden"
            onChange={(e) => { const f = e.target.files?.[0]; if (f) importFile(f); e.target.value = ""; }} />
        </label>
        {bulkOpen && <BulkForm busy={pending} onSubmit={(text, reset) => run(async () => {
          const r = await actions.bulk(text);
          if (r.ok) { reset(); setBulkOpen(false); }
          return r;
        }, "Pozvánky přidané ✓")} />}
      </div>

      {(error || notice) && (
        <p role={error ? "alert" : "status"} className={`rounded-xl px-4 py-2 text-sm ${error ? "bg-red-50 text-red-800" : "bg-emerald-50 text-emerald-800"}`}>{error ?? notice}</p>
      )}

      {items.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {([["all", "Všechny"], ["yes", "Přijdou"], ["no", "Nepřijdou"], ["pending", "Bez odpovědi"], ["notSent", "Neodeslané"], ...(mealMissing.length > 0 ? [["meal", "Bez jídla"] as const] : [])] as const).map(([id, l]) => (
            <button key={id} onClick={() => setFilter(id)} className={`rounded-full px-3 py-1 ${filter === id ? "bg-stone-800 text-white" : "bg-stone-100 text-stone-700 hover:bg-stone-200"}`}>{l}</button>
          ))}
          <a href={`/${slug}/sprava/qr-tisk`} target="_blank" rel="noopener noreferrer" className="ml-auto rounded-full border border-stone-300 px-3 py-1 text-stone-700 hover:bg-stone-100">Tisk QR kódů</a>
          <a href={`/${slug}/sprava/pozvanky-export`} className="rounded-full border border-stone-300 px-3 py-1 text-stone-700 hover:bg-stone-100">Stáhnout CSV (Excel)</a>
        </div>
      )}

      {items.length === 0 && <p className="text-sm italic text-stone-400">Zatím žádné pozvánky. Přidejte prvního hosta nahoře.</p>}

      <ul className="space-y-3">
        {shown.map((i) => (
          <li key={i.id} className="rounded-xl border border-stone-200 p-4">
            {editing === i.id ? (
              <AddForm busy={pending} initial={i} onCancel={() => setEditing(null)}
                onSubmit={(v) => run(async () => { const r = await actions.update(i.id, v); if (r.ok) setEditing(null); return r; }, "Uloženo ✓")} />
            ) : (
              <>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-medium text-stone-800">{i.addressee}</p>
                    <p className="text-xs text-stone-500">
                      max. {osob(i.maxPeople)}{i.email ? ` · ${i.email}` : ""}{i.templateId ? ` · šablona ${INVITATION_TEMPLATES.find((t) => t.id === i.templateId)?.name ?? i.templateId}` : ""}
                    </p>
                  </div>
                  <Badge i={i} />
                </div>
                {i.response && (
                  <div className="mt-2 rounded-lg bg-stone-50 px-3 py-2 text-sm text-stone-700">
                    {i.response.attending ? <>Přijde {osob(i.response.peopleCount)}{i.response.guestNames ? `: ${i.response.guestNames}` : ""}</> : "Nepřijde"}
                    {i.response.attending && (i.response.people?.length ?? 0) > 0 && (
                      <ul className="mt-1 text-xs text-stone-600">
                        {i.response.people!.map((p, k) => (
                          <li key={k}>{p.name || `Host ${k + 1}`}{mealLabel(p.mealId) ? `: ${mealLabel(p.mealId)}` : ""}{p.diet ? ` · ${p.diet}` : ""}</li>
                        ))}
                      </ul>
                    )}
                    {i.response.message && <p className="mt-1 whitespace-pre-line text-stone-600">„{i.response.message}“</p>}
                  </div>
                )}
                {i.note && <p className="mt-2 text-xs text-stone-500">Poznámka: {i.note}</p>}
                <div className="mt-3 flex flex-wrap gap-2 text-xs">
                  <button onClick={() => copy(i.url, "Odkaz")} className="rounded-full bg-stone-800 px-3 py-1.5 text-white hover:bg-stone-700">Kopírovat odkaz</button>
                  <button onClick={() => share(i)} className="rounded-full border border-stone-300 px-3 py-1.5 text-stone-700 hover:bg-stone-100">Poslat zprávou</button>
                  <button onClick={() => downloadQr(i)} className="rounded-full border border-stone-300 px-3 py-1.5 text-stone-700 hover:bg-stone-100">QR kód</button>
                  <a href={i.url} target="_blank" rel="noopener noreferrer" className="rounded-full border border-stone-300 px-3 py-1.5 text-stone-700 hover:bg-stone-100">Otevřít</a>
                  <button disabled={pending} onClick={() => run(() => actions.markSent(i.id, !i.invitedAt))} className="rounded-full border border-stone-300 px-3 py-1.5 text-stone-700 hover:bg-stone-100">
                    {i.invitedAt ? "Označit jako neodeslané" : "Označit jako odeslané"}
                  </button>
                  <button onClick={() => setEditing(i.id)} className="rounded-full px-3 py-1.5 text-stone-600 hover:bg-stone-100">Upravit</button>
                  <details className="relative">
                    <summary className="cursor-pointer list-none rounded-full px-3 py-1.5 text-stone-500 hover:bg-stone-100">Další…</summary>
                    <div className="absolute right-0 z-10 mt-1 w-56 space-y-1 rounded-xl border border-stone-200 bg-white p-2 shadow-lg">
                      <button className="block w-full rounded-lg px-3 py-2 text-left hover:bg-stone-50" disabled={pending}
                        onClick={() => confirm("Starý odkaz přestane fungovat. Pokračovat?") && run(() => actions.regenerate(i.id), "Nový odkaz je připravený ✓")}>
                        Vytvořit nový odkaz
                      </button>
                      {i.response && (
                        <button className="block w-full rounded-lg px-3 py-2 text-left hover:bg-stone-50" disabled={pending}
                          onClick={() => confirm("Smazat odpověď hosta?") && run(() => actions.clearResponse(i.id), "Odpověď smazaná")}>
                          Smazat odpověď
                        </button>
                      )}
                      <button className="block w-full rounded-lg px-3 py-2 text-left text-red-700 hover:bg-red-50" disabled={pending}
                        onClick={() => confirm(`Smazat pozvánku „${i.addressee}“?`) && run(() => actions.remove(i.id), "Pozvánka smazaná")}>
                        Smazat pozvánku
                      </button>
                    </div>
                  </details>
                </div>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Stat({ label, value, sub, onClick }: { label: string; value: string; sub: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="rounded-xl bg-stone-50 p-3 text-left hover:bg-stone-100">
      <dt className="text-[11px] uppercase tracking-wider text-stone-500">{label}</dt>
      <dd className="text-2xl text-stone-800">{value}</dd>
      <dd className="text-xs text-stone-500">{sub}</dd>
    </button>
  );
}

function Badge({ i }: { i: AdminInvitation }) {
  const [cls, text] = !i.response
    ? (i.invitedAt ? ["bg-amber-50 text-amber-800", "Čeká na odpověď"] : ["bg-stone-100 text-stone-600", "Neodesláno"])
    : i.response.attending ? ["bg-emerald-50 text-emerald-800", "Přijde"] : ["bg-rose-50 text-rose-800", "Nepřijde"];
  return <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs ${cls}`}>{text}</span>;
}

function AddForm({ busy, initial, onSubmit, onCancel }: {
  busy: boolean; initial?: AdminInvitation; onSubmit: (v: InvitationInput, reset: () => void) => void; onCancel?: () => void;
}) {
  const [addressee, setAddressee] = useState(initial?.addressee ?? "");
  const [maxPeople, setMaxPeople] = useState(initial?.maxPeople ?? 1);
  const [email, setEmail] = useState(initial?.email ?? "");
  const [note, setNote] = useState(initial?.note ?? "");
  const [templateId, setTemplateId] = useState(initial?.templateId ?? "");
  const reset = () => { setAddressee(""); setMaxPeople(1); setEmail(""); setNote(""); setTemplateId(""); };
  // „Kuba +1“ → nabídnout 2 osoby
  const onName = (v: string) => {
    setAddressee(v);
    const m = v.match(/\+\s*(\d{1,2})\s*$/);
    if (m && !initial) setMaxPeople(Math.min(20, 1 + Number(m[1])));
  };
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit({ addressee, maxPeople, email: email || undefined, note: note || undefined, templateId: templateId || undefined }, reset); }}
      className={initial ? "space-y-2" : "space-y-2 rounded-xl bg-stone-50 p-4"}>
      {!initial && <p className="text-sm font-medium text-stone-700">Nová pozvánka</p>}
      <div className="grid gap-2 sm:grid-cols-[1fr_7rem]">
        <div>
          <label htmlFor={`a-${initial?.id ?? "new"}`} className="mb-1 block text-xs text-stone-600">Komu je určená (oslovení)</label>
          <input id={`a-${initial?.id ?? "new"}`} required maxLength={120} className={input} value={addressee} onChange={(e) => onName(e.target.value)} placeholder="Honza s rodinou, Kuba +1…" />
        </div>
        <div>
          <label htmlFor={`m-${initial?.id ?? "new"}`} className="mb-1 block text-xs text-stone-600">Max. osob</label>
          <input id={`m-${initial?.id ?? "new"}`} type="number" min={1} max={20} required className={input} value={maxPeople} onChange={(e) => setMaxPeople(Number(e.target.value))} />
        </div>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <input aria-label="E-mail (nepovinné)" type="email" maxLength={200} className={input} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="E-mail (nepovinné)" />
        <select aria-label="Šablona" className={input} value={templateId} onChange={(e) => setTemplateId(e.target.value)}>
          <option value="">Šablona: stejná jako ostatní</option>
          {INVITATION_TEMPLATES.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
      </div>
      <input aria-label="Poznámka pro vás" maxLength={500} className={input} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Poznámka jen pro vás (hosté ji neuvidí)" />
      <div className="flex gap-2">
        <button disabled={busy} className="rounded-full bg-stone-800 px-5 py-2 text-sm text-white hover:bg-stone-700 disabled:opacity-50">{initial ? "Uložit" : "Přidat pozvánku"}</button>
        {onCancel && <button type="button" onClick={onCancel} className="rounded-full px-4 py-2 text-sm text-stone-600 hover:bg-stone-100">Zrušit</button>}
      </div>
    </form>
  );
}

function BulkForm({ busy, onSubmit }: { busy: boolean; onSubmit: (text: string, reset: () => void) => void }) {
  const [text, setText] = useState("");
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(text, () => setText("")); }} className="mt-3 space-y-2 rounded-xl bg-stone-50 p-4">
      <label htmlFor="bulk" className="block text-sm text-stone-700">Jeden host nebo rodina na řádek. Počet osob a e-mail můžete oddělit středníkem. Funguje i vložení sloupců zkopírovaných z Excelu.</label>
      <textarea id="bulk" rows={6} className={`${input} font-mono`} value={text} onChange={(e) => setText(e.target.value)}
        placeholder={"Honza s rodinou; 4\nKuba +1\nBabička Věra; 1; vera@example.cz"} />
      <button disabled={busy || !text.trim()} className="rounded-full bg-stone-800 px-5 py-2 text-sm text-white hover:bg-stone-700 disabled:opacity-50">Přidat všechny</button>
    </form>
  );
}
