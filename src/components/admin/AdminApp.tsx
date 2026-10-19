"use client";

import { useCallback, useEffect, useState } from "react";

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
  passwordProtected: boolean; albumUrl: string; editUrl: string; createdAt?: string;
};
type Created = { wedding: Wedding; pin: string; editUrl: string };

const KEY = "dztn_admin_key";
const STATUS_LABEL: Record<Status, string> = { PRE_EVENT: "Připravuje se", PUBLISHED: "Zveřejněno", LOCKED: "Uzamčeno" };
const PKG_LABEL: Record<Pkg, string> = { BASIC: "Basic (1 rok)", STANDARD: "Standard (2 roky)", PREMIUM: "Premium (5 let)" };
const fmtDate = (iso?: string) => (iso ? new Date(iso).toLocaleDateString("cs-CZ", { timeZone: "Europe/Prague" }) : "—");

export function AdminApp({ apiUrl }: { apiUrl: string }) {
  const [key, setKey] = useState<string | null>(null);
  const [list, setList] = useState<Wedding[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<{ title: string; pin: string; editUrl: string } | null>(null);

  useEffect(() => { setKey(sessionStorage.getItem(KEY)); }, []);

  const api = useCallback(async (path: string, init?: RequestInit) => {
    let r: Response;
    try {
      r = await fetch(`${apiUrl}/admin/weddings${path}`, {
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
      const body = Object.fromEntries([...fd.entries()].filter(([, v]) => String(v).trim() !== ""));
      const res: Created = await api("", { method: "POST", body: JSON.stringify(body) });
      setCreated({ title: `${res.wedding.partner1Name} & ${res.wedding.partner2Name}`, pin: res.pin, editUrl: res.editUrl });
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
      const r: { pin: string; editUrl: string } = await api(`/${w.slug}/reset-pin`, { method: "POST" });
      setCreated({ title: `${w.partner1Name} & ${w.partner2Name} (nový PIN)`, pin: r.pin, editUrl: r.editUrl });
    } catch (e) { setError((e as Error).message); }
  }

  return (
    <Shell>
      <header className="mb-8 flex items-center justify-between">
        <h1 className="text-2xl text-stone-800" style={{ fontFamily: "'Cormorant Garamond', serif", fontStyle: "italic" }}>Alba — admin</h1>
        <button className="text-sm text-stone-500 hover:text-stone-800"
          onClick={() => { sessionStorage.removeItem(KEY); setKey(null); setList(null); }}>Odhlásit</button>
      </header>

      {error && <p role="alert" className="mb-6 rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}

      {created && (
        <section className="mb-8 rounded-2xl border border-emerald-300 bg-emerald-50 p-5" aria-live="polite">
          <p className="font-medium text-emerald-900">{created.title}</p>
          <p className="mt-1 text-sm text-emerald-900">PIN se zobrazuje jen teď, předejte ho novomanželům.</p>
          <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
            <code className="rounded bg-white px-2 py-1 text-lg tracking-widest">{created.pin}</code>
            <a className="break-all underline" href={created.editUrl} target="_blank" rel="noreferrer">{created.editUrl}</a>
            <Copy text={`Odkaz pro správu alba: ${created.editUrl}\nPIN: ${created.pin}`} label="Kopírovat odkaz + PIN" />
            <button className="text-emerald-800 underline" onClick={() => setCreated(null)}>Skrýt</button>
          </div>
        </section>
      )}

      <section className="mb-10 rounded-2xl bg-white p-6 shadow-sm" aria-labelledby="nove">
        <h2 id="nove" className="mb-4 text-lg font-medium text-stone-800">Nové album</h2>
        <form action={create} className="grid gap-3 sm:grid-cols-2">
          <Field name="partner1Name" label="Jméno 1" required />
          <Field name="partner2Name" label="Jméno 2" required />
          <Field name="weddingDate" label="Datum svatby" type="date" required />
          <label className="text-sm text-stone-600">Balíček
            <select name="packageType" defaultValue="STANDARD" className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2">
              {(Object.keys(PKG_LABEL) as Pkg[]).map((p) => <option key={p} value={p}>{PKG_LABEL[p]}</option>)}
            </select>
          </label>
          <label className="text-sm text-stone-600">Motiv
            <select name="templateId" defaultValue="tm-svetlo" className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2">
              <option value="tm-svetlo">Světlo</option><option value="tm-zlato">Zlato</option><option value="tm-louka">Louka</option>
            </select>
          </label>
          <Field name="photographerName" label="Fotograf (nepovinné)" />
          <Field name="photographerUrl" label="Web fotografa (nepovinné)" />
          <Field name="albumPassword" label="Heslo pro hosty (nepovinné)" />
          <div className="sm:col-span-2">
            <button className="rounded-full bg-stone-800 px-5 py-2 text-sm text-white hover:bg-stone-700">Založit album</button>
            <span className="ml-3 text-xs text-stone-500">Slug a PIN se vygenerují, album začíná ve stavu „Připravuje se“.</span>
          </div>
        </form>
      </section>

      <section className="rounded-2xl bg-white p-6 shadow-sm" aria-labelledby="seznam">
        <h2 id="seznam" className="mb-4 text-lg font-medium text-stone-800">Alba {list && <span className="text-stone-400">({list.length})</span>}</h2>
        {!list ? <p className="text-sm text-stone-500">Načítám…</p> : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-wide text-stone-500">
                <tr><th className="py-2 pr-3">Pár / slug</th><th className="pr-3">Svatba</th><th className="pr-3">Balíček</th><th className="pr-3">Hosting do</th><th className="pr-3">Stav</th><th /></tr>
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
    </Shell>
  );
}

function Field({ name, label, type = "text", required }: { name: string; label: string; type?: string; required?: boolean }) {
  return (
    <label className="text-sm text-stone-600">{label}
      <input name={name} type={type} required={required} className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2" />
    </label>
  );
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

function Shell({ children }: { children: React.ReactNode }) {
  return <main className="min-h-screen bg-[#f6f2ea] px-5 py-12"><div className="mx-auto max-w-5xl">{children}</div></main>;
}
