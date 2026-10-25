"use client";

import { useState } from "react";
import { subscribeAnniversary } from "@/app/[slug]/vyroci/actions";

const input = "w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-sm text-stone-800 placeholder:text-stone-400 outline-none focus:border-stone-500 focus:ring-2 focus:ring-stone-200";

/** Volitelný e-mail s výslovným souhlasem. Pošleme potvrzovací e-mail (double opt-in) a v den výročí jeden e-mail. */
export function AnniversarySubscribe({ slug, consentText }: { slug: string; consentText: string }) {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const r = await subscribeAnniversary(slug, { email: email.trim(), consent, website });
    setBusy(false);
    if (!r.ok) { setError(r.error ?? "Nepodařilo se uložit."); return; }
    setDone(true);
  }

  if (done) {
    return (
      <p role="status" className="rounded-xl bg-emerald-50 px-5 py-4 text-center text-sm text-emerald-800">
        Na uvedenou adresu jsme poslali potvrzovací e-mail. Připomenutí začne platit po kliknutí na odkaz v něm.
      </p>
    );
  }
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3" noValidate>
      <label htmlFor="ann-email" className="sr-only">Váš e-mail</label>
      <input id="ann-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={254}
        placeholder="Váš e-mail" autoComplete="email" className={input} />
      <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}>
        <label>Web <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} /></label>
      </div>
      <label className="flex items-start gap-2 text-xs leading-relaxed text-stone-600">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5" />
        <span>{consentText}</span>
      </label>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <button type="submit" disabled={busy || !consent || !email.trim()}
        className="rounded-full border border-stone-400 py-2.5 text-sm text-stone-700 transition hover:bg-white/70 disabled:opacity-50">
        {busy ? "Odesílám…" : "Připomenout výročí"}
      </button>
    </form>
  );
}
