import { GuestBook } from "@/components/GuestBook";

interface Props {
  coupleNames: string;
  date: string;
  /** id svatby pro vzkazník; bez něj se vzkazník neukáže */
  weddingId?: string;
  apiUrl?: string;
}

/**
 * „Připravujeme“ – album existuje, ale fotky ještě nejsou (PRE_EVENT nebo publikované bez fotek).
 * Vzkazník funguje už teď, hosté mohou psát přání před svatbou.
 */
export function PreEventPage({ coupleNames, date, weddingId, apiUrl }: Props) {
  return (
    <main className="min-h-[100svh]" style={{ background: "radial-gradient(ellipse at top, #fbf7f0 0%, #f1e9dc 60%, #e9dfcf 100%)" }}>
      <section className="flex min-h-[70svh] flex-col items-center justify-center px-6 py-20 text-center">
        <p className="mb-6 text-[11px] uppercase tracking-[0.35em] text-stone-500">Svatební album</p>
        <h1 className="text-4xl text-stone-800 md:text-6xl" style={{ fontFamily: "'Cormorant Garamond', serif", fontStyle: "italic", fontWeight: 300 }}>
          {coupleNames}
        </h1>
        {date && <p className="mt-4 text-sm tracking-[0.2em] text-stone-600">{date}</p>}
        <div className="my-8 h-px w-12 bg-stone-400/60" aria-hidden />
        <p className="max-w-md text-lg leading-relaxed text-stone-700" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
          Album se připravuje. Fotky tu budou brzy.
        </p>
        {weddingId && (
          <a href="#vzkazy" className="mt-10 rounded-full border border-stone-400 px-6 py-2.5 text-sm text-stone-700 transition hover:bg-white/70">
            Napsat přání
          </a>
        )}
      </section>
      {weddingId && apiUrl && (
        <div id="vzkazy">
          <GuestBook weddingId={weddingId} apiUrl={apiUrl} variant="light" />
        </div>
      )}
    </main>
  );
}
