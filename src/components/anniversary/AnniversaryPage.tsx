import { czDate, czYears, type AnniversaryView } from "@/lib/anniversary";
import { AnniversaryForm } from "./AnniversaryForm";
import { AnniversarySubscribe } from "./AnniversarySubscribe";

const serif = { fontFamily: "'Cormorant Garamond', serif" } as const;

function formatDate(iso: string) {
  try {
    return new Intl.DateTimeFormat("cs-CZ", { day: "numeric", month: "long", year: "numeric" }).format(new Date(iso));
  } catch { return iso; }
}

/** Stránka výročí /{slug}/vyroci: formulář, schválené veřejné příspěvky, přihlášení k připomenutí. */
export function AnniversaryPage({ slug, data, notice }: { slug: string; data: AnniversaryView; notice?: "potvrzeno" | "odhlaseno" }) {
  const couple = `${data.partner1Name} & ${data.partner2Name}`;
  return (
    <main className="min-h-[100svh]" style={{ background: "radial-gradient(ellipse at top, #fbf7f0 0%, #f1e9dc 60%, #e9dfcf 100%)" }}>
      <section className="flex flex-col items-center px-6 pb-10 pt-20 text-center">
        <p className="mb-6 text-[11px] uppercase tracking-[0.35em] text-stone-500">Výročí svatby</p>
        <h1 className="text-4xl text-stone-800 md:text-6xl" style={{ ...serif, fontStyle: "italic", fontWeight: 300 }}>{couple}</h1>
        <p className="mt-4 text-sm tracking-[0.2em] text-stone-600">{czDate(data.weddingDate)}</p>
        <div className="my-8 h-px w-12 bg-stone-400/60" aria-hidden />
        {data.phase === "OPEN" && (
          <p className="max-w-lg text-lg leading-relaxed text-stone-700" style={serif}>
            Uběhl {czYears(data.year)} od svatby. Napište novomanželům pár slov, třeba co jim přejete do dalšího roku,
            nebo přidejte fotku s komentářem.
          </p>
        )}
        {data.phase === "NOT_YET" && (
          <p className="max-w-lg text-lg leading-relaxed text-stone-700" style={serif}>
            Stránka výročí se otevře {czDate(data.opensOn)}. Do té doby si můžete nechat poslat připomenutí.
          </p>
        )}
        {data.phase === "CLOSED" && (
          <p className="max-w-lg text-lg leading-relaxed text-stone-700" style={serif}>
            Příspěvky se už nepřijímají (skončily {czDate(data.closesOn)}). Díky všem, kdo něco poslali.
          </p>
        )}
      </section>

      {notice === "potvrzeno" && (
        <p role="status" className="mx-auto mb-6 max-w-xl rounded-xl bg-emerald-50 px-5 py-3 text-center text-sm text-emerald-800">
          Děkujeme, e-mail je potvrzený. V den výročí vám pošleme jeden e-mail s odkazem sem.
        </p>
      )}
      {notice === "odhlaseno" && (
        <p role="status" className="mx-auto mb-6 max-w-xl rounded-xl bg-stone-100 px-5 py-3 text-center text-sm text-stone-700">
          Hotovo, e-mail k výročí už vám posílat nebudeme.
        </p>
      )}

      {data.phase === "OPEN" && (
        <section className="mx-auto max-w-xl px-5 pb-12" aria-labelledby="napsat">
          <h2 id="napsat" className="mb-4 text-center text-2xl text-stone-800" style={serif}>Napsat novomanželům</h2>
          <AnniversaryForm slug={slug} photosEnabled={data.photosEnabled} maxPhotos={data.maxPhotos} maxBytes={data.maxBytes} />
        </section>
      )}

      {data.phase !== "NOT_YET" && (
        <section className="mx-auto max-w-2xl px-5 pb-12" aria-labelledby="prispevky">
          <h2 id="prispevky" className="mb-4 text-center text-2xl text-stone-800" style={serif}>Příspěvky od hostů</h2>
          {data.posts.length === 0 ? (
            <p className="text-center text-sm italic text-stone-500">Zatím tu nejsou žádné veřejné příspěvky.</p>
          ) : (
            <ul className="flex flex-col gap-4">
              {data.posts.map((p) => (
                <li key={p.id} className="rounded-2xl bg-white/80 p-5 shadow-sm">
                  <p className="text-sm font-semibold text-stone-800">{p.author}
                    <span className="ml-2 text-[11px] font-normal text-stone-400">{formatDate(p.createdAt)}</span>
                  </p>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-stone-700">{p.text}</p>
                  {p.photos.length > 0 && (
                    <div className={`mt-3 grid gap-2 ${p.photos.length === 1 ? "grid-cols-1" : p.photos.length === 2 ? "grid-cols-2" : "grid-cols-3"}`}>
                      {p.photos.map((src, i) => (
                        <a key={i} href={src} target="_blank" rel="noopener noreferrer"
                          className="block aspect-square overflow-hidden rounded-lg bg-black/5"
                          aria-label={`Fotka od ${p.author} ${i + 1} z ${p.photos.length} (otevře se v novém okně)`}>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={src} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
                        </a>
                      ))}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {data.phase === "NOT_YET" && (
        <section className="mx-auto max-w-xl px-5 pb-20" aria-labelledby="pripomenuti">
          <h2 id="pripomenuti" className="mb-2 text-center text-2xl text-stone-800" style={serif}>
            Připomenout výročí e-mailem
          </h2>
          <AnniversarySubscribe slug={slug} consentText={data.consentText} />
        </section>
      )}
    </main>
  );
}
