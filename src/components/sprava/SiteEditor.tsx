"use client";

import { useState, useTransition } from "react";
import type { ArrangeResult, SiteInput } from "@/app/[slug]/sprava/actions";
import { INFO_TYPES, type SiteView } from "@/lib/invitations";
import { INVITATION_TEMPLATES } from "@/components/invitation/templates";
import { CoverUploader, type CoverActions } from "./CoverUploader";

const input = "w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-stone-800 outline-none focus:border-stone-500 focus:ring-2 focus:ring-stone-200";
const label = "mb-1 block text-xs font-medium text-stone-600";

type P = SiteInput["program"][number];
type B = SiteInput["infoBlocks"][number];
type C = SiteInput["contacts"][number];

const s = (v?: string | null) => v ?? "";

/** Editor webu pro hosty: texty, šablona pozvánek, program, informace, kontakty, publikace. */
export function SiteEditor({ slug, site, save, cover }: { slug: string; site: SiteView; save: (i: SiteInput) => Promise<ArrangeResult>; cover: CoverActions }) {
  const [headline, setHeadline] = useState(s(site.headline));
  const [intro, setIntro] = useState(s(site.intro));
  const [invitationText, setInvitationText] = useState(s(site.invitationText));
  const [templateId, setTemplateId] = useState(site.invitationTemplateId ?? "svetlo");
  const [deadline, setDeadline] = useState(s(site.rsvpDeadline));
  const [published, setPublished] = useState(site.published);
  const [program, setProgram] = useState<P[]>(site.program?.length ? site.program.map((p) => ({
    time: s(p.time), title: p.title, place: s(p.place), address: s(p.address), mapUrl: s(p.mapUrl), note: s(p.note),
  })) : [
    { time: "", title: "Obřad", place: "", address: "", mapUrl: "", note: "" },
    { time: "", title: "Hostina", place: "", address: "", mapUrl: "", note: "" },
  ]);
  const [blocks, setBlocks] = useState<B[]>(site.infoBlocks?.length ? site.infoBlocks.map((b) => ({ type: b.type, title: s(b.title), text: s(b.text), url: s(b.url) })) : []);
  const [contacts, setContacts] = useState<C[]>(site.contacts?.map((c) => ({ name: c.name, role: s(c.role), phone: s(c.phone) })) ?? []);
  const [meals, setMeals] = useState<{ id?: string; label: string; description?: string }[]>(
    (site.mealOptions ?? []).map((m) => ({ id: m.id, label: m.label, description: s(m.description) })));
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();

  const upd = <T,>(list: T[], set: (l: T[]) => void, i: number, patch: Partial<T>) => set(list.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const move = <T,>(list: T[], set: (l: T[]) => void, i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= list.length) return;
    const n = [...list];
    [n[i], n[j]] = [n[j], n[i]];
    set(n);
  };

  const submit = (publish?: boolean) => start(async () => {
    const pub = publish ?? published;
    const r = await save({ headline, intro, invitationText, invitationTemplateId: templateId, rsvpDeadline: deadline || null, published: pub,
      program, infoBlocks: blocks, contacts, mealOptions: meals });
    if (r.ok) {
      setPublished(pub);
      setMsg({ ok: true, text: publish === undefined ? "Uloženo ✓" : pub ? "Web je zveřejněný ✓" : "Web je skrytý, hosté uvidí jen „připravujeme“." });
    } else setMsg({ ok: false, text: r.error });
  });

  return (
    <div className="space-y-10">
      <div className={`rounded-xl p-4 text-sm ${published ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-900"}`}>
        {published
          ? <>Web je zveřejněný na <a className="underline" href={`/${slug}`} target="_blank" rel="noopener noreferrer">dneszitranavzdy.cz/{slug}</a>. Hosté se na něj dostanou i z pozvánky.</>
          : <>Web zatím není zveřejněný. Na adrese alba hosté vidí „Album se připravuje“. Pozvánky fungují i bez webu.</>}
      </div>

      <section className="space-y-4">
        <h3 className="font-medium text-stone-800">Úvod</h3>
        <div><label className={label} htmlFor="headline">Nadpis</label>
          <input id="headline" className={input} maxLength={120} value={headline} onChange={(e) => setHeadline(e.target.value)} placeholder="Bereme se a slavíme s vámi" /></div>
        <div><label className={label} htmlFor="intro">Pár slov pro hosty</label>
          <textarea id="intro" className={`${input} resize-y`} rows={3} maxLength={2000} value={intro} onChange={(e) => setIntro(e.target.value)}
            placeholder="Tady najdete všechno, co budete potřebovat: kdy a kam přijet, kde se vyspat a co si vzít na sebe." /></div>
      </section>

      <section className="space-y-4">
        <h3 className="font-medium text-stone-800">Pozvánka</h3>
        <div><label className={label} htmlFor="invText">Text pozvánky</label>
          <textarea id="invText" className={`${input} resize-y`} rows={3} maxLength={1500} value={invitationText} onChange={(e) => setInvitationText(e.target.value)}
            placeholder="Budeme moc rádi, když tenhle den strávíte s námi." /></div>
        <div className="max-w-xs"><label className={label} htmlFor="deadline">Odpovědět do</label>
          <input id="deadline" type="date" className={input} value={deadline} onChange={(e) => setDeadline(e.target.value)} /></div>
        <div>
          <p className={label}>Vzhled pozvánky (čas a místo se berou z prvního bodu programu)</p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {INVITATION_TEMPLATES.map((t) => (
              <button type="button" key={t.id} onClick={() => setTemplateId(t.id)} aria-pressed={templateId === t.id}
                className={`overflow-hidden rounded-xl border text-left transition ${templateId === t.id ? "border-stone-800 ring-2 ring-stone-800" : "border-stone-200 hover:border-stone-400"}`}>
                <div className="flex h-20 items-center justify-center" style={{ background: t.bg }}>
                  {t.photo
                    // eslint-disable-next-line @next/next/no-img-element
                    ? <img src={t.photo} alt="" className="h-16 w-12 rounded object-cover" style={{ border: `2px solid ${t.accent}` }} />
                    : <span className="text-xl" style={{ fontFamily: t.heading, color: t.accent }}>A&amp;B</span>}
                </div>
                <div className="px-3 py-2">
                  <p className="text-sm font-medium text-stone-800">{t.name}</p>
                  <p className="text-[11px] leading-tight text-stone-500">{t.description}</p>
                </div>
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-stone-500">
            Všechny šablony v plné velikosti: <a href="/pozvanky-ukazka" target="_blank" rel="noopener noreferrer" className="underline">ukázka pozvánek</a>.
            Fotky jsou zatím ukázkové.
          </p>
        </div>
      </section>

      <section>
        <h3 className="mb-1 font-medium text-stone-800">Vlastní fotka na pozvánku</h3>
        <p className="mb-3 text-xs text-stone-500">Nahradí ukázkovou fotku ve všech šablonách, které fotku mají. Nejlépe na výšku.</p>
        <CoverUploader initialUrl={site.coverUrl ?? null} actions={cover} />
      </section>

      <section>
        <h3 className="mb-1 font-medium text-stone-800">Jídlo</h3>
        <p className="mb-3 text-xs text-stone-500">
          Když tu zadáte možnosti hlavního jídla, každý host si v odpovědi jedno vybere. Hosté můžou vždycky napsat alergie nebo jinou stravu.
          Nechcete výběr jídla? Nechte prázdné.
        </p>
        <ul className="space-y-2">
          {meals.map((m, i) => (
            <li key={i} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
              <input aria-label="Jídlo" className={input} maxLength={80} placeholder="např. Svíčková" value={m.label} onChange={(e) => upd(meals, setMeals, i, { label: e.target.value })} />
              <input aria-label="Popis jídla" className={input} maxLength={300} placeholder="Popis (nepovinné)" value={m.description ?? ""} onChange={(e) => upd(meals, setMeals, i, { description: e.target.value })} />
              <button type="button" onClick={() => setMeals(meals.filter((_, j) => j !== i))} className="text-xs text-stone-500 hover:text-red-700">Odebrat</button>
            </li>
          ))}
        </ul>
        {meals.length < 8 && (
          <button type="button" onClick={() => setMeals([...meals, { label: "", description: "" }])}
            className="mt-3 rounded-full border border-stone-300 px-4 py-1.5 text-sm text-stone-700 hover:bg-stone-100">+ Přidat jídlo</button>
        )}
        {meals.length > 0 && <p className="mt-2 text-xs text-stone-500">Kdo už odpověděl, výběr jídla nemá. Můžete ho poprosit, ať odpověď upraví.</p>}
      </section>

      <section>
        <h3 className="mb-3 font-medium text-stone-800">Program</h3>
        <ul className="space-y-3">
          {program.map((p, i) => (
            <li key={i} className="rounded-xl border border-stone-200 p-3">
              <div className="grid grid-cols-[5.5rem_1fr] gap-2">
                <input aria-label="Čas" className={input} placeholder="14:00" maxLength={5} value={p.time} onChange={(e) => upd(program, setProgram, i, { time: e.target.value })} />
                <input aria-label="Co se děje" className={input} placeholder="Obřad" maxLength={120} value={p.title} onChange={(e) => upd(program, setProgram, i, { title: e.target.value })} />
              </div>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                <input aria-label="Místo" className={input} placeholder="Místo, např. Zámecká zahrada" maxLength={120} value={p.place} onChange={(e) => upd(program, setProgram, i, { place: e.target.value })} />
                <input aria-label="Adresa" className={input} placeholder="Adresa" maxLength={200} value={p.address} onChange={(e) => upd(program, setProgram, i, { address: e.target.value })} />
                <input aria-label="Odkaz na mapu" className={`${input} sm:col-span-2`} placeholder="Odkaz na mapu (https://mapy.cz/… nebo Google Maps)" maxLength={500} value={p.mapUrl} onChange={(e) => upd(program, setProgram, i, { mapUrl: e.target.value })} />
                <input aria-label="Poznámka" className={`${input} sm:col-span-2`} placeholder="Poznámka (nepovinné)" maxLength={500} value={p.note} onChange={(e) => upd(program, setProgram, i, { note: e.target.value })} />
              </div>
              <Row onUp={() => move(program, setProgram, i, -1)} onDown={() => move(program, setProgram, i, 1)} onRemove={() => setProgram(program.filter((_, j) => j !== i))} />
            </li>
          ))}
        </ul>
        <button type="button" onClick={() => setProgram([...program, { time: "", title: "", place: "", address: "", mapUrl: "", note: "" }])}
          className="mt-3 rounded-full border border-stone-300 px-4 py-1.5 text-sm text-stone-700 hover:bg-stone-100">+ Přidat bod programu</button>
      </section>

      <section>
        <h3 className="mb-1 font-medium text-stone-800">Praktické informace</h3>
        <p className="mb-3 text-xs text-stone-500">Ubytování, doprava, parkování, dress code… Co nevyplníte, hosté neuvidí.</p>
        <ul className="space-y-3">
          {blocks.map((b, i) => (
            <li key={i} className="rounded-xl border border-stone-200 p-3">
              <div className="grid gap-2 sm:grid-cols-[10rem_1fr]">
                <select aria-label="Typ" className={input} value={b.type} onChange={(e) => upd(blocks, setBlocks, i, { type: e.target.value })}>
                  {INFO_TYPES.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
                </select>
                <input aria-label="Nadpis" className={input} maxLength={120} placeholder={INFO_TYPES.find((t) => t.id === b.type)?.label} value={b.title} onChange={(e) => upd(blocks, setBlocks, i, { title: e.target.value })} />
              </div>
              <textarea aria-label="Text" className={`${input} mt-2 resize-y`} rows={3} maxLength={3000} value={b.text} onChange={(e) => upd(blocks, setBlocks, i, { text: e.target.value })} />
              <input aria-label="Odkaz" className={`${input} mt-2`} maxLength={500} placeholder="Odkaz (nepovinné, https://…)" value={b.url} onChange={(e) => upd(blocks, setBlocks, i, { url: e.target.value })} />
              <Row onUp={() => move(blocks, setBlocks, i, -1)} onDown={() => move(blocks, setBlocks, i, 1)} onRemove={() => setBlocks(blocks.filter((_, j) => j !== i))} />
            </li>
          ))}
        </ul>
        <div className="mt-3 flex flex-wrap gap-2">
          {INFO_TYPES.map((t) => (
            <button key={t.id} type="button" onClick={() => setBlocks([...blocks, { type: t.id, title: "", text: "", url: "" }])}
              className="rounded-full border border-stone-300 px-3 py-1 text-xs text-stone-700 hover:bg-stone-100">+ {t.label}</button>
          ))}
        </div>
      </section>

      <section>
        <h3 className="mb-1 font-medium text-stone-800">Kontakty</h3>
        <p className="mb-3 text-xs text-stone-500">Komu mohou hosté v den svatby zavolat (svědek, koordinátorka…).</p>
        <ul className="space-y-2">
          {contacts.map((c, i) => (
            <li key={i} className="grid gap-2 sm:grid-cols-[1fr_1fr_1fr_auto]">
              <input aria-label="Jméno" className={input} placeholder="Jméno" maxLength={80} value={c.name} onChange={(e) => upd(contacts, setContacts, i, { name: e.target.value })} />
              <input aria-label="Role" className={input} placeholder="svědek" maxLength={80} value={c.role} onChange={(e) => upd(contacts, setContacts, i, { role: e.target.value })} />
              <input aria-label="Telefon" className={input} placeholder="+420 …" maxLength={30} value={c.phone} onChange={(e) => upd(contacts, setContacts, i, { phone: e.target.value })} />
              <button type="button" onClick={() => setContacts(contacts.filter((_, j) => j !== i))} className="text-xs text-stone-500 hover:text-red-700">Odebrat</button>
            </li>
          ))}
        </ul>
        {contacts.length < 6 && (
          <button type="button" onClick={() => setContacts([...contacts, { name: "", role: "", phone: "" }])}
            className="mt-3 rounded-full border border-stone-300 px-4 py-1.5 text-sm text-stone-700 hover:bg-stone-100">+ Přidat kontakt</button>
        )}
      </section>

      <div className="sticky bottom-3 flex flex-wrap items-center gap-3 rounded-2xl bg-white/95 p-3 shadow-md backdrop-blur">
        <button disabled={pending} onClick={() => submit()} className="rounded-full bg-stone-800 px-5 py-2 text-sm text-white hover:bg-stone-700 disabled:opacity-50">
          {pending ? "Ukládám…" : "Uložit"}
        </button>
        <button disabled={pending} onClick={() => submit(!published)} className="rounded-full border border-stone-300 px-5 py-2 text-sm text-stone-700 hover:bg-stone-100 disabled:opacity-50">
          {published ? "Skrýt web" : "Uložit a zveřejnit"}
        </button>
        {msg && <p role={msg.ok ? "status" : "alert"} className={`text-sm ${msg.ok ? "text-emerald-700" : "text-red-700"}`}>{msg.text}</p>}
      </div>
    </div>
  );
}

function Row({ onUp, onDown, onRemove }: { onUp: () => void; onDown: () => void; onRemove: () => void }) {
  return (
    <div className="mt-2 flex justify-end gap-3 text-xs text-stone-500">
      <button type="button" onClick={onUp} aria-label="Posunout nahoru" className="hover:text-stone-800">↑</button>
      <button type="button" onClick={onDown} aria-label="Posunout dolů" className="hover:text-stone-800">↓</button>
      <button type="button" onClick={onRemove} className="hover:text-red-700">Odebrat</button>
    </div>
  );
}
