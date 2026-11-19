"use client";

import { useCallback, useEffect, useState } from "react";
import { TEMPLATES } from "@/themes/catalog";
import { AdminPartners } from "./AdminPartners";
import { AdminCrossSell } from "./AdminCrossSell";

/**
 * Admin (jen pro nás): zakládání alb, přehled, edit odkaz + PIN, změna stavu.
 * Klíč X-Admin-Key se zadá v UI a drží se jen v sessionStorage (zavřením karty zmizí).
 * Volá přímo BE /api/admin/weddings (CORS povolený pro album i hlavní doménu).
 */

type Status = "PRE_EVENT" | "PUBLISHED" | "LOCKED";
type Pkg = "BASIC" | "STANDARD" | "PREMIUM";
type Wedding = {
  id: string; slug: string; partner1Name: string; partner2Name: string; weddingDate?: string;
  status: Status; packageType?: Pkg; expiresAt?: string; templateId?: string; photoSetKey?: string;
  passwordProtected: boolean; albumUrl: string; editUrl: string; createdAt?: string; contactEmail?: string;
  /** jen přípravný web a pozvánky, bez alba (podklad pro nabídku alba se slevou) */
  preWeddingOnly?: boolean;
};
/** Výsledek automatického e-mailu páru (BE AlbumAccessMailer.Result). */
type MailResult = { status: "SENT" | "NOT_REQUESTED" | "NO_CONTACT_EMAIL" | "FAILED"; to?: string; error?: string };
type Created = { wedding: Wedding; pin: string; editUrl: string; mail?: MailResult };
type Suggested = {
  partner1Name?: string; partner2Name?: string; weddingDate?: string; packageType?: Pkg; templateId?: string; contactEmail?: string;
  photographerName?: string; photographerUrl?: string;
  /** objednávka jen webu a pozvánek (web-pred-svatbou) → předvyplnit „Jen přípravný web (bez alba)“ */
  preWeddingOnly?: boolean;
};
type Inquiry = {
  id: string; status: "nova" | "vyrizena"; plan?: string; coupleNames?: string; email?: string; weddingDate?: string;
  message?: string; flow?: string; templateId?: string; photosLink?: string; createdAt?: string; weddingSlug?: string;
  partnerCode?: string; partnerName?: string; discountPercent?: number; listPrice?: number; discountedPrice?: number;
  suggested: Suggested;
};
type Shown = { title: string; pin: string; editUrl: string; albumUrl?: string; packageType?: Pkg; names?: string; mail?: MailResult; webOnly?: boolean };

const KEY = "dztn_admin_key";
const STATUS_LABEL: Record<Status, string> = { PRE_EVENT: "Připravuje se", PUBLISHED: "Zveřejněno", LOCKED: "Uzamčeno" };
const PKG_LABEL: Record<Pkg, string> = { BASIC: "Basic (1 rok)", STANDARD: "Standard (2 roky)", PREMIUM: "Premium (5 let)" };
/** Limit fotek alba podle balíčku (wedding-be PackageType.maxPhotos). Fotky hostů ve vzkazníku jsou navíc. */
const PKG_PHOTOS: Record<Pkg, number> = { BASIC: 200, STANDARD: 300, PREMIUM: 500 };
const FLOW_LABEL: Record<string, string> = { sam: "udělají sami", "na-klic": "na klíč" };
const tplLabel = (id?: string) => TEMPLATES.find((t) => t.id === id)?.label ?? id ?? "—";

