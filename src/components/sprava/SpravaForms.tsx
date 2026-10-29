"use client";

import { useActionState, useState } from "react";
import type { FormState } from "@/app/[slug]/sprava/actions";

type Action = (prev: FormState, fd: FormData) => Promise<FormState>;

const input = "w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm text-stone-800 outline-none focus:border-stone-500 focus:ring-2 focus:ring-stone-200";

export function PinLogin({ action }: { action: Action }) {
  const [state, formAction, pending] = useActionState(action, { ok: false });
  return (
    <form action={formAction} className="mx-auto mt-16 max-w-xs space-y-4 text-center">
      <h1 className="text-2xl text-stone-800" style={{ fontFamily: "'Cormorant Garamond', serif", fontStyle: "italic" }}>Správa alba</h1>
      <label htmlFor="pin" className="block text-sm text-stone-600">Zadejte PIN, který jste od nás dostali.</label>
      <input id="pin" name="pin" type="password" inputMode="numeric" autoComplete="one-time-code" required autoFocus
        className={`${input} text-center tracking-[0.4em]`} aria-invalid={!!state.error} />
      {state.error && <p role="alert" className="text-sm text-red-700">{state.error}</p>}
      <button disabled={pending} className="w-full rounded-full bg-stone-800 py-2.5 text-sm text-white hover:bg-stone-700 disabled:opacity-50">
        {pending ? "Ověřuji…" : "Přihlásit"}
      </button>
    </form>
  );
}

export function SettingsForm({ action, passwordProtected, audioBackgroundUrl, closingQuote }: {
  action: Action; passwordProtected: boolean; audioBackgroundUrl: string; closingQuote: string;
}) {
  const [state, formAction, pending] = useActionState(action, { ok: false });
  const [mode, setMode] = useState<"keep" | "set" | "remove">("keep");
  return (
    <form action={formAction} className="space-y-6">
      <fieldset>
        <legend className="mb-2 text-sm font-medium text-stone-700">Heslo alba</legend>
        <p className="mb-3 text-sm text-stone-500">
          {passwordProtected ? "Album je chráněné heslem. Hosté ho musí zadat při otevření." : "Album je přístupné každému, kdo má odkaz."}
        </p>
        <div className="flex flex-wrap gap-4 text-sm text-stone-700">
          <label className="flex items-center gap-2"><input type="radio" name="passwordMode" value="keep" checked={mode === "keep"} onChange={() => setMode("keep")} /> Beze změny</label>
          <label className="flex items-center gap-2"><input type="radio" name="passwordMode" value="set" checked={mode === "set"} onChange={() => setMode("set")} /> {passwordProtected ? "Změnit heslo" : "Nastavit heslo"}</label>
          {passwordProtected && (
            <label className="flex items-center gap-2"><input type="radio" name="passwordMode" value="remove" checked={mode === "remove"} onChange={() => setMode("remove")} /> Zrušit heslo</label>
          )}
        </div>
        {mode === "set" && (
          <div className="mt-3">
            <label htmlFor="albumPassword" className="sr-only">Nové heslo</label>
            <input id="albumPassword" name="albumPassword" type="text" minLength={4} maxLength={64} placeholder="Nové heslo (min. 4 znaky)" className={input} autoComplete="new-password" />
            <p className="mt-1 text-xs text-stone-500">Po změně hesla budou muset hosté zadat nové heslo znovu.</p>
          </div>
        )}
      </fieldset>

      <div>
        <label htmlFor="audioBackgroundUrl" className="mb-1 block text-sm font-medium text-stone-700">Hudební podkres (odkaz na MP3)</label>
        <input id="audioBackgroundUrl" name="audioBackgroundUrl" type="url" defaultValue={audioBackgroundUrl} placeholder="https://…/nase-pisen.mp3" className={input} />
      </div>

      <div>
        <label htmlFor="closingQuote" className="mb-1 block text-sm font-medium text-stone-700">Závěrečný citát</label>
        <textarea id="closingQuote" name="closingQuote" rows={3} maxLength={400} defaultValue={closingQuote} className={`${input} resize-none`} />
      </div>

      <div className="flex items-center gap-4">
        <button disabled={pending} className="rounded-full bg-stone-800 px-6 py-2.5 text-sm text-white hover:bg-stone-700 disabled:opacity-50">
          {pending ? "Ukládám…" : "Uložit změny"}
        </button>
        {state.error && <p role="alert" className="text-sm text-red-700">{state.error}</p>}
        {state.message && <p role="status" className="text-sm text-emerald-700">{state.message}</p>}
      </div>
    </form>
  );
}

export function GiftThanksForm({ action, text, defaultText }: { action: Action; text: string; defaultText: string }) {
  const [state, formAction, pending] = useActionState(action, { ok: false });
  return (
    <form action={formAction} className="space-y-4">
      <label htmlFor="giftThanks" className="sr-only">Poděkování za dary</label>
      <textarea id="giftThanks" name="giftThanks" rows={5} maxLength={800} defaultValue={text}
        placeholder={defaultText || "Milí hosté, moc vám děkujeme za krásné dary a hlavně za vaši přítomnost na našem dni. ♥"}
        className={`${input} resize-y`} />
      <p className="text-xs text-stone-500">
        Text se zobrazí hostům v albu u fotky darů (v šablonách, které ji mají). Můžete ho kdykoli upravit; prázdné pole poděkování smaže.
      </p>
      <div className="flex items-center gap-4">
        <button disabled={pending} className="rounded-full bg-stone-800 px-6 py-2.5 text-sm text-white hover:bg-stone-700 disabled:opacity-50">
          {pending ? "Ukládám…" : "Uložit poděkování"}
        </button>
        {state.error && <p role="alert" className="text-sm text-red-700">{state.error}</p>}
        {state.message && <p role="status" className="text-sm text-emerald-700">{state.message}</p>}
      </div>
    </form>
  );
}
