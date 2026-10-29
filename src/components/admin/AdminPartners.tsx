"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * Admin: partnerský program (fotografové, místa konání). Seznam partnerů, schválení / deaktivace,
 * úprava kódu, nastavení slevy a provize, přehled objednávek a ruční „vyplaceno“.
 */

type Api = (path: string, init?: RequestInit, base?: string) => Promise<any>; // eslint-disable-line @typescript-eslint/no-explicit-any
type PStatus = "PENDING" | "ACTIVE" | "INACTIVE";
type Order = {
  inquiryId: string; coupleNames?: string; plan?: string; createdAt?: string; weddingSlug?: string;
  listPrice?: number; discountedPrice?: number; commissionPercent?: number; commission?: number; commissionPaidAt?: string;
};
type Partner = {
  id: string; name: string; email: string; phone?: string; web?: string; type?: string; code: string; status: PStatus;
  note?: string; createdAt?: string; approvedAt?: string; approvalMailSentAt?: string;
  orders: number; albums: number; commissionOwed: number; commissionPaid: number; orderList: Order[];
};
type Settings = { discountPercent: number; commissionPercent: number };

const STATUS_LABEL: Record<PStatus, string> = { PENDING: "Čeká na schválení", ACTIVE: "Aktivní", INACTIVE: "Deaktivován" };
const TYPE_LABEL: Record<string, string> = { fotograf: "fotograf", misto: "místo konání", jine: "jiné" };
const czk = (n?: number) => (n === undefined || n === null ? "—" : `${n.toLocaleString("cs-CZ")} Kč`);
const fmtDate = (iso?: string) => (iso ? new Date(iso).toLocaleDateString("cs-CZ", { timeZone: "Europe/Prague" }) : "—");
const webHref = (w: string) => (w.startsWith("@") ? `https://www.instagram.com/${w.slice(1)}` : /^https?:\/\//i.test(w) ? w : `https://${w}`);

export function AdminPartners({ api }: { api: Api }) {
  const [list, setList] = useState<Partner[] | null>(null);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [sendEmail, setSendEmail] = useState(true);
  const [open, setOpen] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const [p, s] = await Promise.all([api("/partners", undefined, "/admin"), api("/partner-settings", undefined, "/admin")]);
      setList(p); setSettings(s);
    } catch (e) { setMsg({ ok: false, text: (e as Error).message }); }
  }, [api]);

  useEffect(() => { load(); }, [load]);

  async function patch(p: Partner, body: Record<string, unknown>) {
    setMsg(null);
    try {
      const r: { partner: Partner; approvalMail?: string } =
        await api(`/partners/${p.id}`, { method: "PATCH", body: JSON.stringify(body) }, "/admin");
      if (r.approvalMail === "SENT") setMsg({ ok: true, text: `Schváleno, kód ${r.partner.code} odeslán na ${r.partner.email}.` });
      else if (r.approvalMail === "FAILED") setMsg({ ok: false, text: `Schváleno, ale e-mail na ${r.partner.email} se nepodařilo odeslat. Pošlete kód ručně.` });
      else if (r.approvalMail === "NOT_REQUESTED") setMsg({ ok: true, text: `Schváleno bez e-mailu. Kód: ${r.partner.code}` });
      load();
    } catch (e) { setMsg({ ok: false, text: (e as Error).message }); }
  }

  async function editCode(p: Partner) {
    const code = prompt(`Nový kód pro ${p.name} (A–Z, 0–9):`, p.code);
    if (code && code.trim() && code.trim().toUpperCase() !== p.code) await patch(p, { code });
  }

  async function saveSettings(fd: FormData) {
    setMsg(null);
    try {
      const s = await api("/partner-settings", { method: "PUT", body: JSON.stringify({
        discountPercent: Number(fd.get("discountPercent")), commissionPercent: Number(fd.get("commissionPercent")) }) }, "/admin");
      setSettings(s); setMsg({ ok: true, text: "Nastavení uloženo. Platí pro nové poptávky." });
    } catch (e) { setMsg({ ok: false, text: (e as Error).message }); }
  }

  async function markPaid(o: Order, paid: boolean) {
    try { await api(`/partner-commissions/${o.inquiryId}`, { method: "PATCH", body: JSON.stringify({ paid }) }, "/admin"); load(); }
    catch (e) { setMsg({ ok: false, text: (e as Error).message }); }
  }

  const pending = list?.filter((p) => p.status === "PENDING").length ?? 0;

  return (
    <div className="space-y-8">
      {msg && <p role="status" className={`rounded-lg p-3 text-sm ${msg.ok ? "bg-emerald-50 text-emerald-900" : "bg-red-50 text-red-800"}`}>{msg.text}</p>}

      <section className="rounded-2xl bg-white p-6 shadow-sm" aria-labelledby="partner-settings">
        <h2 id="partner-settings" className="mb-3 text-lg font-medium text-stone-800">Nastavení programu</h2>
        {settings && (
          <form key={`${settings.discountPercent}-${settings.commissionPercent}`} action={saveSettings} className="flex flex-wrap items-end gap-4 text-sm">
            <label className="text-stone-600">Sleva pro páry (%)
              <input name="discountPercent" type="number" min={0} max={50} defaultValue={settings.discountPercent} className="mt-1 block w-24 rounded-lg border border-stone-300 px-3 py-2" />
            </label>
            <label className="text-stone-600">Provize partnera (%)
              <input name="commissionPercent" type="number" min={0} max={100} defaultValue={settings.commissionPercent} className="mt-1 block w-24 rounded-lg border border-stone-300 px-3 py-2" />
            </label>
            <button className="rounded-full bg-stone-800 px-5 py-2 text-white hover:bg-stone-700">Uložit</button>
            <span className="text-xs text-stone-500">Provize se počítá z ceny po slevě. Už uložené poptávky si drží % z doby objednání.</span>
          </form>
        )}
      </section>

      <section className="rounded-2xl bg-white p-6 shadow-sm" aria-labelledby="partners">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 id="partners" className="text-lg font-medium text-stone-800">
            Partneři {list && <span className="text-stone-400">({list.length}{pending ? `, ${pending} čeká` : ""})</span>}
          </h2>
          <label className="flex items-center gap-2 text-xs text-stone-500">
            <input type="checkbox" checked={sendEmail} onChange={(e) => setSendEmail(e.target.checked)} />
            Při schválení poslat partnerovi e-mail s kódem
          </label>
        </div>
        {!list ? <p className="text-sm text-stone-500">Načítám…</p> : list.length === 0 ? <p className="text-sm text-stone-500">Zatím žádní partneři.</p> : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-wide text-stone-500">
                <tr><th className="py-2 pr-3">Partner</th><th className="pr-3">Kód</th><th className="pr-3">Stav</th><th className="pr-3">Objednávky</th><th className="pr-3">Provize k výplatě</th><th /></tr>
              </thead>
              <tbody>
                {list.map((p) => (
                  <PartnerRow key={p.id} p={p} open={open === p.id} onToggle={() => setOpen(open === p.id ? null : p.id)}
                    onApprove={() => patch(p, { status: "ACTIVE", sendEmail })}
                    onDeactivate={() => confirm(`Deaktivovat ${p.name}? Kód ${p.code} přestane platit.`) && patch(p, { status: "INACTIVE" })}
                    onEditCode={() => editCode(p)} onPaid={markPaid} />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

function PartnerRow({ p, open, onToggle, onApprove, onDeactivate, onEditCode, onPaid }: {
  p: Partner; open: boolean; onToggle: () => void; onApprove: () => void; onDeactivate: () => void; onEditCode: () => void;
  onPaid: (o: Order, paid: boolean) => void;
}) {
  return (
    <>
      <tr className="border-t border-stone-100 align-top">
        <td className="py-3 pr-3">
          <div className="font-medium text-stone-800">{p.name}</div>
          <div className="text-xs text-stone-500">
            {TYPE_LABEL[p.type ?? ""] ?? p.type} · <a className="underline" href={`mailto:${p.email}`}>{p.email}</a>
            {p.phone && <> · {p.phone}</>}
            {p.web && <> · <a className="underline" href={webHref(p.web)} target="_blank" rel="noreferrer">{p.web}</a></>}
            {" "}· registrace {fmtDate(p.createdAt)}
          </div>
        </td>
        <td className="pr-3"><code className="rounded bg-stone-100 px-1.5 py-0.5">{p.code}</code></td>
        <td className="pr-3">{STATUS_LABEL[p.status]}</td>
        <td className="pr-3">
          <button className="underline" onClick={onToggle}>{p.orders} poptávek · {p.albums} alb</button>
        </td>
        <td className="pr-3">{czk(p.commissionOwed)}{p.commissionPaid > 0 && <div className="text-xs text-stone-500">vyplaceno {czk(p.commissionPaid)}</div>}</td>
        <td className="space-x-3 whitespace-nowrap text-xs">
          {p.status !== "ACTIVE" && <button className="text-emerald-700 underline" onClick={onApprove}>{p.status === "PENDING" ? "Schválit" : "Znovu aktivovat"}</button>}
          {p.status === "ACTIVE" && <button className="text-red-700 underline" onClick={onDeactivate}>Deaktivovat</button>}
          <button className="text-stone-600 underline" onClick={onEditCode}>Upravit kód</button>
        </td>
      </tr>
      {open && (
        <tr className="bg-stone-50">
          <td colSpan={6} className="px-3 py-3">
            {p.orderList.length === 0 ? <p className="text-xs text-stone-500">Zatím žádná poptávka s tímto kódem.</p> : (
              <table className="w-full text-xs">
                <thead className="text-stone-500"><tr><th className="text-left">Pár</th><th className="text-left">Datum</th><th className="text-left">Balíček</th><th className="text-left">Album</th><th className="text-left">Cena po slevě</th><th className="text-left">Provize</th><th /></tr></thead>
                <tbody>
                  {p.orderList.map((o) => (
                    <tr key={o.inquiryId} className="border-t border-stone-200">
                      <td className="py-1">{o.coupleNames}</td>
                      <td>{fmtDate(o.createdAt)}</td>
                      <td>{o.plan ?? "—"}</td>
                      <td>{o.weddingSlug ?? <span className="text-stone-400">jen poptávka</span>}</td>
                      <td>{czk(o.discountedPrice)}</td>
                      <td>{czk(o.commission)}{o.commissionPercent !== undefined && o.commissionPercent !== null && ` (${o.commissionPercent} %)`}</td>
                      <td>
                        {o.commissionPaidAt
                          ? <>vyplaceno {fmtDate(o.commissionPaidAt)} <button className="underline" onClick={() => onPaid(o, false)}>zrušit</button></>
                          : o.weddingSlug && <button className="underline" onClick={() => onPaid(o, true)}>Označit vyplaceno</button>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            <p className="mt-2 text-xs text-stone-500">Provize k výplatě = objednávky, ze kterých je založené album a ještě nejsou označené jako vyplacené.</p>
          </td>
        </tr>
      )}
    </>
  );
}
