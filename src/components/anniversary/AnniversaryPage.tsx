import { czDate, czYears, type AnniversaryView } from "@/lib/anniversary";
import { AnniversaryForm } from "./AnniversaryForm";
import { AnniversarySubscribe } from "./AnniversarySubscribe";
import { SecretMessageForm } from "./SecretMessageForm";

function formatDate(iso: string) {
  try {
    return new Intl.DateTimeFormat("cs-CZ", { day: "numeric", month: "long", year: "numeric" }).format(new Date(iso));
  } catch { return iso; }
}

const serif = { fontFamily: "var(--font-serif)" } as const;

/** Stránka výročí /{slug}/vyroci: novinky od páru, formulář, schválené veřejné příspěvky, skrytý vzkaz, přihlášení k připomenutí. */
export function AnniversaryPage({ slug, data, notice }: { slug: string; data: AnniversaryView; notice?: "potvrzeno" | "odhlaseno" }) {
  const couple = `${data.partner1Name} & ${data.partner2Name}`;
  const updates = data.coupleUpdates ?? [];
  return (
    <main className="min-h-screen bg-[#FAF8F4] text-stone-800">
      <header className="mx-auto max-w-2xl px-5 pb-8 pt-12 text-center">
        <a href={`/${slug}`} className="text-xs uppercase tracking-[0.22em] text-stone-500 hover:text-stone-800">
          ← Zpět na svatební album
        </a>
        <p className="mt-6 text-xs uppercase tracking-[0.25em] text-stone-500">Výročí svatby · {czYears(data.year)}</p>
        <h1 className="mt-2 text-4xl font-light text-stone-900 sm:text-5xl" style={serif}>{couple}</h1>
        <p className="mt-2 text-sm text-stone-500">Svatba {czDate(data.weddingDate)}</p>

        {notice === "potvrzeno" && (
          <p className="mt-5 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
            Připomenutí výročí je potvrzené. Ozveme se vám v den výročí.
          </p>
        )}
        {notice === "odhlaseno" && (
          <p className="mt-5 rounded-xl bg-stone-100 px-4 py-3 text-sm text-stone-700">
            Odhlášení proběhlo. K této svatbě už vám žádný e-mail k výročí nepošleme.
          </p>
        )}

        {data.phase === "NOT_YET" && (
          <p className="mt-6 rounded-2xl bg-white/80 p-5 text-sm leading-relaxed text-stone-600 shadow-sm">
            Stránka pro vzkazy k výročí se otevře <strong>{czDate(data.opensOn)}</strong>.
            {data.secretMessagesEnabled && (data.sealedSecretCount ?? 0) > 0 && (
              <span className="mt-2 block text-xs text-stone-500">
                {data.sealedSecretCount === 1 ? "Zatím je zapečetěn 1 skrytý vzkaz pro novomanžele." : (data.sealedSecretCount ?? 0) <= 4 ? `Zatím jsou zapečetěny ${data.sealedSecretCount} skryté vzkazy pro novomanžele.` : `Zatím je zapečetěno ${data.sealedSecretCount} skrytých vzkazů pro novomanžele.`}
              </span>
            )}
          </p>
        )}
        {data.phase === "OPEN" && (
          <p className="mt-6 text-sm leading-relaxed text-stone-600">
            Napište novomanželům, co jim přejete do dalšího roku, nebo přidejte fotku s komentářem.
            Příspěvky přijímáme do <strong>{czDate(data.closesOn)}</strong>.
          </p>
        )}
        {data.phase === "CLOSED" && (
          <p className="mt-6 rounded-2xl bg-white/80 p-5 text-sm text-stone-600 shadow-sm">
            Okno pro přidávání příspěvků k tomuto výročí skončilo {czDate(data.closesOn)}. Vzkazy zůstávají k prohlédnutí níže.
          </p>
        )}
      </header>

      {data.phase !== "NOT_YET" && data.coupleUpdatesEnabled && updates.length > 0 && (
        <section className="mx-auto max-w-xl px-5 pb-12" aria-labelledby="novinky-od-paru">
          <h2 id="novinky-od-paru" className="mb-4 text-center text-2xl text-stone-800" style={serif}>
            Novinky od novomanželů
          </h2>
          <ul className="flex flex-col gap-4">
            {updates.map((u) => (
              <li key={u.id} className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
                <h3 className="text-lg font-medium text-stone-900" style={serif}>{u.title}</h3>
                {u.description && (
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-stone-700">{u.description}</p>
                )}
                {u.photos.length > 0 && (
                  <div className={`mt-4 grid gap-2 ${u.photos.length === 1 ? "grid-cols-1" : u.photos.length === 2 ? "grid-cols-2" : "grid-cols-3"}`}>
                    {u.photos.map((src, i) => (
                      <a key={i} href={src} target="_blank" rel="noopener noreferrer"
                        className="block aspect-square overflow-hidden rounded-lg bg-black/5">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={src} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
                      </a>
                    ))}
                  </div>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {data.phase === "OPEN" && (
        <section className="mx-auto max-w-xl px-5 pb-12" aria-label="Přidat příspěvek">
          <AnniversaryForm slug={slug} photosEnabled={data.photosEnabled} maxPhotos={data.maxPhotos} maxBytes={data.maxBytes} />
        </section>
      )}

      {data.phase !== "NOT_YET" && (
        <section className="mx-auto max-w-xl px-5 pb-14" aria-labelledby="vzkazy">
          <h2 id="vzkazy" className="mb-4 text-center text-2xl text-stone-800" style={serif}>
            Veřejné vzkazy hostů
          </h2>
          {data.posts.length === 0 ? (
            <p className="rounded-2xl bg-white/70 p-6 text-center text-sm text-stone-500">
              Zatím tu není žádný veřejný příspěvek. Soukromé vzkazy vidí jen novomanželé.
            </p>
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

      {data.phase === "NOT_YET" && data.secretMessagesAccepting && (
        <section className="mx-auto max-w-xl px-5 pb-10" aria-label="Skrytý vzkaz k 1. výročí">
          <SecretMessageForm
            slug={slug}
            opensOn={data.opensOn}
            photosEnabled={data.photosEnabled}
            maxPhotos={data.maxPhotos}
            maxBytes={data.maxBytes}
          />
        </section>
      )}

      {(data.phase === "NOT_YET" || (data.phase === "CLOSED" && data.canSubscribe)) && data.canSubscribe !== false && (
        <section className="mx-auto max-w-xl px-5 pb-20" aria-labelledby="pripomenuti">
          <h2 id="pripomenuti" className="mb-2 text-center text-2xl text-stone-800" style={serif}>
            {data.phase === "CLOSED" ? "Připomenout další výročí e-mailem" : "Připomenout výročí e-mailem"}
          </h2>
          <AnniversarySubscribe slug={slug} consentText={data.consentText} />
        </section>
      )}
    </main>
  );
}