/** Hotový český text pro pár ke zkopírování (ručně, např. když e-mail neodešel nebo chybí kontakt). */
export function welcomeText(c: Shown) {
  if (c.webOnly) return webOnlyWelcomeText(c);
  const limit = c.packageType ? ` Váš balíček umožňuje až ${PKG_PHOTOS[c.packageType]} fotek v albu; fotky, které přidají hosté ve vzkazníku, se do limitu nepočítají.` : "";
  return [
    `Dobrý den${c.names ? `, ${c.names}` : ""},`,
    "",
    "děkujeme za objednávku – vaše digitální svatební album je připravené.",
    "",
    ...(c.albumUrl ? [`Album pro hosty: ${c.albumUrl}`] : []),
    `Správa alba (jen pro vás dva): ${c.editUrl}`,
    `PIN pro správu: ${c.pin}`,
    "",
    "Jak na to:",
    "1. Otevřete odkaz na správu alba a zadejte PIN.",
    `2. V záložce „Fotky a uspořádání“ vyberte kapitolu (Přípravy, Obřad, …) a nahrajte fotky – JPEG, PNG nebo WebP, fotky z iPhonu (HEIC) se převedou automaticky.${limit}`,
    "3. Přetažením upravte pořadí, vyberte titulní fotku a šablonu, v Nastavení můžete albu dát heslo pro hosty.",
    "4. Až budete hotovi, album zveřejníte sami ve správě tlačítkem „Zveřejnit album“ (stejně tak ho můžete zase skrýt). Do té doby ho hosté uvidí jako „připravuje se“.",
    "",
    "Před svatbou si ve správě můžete připravit i web pro hosty (záložka „Web pro hosty“: program, místa, ubytování, tlačítko „Uložit a zveřejnit“) a rozeslat osobní pozvánky (záložka „Pozvánky“).",
    "Návod krok za krokem: https://dneszitranavzdy.cz/navod",
    "",
    "PIN si nechte pro sebe – hostům posílejte jen odkaz na album.",
    "",
    "S pozdravem",
    "Petr Kupka",
    "Dnes · Zítra · Navždy",
  ].join("\n");
}

/** Varianta pro pár, který má jen web pro hosty a pozvánky (bez alba). */
function webOnlyWelcomeText(c: Shown) {
  return [
    `Dobrý den${c.names ? `, ${c.names}` : ""},`,
    "",
    "děkujeme za objednávku – váš svatební web pro hosty a digitální pozvánky jsou připravené.",
    "",
    ...(c.albumUrl ? [`Adresa webu pro hosty: ${c.albumUrl}`] : []),
    `Správa (jen pro vás dva): ${c.editUrl}`,
    `PIN pro správu: ${c.pin}`,
    "",
    "Jak na to:",
    "1. Otevřete odkaz na správu a zadejte PIN.",
    "2. V záložce „Web pro hosty“ vyplňte program, místa, ubytování a kontakty a klikněte na „Uložit a zveřejnit“.",
    "3. V záložce „Pozvánky“ přidejte hosty. Každý dostane vlastní odkaz (třeba přes WhatsApp nebo SMS) a odpovědi uvidíte tamtéž.",
    "Návod krok za krokem: https://dneszitranavzdy.cz/navod",
    "",
    "PIN si nechte pro sebe – hostům posílejte jen odkaz na web nebo jejich pozvánku.",
    "",
    "S pozdravem",
    "Petr Kupka",
    "Dnes · Zítra · Navždy",
  ].join("\n");
}

const fmtDate = (iso?: string) => (iso ? new Date(iso).toLocaleDateString("cs-CZ", { timeZone: "Europe/Prague" }) : "—");

