import {
  deleteAnniversaryPost,
  deleteMilestone,
  deleteSecretMessage,
  setAnniversaryStatus,
} from "@/app/[slug]/sprava/actions";
import { DeletePostButton } from "./DeletePostButton";
import { CoupleUpdateEditor } from "./CoupleUpdateEditor";

export type AnniversaryAdminPost = {
  id: string; author: string; text: string; createdAt: string; photos: string[];
  visibility: "PRIVATE" | "PUBLIC"; status: "PENDING" | "APPROVED" | "HIDDEN"; year: number;
};

export type AnniversaryAdminSecret = {
  id: string; author: string; text: string; photos: string[]; unlockYear: number; createdAt: string;
};

export type AnniversaryAdminMilestone = {
  id: string; year: number; type: string; title: string; description: string; photos: string[]; createdAt: string;
};

export type AnniversaryAdmin = {
  posts: AnniversaryAdminPost[];
  pendingPublic: number;
  confirmedSubscribers: number;
  secretMessagesEnabled?: boolean;
  sealedSecretCount?: number;
  unlockedSecretMessages?: AnniversaryAdminSecret[];
  coupleUpdatesEnabled?: boolean;
  milestones?: AnniversaryAdminMilestone[];
  guestSummaryEnabled?: boolean;
  configuredYears?: number[];
  photosEnabled?: boolean;
  maxPhotos?: number;
  maxBytes?: number;
};

