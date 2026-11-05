"use client";

import { useActionState, useEffect, useState } from "react";
import type { RsvpState } from "@/app/[slug]/pozvanka/actions";
import { missingMeal, type MealOption, type Person, type RsvpResponse } from "@/lib/invitations";
import type { InvitationTemplate } from "./templates";

type Action = (p: RsvpState, fd: FormData) => Promise<RsvpState>;

export function RsvpForm({ action, t, maxPeople, initial, open, deadline, meals = [] }: {
  action: Action; t: InvitationTemplate; maxPeople: number; initial?: RsvpResponse | null; open: boolean; deadline?: string;
  meals?: MealOption[];
}) {
  const [state, formAction, pending] = useActionState(action, { ok: false, response: initial ?? null });
  const current = state.response ?? null;
  const [editing, setEditing] = useState(!current);
  useEffect(() => { if (state.ok) setEditing(false); }, [state]);
  const [attending, setAttending] = useState<"yes" | "no" | "">(current ? (current.attending ? "yes" : "no") : "");
  const [count, setCount] = useState<number>(current?.attending && current.peopleCount ? current.peopleCount : maxPeople);
  const [people, setPeople] = useState<Person[]>(() => {
    const init = current?.people ?? [];
    return Array.from({ length: maxPeople }, (_, i) => init[i] ?? { name: i === 0 && current?.guestNames ? current.guestNames : "", mealId: "", diet: "" });
  });
  const setPerson = (i: number, patch: Partial<Person>) => setPeople(people.map((p, j) => (j === i ? { ...p, ...patch } : p)));
  const mealLabel = (id?: string | null) => meals.find((m) => m.id === id)?.label;
  const needsMeal = open && missingMeal(current, meals);

  const field = "w-full rounded-xl border px-4 py-3 text-base outline-none focus:ring-2";
  const fieldStyle = { borderColor: `${t.muted}66`, background: "rgba(255,255,255,0.6)", color: "#222" } as const;

  if (current && (!editing || !open)) {
    return (
      <section aria-live="polite" className="rounded-2xl border p-5 text-center" style={{ borderColor: `${t.accent}66` }}>
        <p className="text-lg" style={{ fontFamily: t.heading, fontStyle: t.italic ? "italic" : "normal" }}>
          {current.attending ? "Díky, počítáme s vámi!" : "Díky za odpověď, budete nám chybět."}
        </p>
        {current.attending && (
          <p className="mt-1 text-sm" style={{ color: t.muted }}>
            Přijde {current.peopleCount} {current.peopleCount === 1 ? "osoba" : current.peopleCount <= 4 ? "osoby" : "osob"}
            {current.guestNames ? `: ${current.guestNames}` : ""}
          </p>
        )}
        {current.attending && (current.people?.length ?? 0) > 0 && (
          <ul className="mt-2 space-y-0.5 text-sm" style={{ color: t.muted }}>
            {current.people!.map((p, i) => (
              <li key={i}>
                {p.name || `Host ${i + 1}`}{mealLabel(p.mealId) ? `: ${mealLabel(p.mealId)}` : ""}{p.diet ? ` (${p.diet})` : ""}
              </li>
            ))}
          </ul>
        )}
        {needsMeal && (
          <div role="status" className="mt-4 rounded-xl p-4 text-sm" style={{ background: `${t.accent}1a`, color: "#222" }}>
            <p className="font-medium">Doplňte prosím výběr jídla</p>
            <p className="mt-1" style={{ color: t.muted }}>Jídla jsme přidali až po vaší odpovědi. Vyberte prosím jídlo pro každého, kdo přijde{deadline ? ` (do ${deadline})` : ""}.</p>
            <button type="button" onClick={() => setEditing(true)} className="mt-3 rounded-full px-4 py-2 text-white" style={{ background: t.accent }}>
              Vybrat jídlo
            </button>
          </div>
        )}
        {open ? (
          !needsMeal && <button type="button" onClick={() => setEditing(true)} className="mt-4 text-sm underline underline-offset-4" style={{ color: t.accent }}>
            Změnit odpověď
          </button>
        ) : (
          <p className="mt-3 text-xs" style={{ color: t.muted }}>Odpověď už nejde měnit. Kdyby se něco změnilo, napište nám.</p>
        )}
      </section>
    );
  }

  if (!open) {
    return (
      <p className="rounded-2xl border p-5 text-center text-sm" style={{ borderColor: `${t.accent}66`, color: t.muted }}>
        Potvrzování účasti už je uzavřené. Kdybyste nám chtěli něco vzkázat, ozvěte se prosím přímo.
      </p>
    );
  }

  return (
    <form action={formAction} className="space-y-5 rounded-2xl border p-5" style={{ borderColor: `${t.accent}66` }}>
      <fieldset>
        <legend className="mb-3 w-full text-center text-lg" style={{ fontFamily: t.heading, fontStyle: t.italic ? "italic" : "normal" }}>
          Dorazíte?
        </legend>
        {deadline && <p className="-mt-2 mb-3 text-center text-xs" style={{ color: t.muted }}>Dejte nám prosím vědět do {deadline}.</p>}
        <div className="grid grid-cols-2 gap-3">
          {([["yes", "Ano, přijdu"], ["no", "Bohužel ne"]] as const).map(([v, label]) => (
            <label key={v} className="flex cursor-pointer items-center justify-center rounded-xl border px-3 py-3 text-sm transition"
              style={attending === v ? { background: t.button, color: t.buttonText, borderColor: t.button } : { borderColor: `${t.muted}66` }}>
              <input type="radio" name="attending" value={v} className="sr-only" checked={attending === v} onChange={() => setAttending(v)} required />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      {attending === "yes" && (
        <>
          {maxPeople > 1 ? (
            <div>
              <label htmlFor="peopleCount" className="mb-1 block text-sm">Kolik vás přijde?</label>
              <select id="peopleCount" name="peopleCount" value={String(count)} onChange={(e) => setCount(Number(e.target.value))} className={field} style={fieldStyle}>
                {Array.from({ length: maxPeople }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
              <p className="mt-1 text-xs" style={{ color: t.muted }}>Na pozvánku můžete přijít nejvýš {maxPeople}.</p>
            </div>
          ) : (
            <input type="hidden" name="peopleCount" value="1" />
          )}
          <input type="hidden" name="people" value={JSON.stringify(people.slice(0, maxPeople > 1 ? count : 1))} />
          <div className="space-y-3">
            {people.slice(0, maxPeople > 1 ? count : 1).map((p, i) => (
              <fieldset key={i} className="space-y-2 rounded-xl border p-3" style={{ borderColor: `${t.muted}44` }}>
                <legend className="px-1 text-xs" style={{ color: t.muted }}>{maxPeople > 1 ? `Host ${i + 1}` : "Vy"}</legend>
                {maxPeople > 1 && (
                  <input aria-label={`Jméno, host ${i + 1}`} maxLength={80} value={p.name ?? ""} onChange={(e) => setPerson(i, { name: e.target.value })}
                    placeholder="Jméno (nepovinné)" className={field} style={fieldStyle} />
                )}
                {meals.length > 0 && (
                  <select aria-label={`Hlavní jídlo, host ${i + 1}`} required value={p.mealId ?? ""} onChange={(e) => setPerson(i, { mealId: e.target.value })}
                    className={field} style={fieldStyle}>
                    <option value="" disabled>Vyberte hlavní jídlo</option>
                    {meals.map((m) => <option key={m.id} value={m.id}>{m.label}{m.description ? ` (${m.description})` : ""}</option>)}
                  </select>
                )}
                <input aria-label={`Strava a alergie, host ${i + 1}`} maxLength={200} value={p.diet ?? ""} onChange={(e) => setPerson(i, { diet: e.target.value })}
                  placeholder="Alergie nebo jiná strava (nepovinné)" className={field} style={fieldStyle} />
              </fieldset>
            ))}
          </div>
        </>
      )}

      <div>
        <label htmlFor="message" className="mb-1 block text-sm">Vzkaz pro nás <span style={{ color: t.muted }}>(nepovinné)</span></label>
        <textarea id="message" name="message" rows={3} maxLength={1000} defaultValue={current?.message ?? ""} className={`${field} resize-none`} style={fieldStyle} />
      </div>

      {/* honeypot */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>Web <input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>

      {state.error && <p role="alert" className="text-center text-sm text-red-700">{state.error}</p>}
      <button disabled={pending || !attending} className="w-full rounded-full py-3 text-sm tracking-wide transition disabled:opacity-50"
        style={{ background: t.button, color: t.buttonText }}>
        {pending ? "Odesílám…" : "Odeslat odpověď"}
      </button>
      <p className="text-center text-[11px] leading-relaxed" style={{ color: t.muted }}>
        Odpověď uvidí jen novomanželé. Údaje o stravě slouží jen k přípravě jídla.
      </p>
    </form>
  );
}