export function AdminApp({ apiUrl }: { apiUrl: string }) {
  const [key, setKey] = useState<string | null>(null);
  const [list, setList] = useState<Wedding[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<Shown | null>(null);
  const [inquiries, setInquiries] = useState<Inquiry[] | null>(null);
  const [showDone, setShowDone] = useState(false);
  const [fromInquiry, setFromInquiry] = useState<Inquiry | null>(null);
  const [resetSendEmail, setResetSendEmail] = useState(true);
  const [tab, setTab] = useState<"alba" | "partneri" | "crosssell">("alba");

  useEffect(() => { setKey(sessionStorage.getItem(KEY)); }, []);

  const api = useCallback(async (path: string, init?: RequestInit, base = "/admin/weddings") => {
    let r: Response;
    try {
      r = await fetch(`${apiUrl}${base}${path}`, {
        ...init,
        headers: { "Content-Type": "application/json", "X-Admin-Key": key ?? "", ...(init?.headers ?? {}) },
      });
    } catch {
      throw new Error(`Server ${apiUrl} je nedostupný.`);
    }
    if (r.status === 401 || r.status === 503) {
      sessionStorage.removeItem(KEY); setKey(null);
      throw new Error(r.status === 401 ? "Neplatný admin klíč." : "Admin API není na serveru zapnuté (ADMIN_API_KEY).");
    }
    if (!r.ok) {
      const body = await r.json().catch(() => null);
      throw new Error(body?.message ?? body?.detail ?? `Chyba ${r.status}`);
    }
    return r.json();
  }, [apiUrl, key]);

  const load = useCallback(async () => {
    try { setList(await api("")); setError(null); } catch (e) { setError((e as Error).message); }
    // Starší BE bez /admin/inquiries (404) → sekce poptávek se jen skryje.
    try { setInquiries(await api("", undefined, "/admin/inquiries")); } catch { setInquiries(null); }
  }, [api]);

  useEffect(() => { if (key) load(); }, [key, load]);

  if (!key) {
    return (
      <Shell>
        <form className="mx-auto max-w-sm space-y-4 rounded-2xl bg-white p-6 shadow-sm"
          onSubmit={(e) => {
            e.preventDefault();
            const v = String(new FormData(e.currentTarget).get("key") ?? "").trim();
            if (v) { sessionStorage.setItem(KEY, v); setKey(v); }
          }}>
          <h1 className="text-lg font-medium text-stone-800">Admin</h1>
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          <label className="block text-sm text-stone-600">Admin klíč
            <input name="key" type="password" autoComplete="off" required
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2" />
          </label>
          <button className="w-full rounded-full bg-stone-800 py-2 text-sm text-white hover:bg-stone-700">Přihlásit</button>
          <p className="text-xs text-stone-500">Klíč se ukládá jen do této karty prohlížeče (sessionStorage).</p>
        </form>
      </Shell>
    );
  }

  async function create(fd: FormData) {
    setError(null);
    try {
      const sendEmail = fd.get("sendEmail") === "on";
      const preWeddingOnly = fd.get("preWeddingOnly") === "on";
      fd.delete("sendEmail");
      fd.delete("preWeddingOnly");
      const body = { ...Object.fromEntries([...fd.entries()].filter(([, v]) => String(v).trim() !== "")), sendEmail, preWeddingOnly };
      const res: Created = fromInquiry
        ? await api(`/${fromInquiry.id}/wedding`, { method: "POST", body: JSON.stringify(body) }, "/admin/inquiries")
        : await api("", { method: "POST", body: JSON.stringify(body) });
      const names = `${res.wedding.partner1Name} a ${res.wedding.partner2Name}`;
      setCreated({ title: `${res.wedding.partner1Name} & ${res.wedding.partner2Name}`, pin: res.pin, editUrl: res.editUrl,
        albumUrl: res.wedding.albumUrl, packageType: res.wedding.packageType, names, mail: res.mail,
        webOnly: !!res.wedding.preWeddingOnly });
      setFromInquiry(null);
      load();
    } catch (e) { setError((e as Error).message); }
  }

  async function patch(slug: string, body: Partial<{ status: Status; packageType: Pkg }>) {
    try { await api(`/${slug}`, { method: "PATCH", body: JSON.stringify(body) }); load(); }
    catch (e) { setError((e as Error).message); }
  }

  async function resetPin(w: Wedding) {
    if (!confirm(`Vygenerovat nový PIN pro ${w.partner1Name} & ${w.partner2Name}? Starý přestane platit.`)) return;
    try {
      const r: { pin: string; editUrl: string; mail?: MailResult } = await api(`/${w.slug}/reset-pin`,
        { method: "POST", body: JSON.stringify({ sendEmail: resetSendEmail }) });
      setCreated({ title: `${w.partner1Name} & ${w.partner2Name} (nový PIN)`, pin: r.pin, editUrl: r.editUrl,
        albumUrl: w.albumUrl, packageType: w.packageType, names: `${w.partner1Name} a ${w.partner2Name}`, mail: r.mail,
        webOnly: !!w.preWeddingOnly });
      // Panel s PINem je nahoře stránky – po resetu z dlouhého seznamu by nebyl vidět.
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) { setError((e as Error).message); window.scrollTo({ top: 0, behavior: "smooth" }); }
  }

  async function setInquiryStatus(i: Inquiry, status: Inquiry["status"]) {
    try { await api(`/${i.id}`, { method: "PATCH", body: JSON.stringify({ status }) }, "/admin/inquiries"); load(); }
    catch (e) { setError((e as Error).message); }
  }

  const sug = fromInquiry?.suggested ?? {};
  const visibleInquiries = inquiries?.filter((i) => showDone || i.status === "nova") ?? [];

  return (
    <Shell>
      <header className="mb-8 flex items-center justify-between">
        <h1 className="text-2xl text-stone-800" style={{ fontFamily: "'Cormorant Garamond', serif", fontStyle: "italic" }}>Alba — admin</h1>
        <button className="text-sm text-stone-500 hover:text-stone-800"
          onClick={() => { sessionStorage.removeItem(KEY); setKey(null); setList(null); }}>Odhlásit</button>
      </header>

      <nav className="mb-6 flex gap-2 text-sm" aria-label="Sekce adminu">
        {([["alba", "Alba a poptávky"], ["partneri", "Partneři"], ["crosssell", "Nabídka alba"]] as const).map(([t, l]) => (
          <button key={t} onClick={() => setTab(t)} aria-current={tab === t ? "page" : undefined}
            className={`rounded-full px-4 py-1.5 ${tab === t ? "bg-stone-800 text-white" : "bg-white text-stone-600 hover:text-stone-900"}`}>{l}</button>
        ))}
      </nav>

      {tab === "partneri" ? <AdminPartners api={api} /> : tab === "crosssell" ? <AdminCrossSell api={api} /> : (<>
      {error && <p role="alert" className="mb-6 rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}

      {created && (
        <section className="mb-8 rounded-2xl border border-emerald-300 bg-emerald-50 p-5" aria-live="polite">
          <p className="font-medium text-emerald-900">{created.title}</p>
          <p className="mt-1 text-sm text-emerald-900">PIN se zobrazuje jen teď, předejte ho novomanželům.</p>
          {created.mail && <MailStatus mail={created.mail} />}
          <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
            <code className="rounded bg-white px-2 py-1 text-lg tracking-widest">{created.pin}</code>
            <a className="break-all underline" href={created.editUrl} target="_blank" rel="noreferrer">{created.editUrl}</a>
            <Copy text={`Odkaz pro správu alba: ${created.editUrl}\nPIN: ${created.pin}`} label="Kopírovat odkaz + PIN" />
            <button className="text-emerald-800 underline" onClick={() => setCreated(null)}>Skrýt</button>
          </div>
          <label className="mt-4 block text-sm text-emerald-900">Text pro novomanžele (zkopírujte a pošlete e-mailem):
            <textarea readOnly value={welcomeText(created)} rows={18} data-testid="welcome-text"
              className="mt-1 w-full rounded-lg border border-emerald-200 bg-white p-3 font-mono text-xs text-stone-800" />
          </label>
          <div className="mt-2 text-sm"><CopyButton text={welcomeText(created)} label="Kopírovat text" /></div>
        </section>
      )}

      {inquiries && (
        <section className="mb-10 rounded-2xl bg-white p-6 shadow-sm" aria-labelledby="poptavky">
          <div className="mb-4 flex items-center justify-between">
            <h2 id="poptavky" className="text-lg font-medium text-stone-800">
              Poptávky <span className="text-stone-400">({inquiries.filter((i) => i.status === "nova").length} nových)</span>
            </h2>
            <label className="text-xs text-stone-500">
              <input type="checkbox" checked={showDone} onChange={(e) => setShowDone(e.target.checked)} className="mr-1" />
              zobrazit i vyřízené
            </label>
          </div>
          {visibleInquiries.length === 0 ? <p className="text-sm text-stone-500">Žádné nové poptávky.</p> : (
            <ul className="divide-y divide-stone-100">
              {visibleInquiries.map((i) => (
                <li key={i.id} className="py-3 text-sm" data-testid="inquiry">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                      <span className="font-medium text-stone-800">{i.coupleNames || "—"}</span>
                      <span className="ml-2 text-stone-500">{i.email}</span>
                      {i.status === "vyrizena" && <span className="ml-2 rounded bg-stone-100 px-1.5 text-xs text-stone-600">vyřízená{i.weddingSlug && ` → ${i.weddingSlug}`}</span>}
                    </div>
                    <div className="space-x-3 whitespace-nowrap text-xs">
                      {!i.weddingSlug && (
                        <button className="rounded-full bg-stone-800 px-3 py-1 text-white hover:bg-stone-700"
                          onClick={() => { setFromInquiry(i); setCreated(null); document.getElementById("nove")?.scrollIntoView({ behavior: "smooth" }); }}>
                          Založit album
                        </button>
                      )}
                      {i.status === "nova"
                        ? <button className="text-stone-600 underline" onClick={() => setInquiryStatus(i, "vyrizena")}>Označit vyřízenou</button>
                        : !i.weddingSlug && <button className="text-stone-600 underline" onClick={() => setInquiryStatus(i, "nova")}>Vrátit mezi nové</button>}
                    </div>
                  </div>
                  <div className="mt-1 text-xs text-stone-500">
                    {fmtDate(i.createdAt)} · balíček {i.plan ?? "—"} · {FLOW_LABEL[i.flow ?? ""] ?? i.flow ?? "způsob neuveden"} · svatba {i.weddingDate || "—"} · šablona {tplLabel(i.templateId)}
                    {i.photosLink && <> · <a className="underline" href={i.photosLink} target="_blank" rel="noreferrer">fotky</a></>}
                    {i.partnerCode && (i.partnerName
                      ? <> · kód <strong>{i.partnerCode}</strong> ({i.partnerName}, −{i.discountPercent} %{i.discountedPrice ? `, ${i.discountedPrice.toLocaleString("cs-CZ")} Kč` : ""})</>
                      : <> · kód <span className="text-red-700">{i.partnerCode} (neplatný)</span></>)}
                  </div>
                  {i.message && <p className="mt-1 whitespace-pre-line text-stone-600">{i.message}</p>}
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <section className="mb-10 rounded-2xl bg-white p-6 shadow-sm" aria-labelledby="nove">
        <h2 id="nove" className="mb-4 text-lg font-medium text-stone-800">
          {fromInquiry ? `Nové album z poptávky: ${fromInquiry.coupleNames ?? ""}` : "Nové album"}
        </h2>
        {fromInquiry && (
          <p className="mb-4 text-sm text-stone-600">
            Předvyplněno z poptávky, vše lze upravit. Po založení se poptávka označí jako vyřízená.{" "}
            {sug.preWeddingOnly && <>Objednávka jen webu a pozvánek: je zaškrtnuté „Jen přípravný web (bez alba)“, web se založí hned a balíček určuje jen délku hostingu.{" "}</>}
            <button type="button" className="underline" onClick={() => setFromInquiry(null)}>Zrušit předvyplnění</button>
          </p>
        )}
        <form key={fromInquiry?.id ?? "manual"} action={create} className="grid gap-3 sm:grid-cols-2">
          <Field name="partner1Name" label="Jméno 1" required defaultValue={sug.partner1Name} />
          <Field name="partner2Name" label="Jméno 2" required defaultValue={sug.partner2Name} />
          <Field name="weddingDate" label="Datum svatby" type="date" required defaultValue={sug.weddingDate} />
          <label className="text-sm text-stone-600">Balíček
            <select name="packageType" defaultValue={sug.packageType ?? "STANDARD"} className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2">
              {(Object.keys(PKG_LABEL) as Pkg[]).map((p) => <option key={p} value={p}>{PKG_LABEL[p]} · {PKG_PHOTOS[p]} fotek</option>)}
            </select>
          </label>
          <label className="text-sm text-stone-600">Šablona
            <select name="templateId" defaultValue={sug.templateId ?? "tm-svetlo"} className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2">
              {TEMPLATES.map((t) => <option key={t.id} value={t.id}>{t.label} – {t.description}</option>)}
            </select>
          </label>
          <Field name="contactEmail" label="E-mail páru (upozornění o hostingu)" type="email" defaultValue={sug.contactEmail} />
          <Field name="photographerName" label="Fotograf (nepovinné)" defaultValue={sug.photographerName} />
          <Field name="photographerUrl" label="Web fotografa (nepovinné)" defaultValue={sug.photographerUrl} />
          <Field name="albumPassword" label="Heslo pro hosty (nepovinné)" />
          <label className="flex items-center gap-2 text-sm text-stone-600 sm:col-span-2">
            <input type="checkbox" name="preWeddingOnly" defaultChecked={!!sug.preWeddingOnly} /> Jen přípravný web (bez alba) – web pro hosty se založí hned
          </label>
          <label className="flex items-center gap-2 text-sm text-stone-600 sm:col-span-2">
            <input type="checkbox" name="sendEmail" defaultChecked /> Poslat páru e-mailem (odkaz na album, správu a PIN na e-mail páru)
          </label>
          <div className="sm:col-span-2">
            <button className="rounded-full bg-stone-800 px-5 py-2 text-sm text-white hover:bg-stone-700">Založit album</button>
            <span className="ml-3 text-xs text-stone-500">Slug a PIN se vygenerují, album začíná ve stavu „Připravuje se“.</span>
          </div>
        </form>
      </section>

      <section className="rounded-2xl bg-white p-6 shadow-sm" aria-labelledby="seznam">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 id="seznam" className="text-lg font-medium text-stone-800">Alba {list && <span className="text-stone-400">({list.length})</span>}</h2>
          <label className="flex items-center gap-2 text-xs text-stone-500">
            <input type="checkbox" checked={resetSendEmail} onChange={(e) => setResetSendEmail(e.target.checked)} />
            Poslat páru e-mailem (při „Nový PIN“)
          </label>
        </div>
        {!list ? <p className="text-sm text-stone-500">Načítám…</p> : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-wide text-stone-500">
                <tr><th className="py-2 pr-3">Pár / slug</th><th className="pr-3">Svatba</th><th className="pr-3">Balíček</th><th className="pr-3">Hosting do</th><th className="pr-3">Stav</th><th className="pr-3">Jen web</th><th /></tr>
              </thead>
              <tbody>
                {list.map((w) => (
                  <tr key={w.id} className="border-t border-stone-100 align-top">
                    <td className="py-3 pr-3">
                      <a className="font-medium text-stone-800 hover:underline" href={w.albumUrl} target="_blank" rel="noreferrer">
                        {w.partner1Name} &amp; {w.partner2Name}
                      </a>
                      <div className="text-xs text-stone-500">{w.slug}{w.passwordProtected && " · 🔒"}{w.photoSetKey && ` · statické: ${w.photoSetKey}`}</div>
                    </td>
                    <td className="pr-3">{fmtDate(w.weddingDate)}</td>
                    <td className="pr-3">
                      <select aria-label="Balíček" value={w.packageType ?? ""} onChange={(e) => patch(w.slug, { packageType: e.target.value as Pkg })}
                        className="rounded border border-stone-300 px-1 py-0.5">
                        {!w.packageType && <option value="">—</option>}
                        {(Object.keys(PKG_LABEL) as Pkg[]).map((p) => <option key={p} value={p}>{p}</option>)}
                      </select>
                    </td>
                    <td className="pr-3">{w.expiresAt ? fmtDate(w.expiresAt) : "neomezeno"}</td>
                    <td className="pr-3">
                      <select aria-label="Stav" value={w.status} onChange={(e) => {
                        const s = e.target.value as Status;
                        if (s === "LOCKED" && !confirm("Uzamknout album? Hosté ani novomanželé ho neuvidí.")) return;
                        patch(w.slug, { status: s });
                      }} className="rounded border border-stone-300 px-1 py-0.5">
                        {(Object.keys(STATUS_LABEL) as Status[]).map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
                      </select>
                    </td>
                    <td className="pr-3">
                      <input type="checkbox" aria-label="Jen přípravný web (bez alba)" title="Jen přípravný web a pozvánky, bez alba"
                        checked={!!w.preWeddingOnly}
                        onChange={async (e) => {
                          try { await api(`/${encodeURIComponent(w.slug)}`, { method: "PATCH", body: JSON.stringify({ preWeddingOnly: e.target.checked }) }, "/admin/cross-sell"); load(); }
                          catch (err) { setError((err as Error).message); }
                        }} />
                    </td>
                    <td className="space-x-3 whitespace-nowrap text-xs">
                      <Copy text={w.editUrl} label="Edit odkaz" />
                      <button className="text-stone-600 underline hover:text-stone-900" onClick={() => resetPin(w)}>Nový PIN</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      </>)}
    </Shell>
  );
}

function Field({ name, label, type = "text", required, defaultValue }: { name: string; label: string; type?: string; required?: boolean; defaultValue?: string }) {
  return (
    <label className="text-sm text-stone-600">{label}
      <input name={name} type={type} required={required} defaultValue={defaultValue ?? ""} className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2" />
    </label>
  );
}

export function MailStatus({ mail }: { mail: MailResult }) {
  const [cls, text] =
    mail.status === "SENT" ? ["text-emerald-900", `E-mail s odkazy a PINem odeslán na ${mail.to}.`]
    : mail.status === "NO_CONTACT_EMAIL" ? ["text-amber-800", "E-mail neodeslán – album nemá vyplněný e-mail páru. Pošlete text níže ručně."]
    : mail.status === "FAILED" ? ["text-red-800", `E-mail na ${mail.to ?? "pár"} se nepodařilo odeslat (${mail.error ?? "neznámá chyba"}). Pošlete text níže ručně.`]
    : ["text-stone-600", "E-mail páru se neposílal (vypnuto)."];
  return <p className={`mt-1 text-sm font-medium ${cls}`} data-testid="mail-status">{text}</p>;
}

function Copy({ text, label }: { text: string; label: string }) {
  const [done, setDone] = useState(false);
  return (
    <button type="button" className="text-stone-600 underline hover:text-stone-900"
      onClick={async () => { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 1500); }}>
      {done ? "Zkopírováno ✓" : label}
    </button>
  );
}

function CopyButton({ text, label }: { text: string; label: string }) {
  const [done, setDone] = useState(false);
  return (
    <button type="button" className="rounded-full bg-emerald-800 px-4 py-1.5 text-white hover:bg-emerald-700"
      onClick={async () => { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 1500); }}>
      {done ? "Zkopírováno ✓" : label}
    </button>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return <main className="min-h-screen bg-[#f6f2ea] px-5 py-12"><div className="mx-auto max-w-5xl">{children}</div></main>;
}