function formatDate(iso: string) {
  try {
    return new Intl.DateTimeFormat("cs-CZ", { day: "numeric", month: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
  } catch { return iso; }
}

const btn = "shrink-0 rounded-full border border-stone-300 px-3 py-1.5 text-xs text-stone-700 hover:bg-stone-100";

/** Záložka „Výročí“ ve správě: skryté vzkazy, novinky od páru pro hosty, moderace příspěvků hostů. */
export function AnniversaryTab({ slug, data, unavailable }: { slug: string; data: AnniversaryAdmin | null; unavailable: boolean }) {
  if (unavailable || !data) {
    return (
      <section className="rounded-2xl bg-white p-6 shadow-sm" aria-labelledby="vyroci">
        <h2 id="vyroci" className="mb-1 text-lg font-medium text-stone-800">Výročí svatby</h2>
        <p className="text-sm text-stone-500">Funkce výročí není pro toto album zapnutá.</p>
      </section>
    );
  }

  const sealedCount = data.sealedSecretCount ?? 0;
  const unlockedSecrets = data.unlockedSecretMessages ?? [];
  const milestones = data.milestones ?? [];
  const years = data.configuredYears && data.configuredYears.length > 0 ? data.configuredYears : [1];

  return (
    <div className="flex flex-col gap-6">
      {/* 1. Skryté vzkazy ze svatby */}
      {data.secretMessagesEnabled && (
        <section className="rounded-2xl bg-white p-6 shadow-sm" aria-labelledby="skryte-vzkazy">
          <h2 id="skryte-vzkazy" className="mb-1 text-lg font-medium text-stone-800">Skryté vzkazy ze svatby</h2>
          <p className="mb-4 text-xs text-stone-500">
            Tajné vzkazy od hostů zůstanou zapečetěné až do dne 1. výročí — do té doby vidíte jen jejich počet.
          </p>

          {sealedCount > 0 && (
            <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-sm text-amber-950">
              <p className="font-medium">Zapečetěno: {sealedCount} {sealedCount === 1 ? "skrytý vzkaz" : sealedCount <= 4 ? "skryté vzkazy" : "skrytých vzkazů"}</p>
              <p className="mt-1 text-xs text-amber-900">
                Odemknou se automaticky v den 1. výročí svatby a přijdou vám i e-mailem.
              </p>
            </div>
          )}

          {unlockedSecrets.length > 0 ? (
            <ul className="divide-y divide-stone-100">
              {unlockedSecrets.map((s) => (
                <li key={s.id} className="py-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-stone-800">
                        {s.author}
                        <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] text-amber-900">
                          Odemčeno k {s.unlockYear}. výročí
                        </span>
                      </p>
                      <p className="mt-1 whitespace-pre-line text-sm text-stone-700">{s.text}</p>
                      <p className="mt-1 text-[11px] text-stone-400">Napsáno {formatDate(s.createdAt)}</p>
                    </div>
                    <form action={deleteSecretMessage.bind(null, slug, s.id)}>
                      <DeletePostButton className={btn} />
                    </form>
                  </div>
                  {s.photos.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {s.photos.map((src, i) => (
                        <a key={i} href={src} target="_blank" rel="noopener noreferrer"
                          className="h-20 w-20 overflow-hidden rounded-lg border border-stone-200 bg-stone-100">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" />
                        </a>
                      ))}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          ) : sealedCount === 0 ? (
            <p className="text-sm text-stone-500">Zatím žádný skrytý vzkaz.</p>
          ) : null}
        </section>
      )}

      {/* 2. Novinky od páru pro hosty (kronika) */}
      {data.coupleUpdatesEnabled && (
        <section className="rounded-2xl bg-white p-6 shadow-sm" aria-labelledby="novinky-paru">
          <h2 id="novinky-paru" className="mb-1 text-lg font-medium text-stone-800">Novinky pro hosty (kronika)</h2>
          <p className="text-xs text-stone-500">
            Napište hostům, co je u vás nového. V den výročí se novinka zobrazí na{" "}
            <a className="underline" href={`/${slug}/vyroci`}>/{slug}/vyroci</a> a přihlášení hosté ji dostanou v e-mailu.
          </p>

          {milestones.length > 0 && (
            <ul className="mt-4 divide-y divide-stone-100">
              {milestones.map((m) => (
                <li key={m.id} className="py-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-stone-800">
                        {m.title}
                        <span className="ml-2 rounded-full bg-stone-100 px-2 py-0.5 text-[11px] text-stone-600">
                          {m.year}. výročí
                        </span>
                      </p>
                      {m.description && (
                        <p className="mt-1 whitespace-pre-line text-sm text-stone-600">{m.description}</p>
                      )}
                    </div>
                    <form action={deleteMilestone.bind(null, slug, m.id)}>
                      <DeletePostButton className={btn} />
                    </form>
                  </div>
                  {m.photos.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {m.photos.map((src, i) => (
                        <a key={i} href={src} target="_blank" rel="noopener noreferrer"
                          className="h-16 w-16 overflow-hidden rounded-lg border border-stone-200 bg-stone-100">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" />
                        </a>
                      ))}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}

          <CoupleUpdateEditor
            slug={slug}
            years={years}
            photosEnabled={!!data.photosEnabled}
            maxPhotos={data.maxPhotos ?? 3}
            maxBytes={data.maxBytes ?? 3_145_728}
          />
        </section>
      )}

      {/* 3. Příspěvky hostů k výročí */}
      <section className="rounded-2xl bg-white p-6 shadow-sm" aria-labelledby="vyroci">
        <h2 id="vyroci" className="mb-1 text-lg font-medium text-stone-800">Příspěvky k výročí</h2>
        <p className="mb-4 text-xs text-stone-500">
          Soukromé příspěvky vidíte jen vy. Veřejné se ostatním hostům na stránce{" "}
          <a className="underline" href={`/${slug}/vyroci`}>/{slug}/vyroci</a> zobrazí až po vašem schválení.
          {data.guestSummaryEnabled && " Po skončení okna pošleme přihlášeným hostům souhrn schválených veřejných příspěvků."}
        </p>

        <div className="mb-5 flex flex-wrap gap-3 text-xs text-stone-600">
          <span className="rounded-full bg-stone-100 px-3 py-1">Celkem příspěvků: {data.posts.length}</span>
          <span className="rounded-full bg-stone-100 px-3 py-1">Čeká na schválení: {data.pendingPublic}</span>
          <span className="rounded-full bg-stone-100 px-3 py-1">Hostů přihlášených k připomenutí: {data.confirmedSubscribers}</span>
        </div>

        {data.posts.length === 0 ? (
          <p className="text-sm text-stone-500">Zatím nepřišel žádný příspěvek k výročí.</p>
        ) : (
          <ul className="divide-y divide-stone-100">
            {data.posts.map((p) => (
              <li key={p.id} className="py-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-stone-800">
                      {p.author}
                      <span className="ml-2 rounded-full bg-stone-100 px-2 py-0.5 text-[11px] font-normal text-stone-600">
                        {p.year}. výročí
                      </span>
                      <span className={`ml-1.5 rounded-full px-2 py-0.5 text-[11px] font-normal ${
                        p.visibility === "PRIVATE"
                          ? "bg-amber-50 text-amber-800"
                          : p.status === "APPROVED"
                            ? "bg-emerald-50 text-emerald-800"
                            : p.status === "PENDING"
                              ? "bg-blue-50 text-blue-800"
                              : "bg-stone-100 text-stone-500"
                      }`}>
                        {p.visibility === "PRIVATE"
                          ? "Jen pro vás"
                          : p.status === "APPROVED"
                            ? "Veřejné · schváleno"
                            : p.status === "PENDING"
                              ? "Veřejné · čeká na schválení"
                              : "Skryto"}
                      </span>
                    </p>
                    <p className="mt-1 whitespace-pre-line text-sm text-stone-700">{p.text}</p>
                    <p className="mt-1 text-[11px] text-stone-400">{formatDate(p.createdAt)}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {p.visibility === "PUBLIC" && p.status !== "APPROVED" && (
                      <form action={setAnniversaryStatus.bind(null, slug, p.id, "APPROVED")}><button className={btn}>Schválit</button></form>
                    )}
                    {p.visibility === "PUBLIC" && p.status !== "HIDDEN" && (
                      <form action={setAnniversaryStatus.bind(null, slug, p.id, "HIDDEN")}><button className={btn}>Skrýt</button></form>
                    )}
                    <form action={deleteAnniversaryPost.bind(null, slug, p.id)}><DeletePostButton className={btn} /></form>
                  </div>
                </div>

                {p.photos.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {p.photos.map((src, i) => (
                      <a key={i} href={src} target="_blank" rel="noopener noreferrer"
                        className="h-20 w-20 overflow-hidden rounded-lg border border-stone-200 bg-stone-100">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" />
                      </a>
                    ))}
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
