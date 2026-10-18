"use client";

import { useActionState, useEffect, useId } from "react";
import { useRouter } from "next/navigation";
import type { UnlockState } from "@/app/[slug]/actions";

interface Props {
  coupleNames: string;
  date: string;
  action: (prev: UnlockState, formData: FormData) => Promise<UnlockState>;
}

/** Zamykací obrazovka zaheslovaného alba. Po odemčení se stránka znovu vyrenderuje na serveru. */
export function LockScreen({ coupleNames, date, action }: Props) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(action, { ok: false });
  const inputId = useId();
  const errId = useId();

  useEffect(() => {
    if (state.ok) router.refresh();
  }, [state.ok, router]);

  return (
    <main
      className="min-h-[100svh] flex items-center justify-center px-6 py-16"
      style={{ background: "radial-gradient(ellipse at top, #fbf7f0 0%, #f1e9dc 60%, #e9dfcf 100%)" }}
    >
      <div className="w-full max-w-sm text-center">
        <p className="text-[11px] uppercase tracking-[0.35em] text-stone-500 mb-6">Svatební album</p>
        <h1
          className="text-4xl md:text-5xl text-stone-800 mb-3"
          style={{ fontFamily: "'Cormorant Garamond', 'Playfair Display', serif", fontStyle: "italic", fontWeight: 400 }}
        >
          {coupleNames}
        </h1>
        {date && <p className="text-stone-500 text-sm tracking-wide mb-10">{date}</p>}

        <div className="mx-auto mb-8 h-px w-16 bg-stone-300" aria-hidden="true" />

        <form action={formAction} className="space-y-4" noValidate>
          <label htmlFor={inputId} className="block text-sm text-stone-600">
            Album je chráněné heslem. Najdete ho v pozvánce nebo ve zprávě od novomanželů.
          </label>
          <input
            id={inputId}
            name="password"
            type="password"
            autoComplete="current-password"
            required
            autoFocus
            aria-invalid={!!state.error}
            aria-describedby={state.error ? errId : undefined}
            placeholder="Heslo"
            className="w-full rounded-full border border-stone-300 bg-white/80 px-5 py-3 text-center text-base text-stone-800 placeholder:text-stone-400 outline-none focus:border-stone-500 focus:ring-2 focus:ring-stone-300"
          />
          {state.error && (
            <p id={errId} role="alert" className="text-sm text-red-700">
              {state.error}
            </p>
          )}
          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-full bg-stone-800 py-3 text-sm font-medium tracking-wide text-white transition-colors hover:bg-stone-700 disabled:opacity-50"
          >
            {pending ? "Ověřuji…" : "Otevřít album"}
          </button>
        </form>
      </div>
    </main>
  );
}
