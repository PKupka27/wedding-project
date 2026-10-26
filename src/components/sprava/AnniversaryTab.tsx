import { deleteAnniversaryPost, setAnniversaryStatus } from "@/app/[slug]/sprava/actions";
import { DeletePostButton } from "./DeletePostButton";

export type AnniversaryAdminPost = {
  id: string; author: string; text: string; createdAt: string; photos: string[];
  visibility: "PRIVATE" | "PUBLIC"; status: "PENDING" | "APPROVED" | "HIDDEN"; year: number;
};
export type AnniversaryAdmin = { posts: AnniversaryAdminPost[]; pendingPublic: number; confirmedSubscribers: number };

function formatDate(iso: string) {
  try {
    return new Intl.DateTimeFormat("cs-CZ", { day: "numeric", month: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
  } catch { return iso; }
}

const btn = "shrink-0 rounded-full border border-stone-300 px-3 py-1.5 text-xs text-stone-700 hover:bg-stone-100";

/** Záložka „Výročí“ ve správě: příspěvky hostů, schvalování veřejných, smazání. */
export function AnniversaryTab({ slug, data, unavailable }: { slug: string; data: AnniversaryAdmin | null; unavailable: boolean }) {
  if (unavailable || !data) {
    return (
      <section className="rounded-2xl bg-white p-6 shadow-sm" aria-labelledby="vyroci">
        <h2 id="vyroci" className="mb-1 text-lg font-medium text-stone-800">Výročí svatby</h2>
        <p className="text-sm text-stone-500">Výročí zatím není pro toto album zapnuté.</p>
      </section>
    );
  }
  return (
    <section className="rounded-2xl bg-white p-6 shadow-sm" aria-labelledby="vyroci">
      <h2 id="vyroci" className="mb-1 text-lg font-medium text-stone-800">Příspěvky k výročí</h2>
      <p className="mb-2 text-sm text-stone-500">
        Soukromé příspěvky vidíte jen vy. Veřejné se ostatním hostům na stránce <a className="underline" href={`/${slug}/vyroci`}>/{slug}/vyroci</a> zobrazí až po vašem schválení.
      </p>
      <p className="mb-5 text-sm text-stone-600">
        Čeká na schválení: <strong>{data.pendingPublic}</strong> · Hostů s e-mailovým připomenutím: <strong>{data.confirmedSubscribers}</strong>
      </p>
      {data.posts.length === 0 && <p className="text-sm italic text-stone-400">Zatím žádné příspěvky.</p>}
      <ul className="space-y-3">
        {data.posts.map((p) => {
          const isPublic = p.visibility === "PUBLIC";
          return (
            <li key={p.id} className={`rounded-xl border p-4 ${p.status === "HIDDEN" ? "border-dashed border-stone-300 bg-stone-50 opacity-70" : p.status === "PENDING" ? "border-amber-300 bg-amber-50/40" : "border-stone-200"}`}>
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-stone-800">
                    {p.author}
                    <span className="ml-2 rounded bg-stone-200 px-1.5 py-0.5 text-[10px] font-normal uppercase tracking-wide text-stone-600">
                      {isPublic ? "veřejné" : "jen pro vás"}
                    </span>
                    {isPublic && p.status === "PENDING" && (
                      <span className="ml-1 rounded bg-amber-200 px-1.5 py-0.5 text-[10px] font-normal uppercase tracking-wide text-amber-900">čeká na schválení</span>
                    )}
                    {p.status === "HIDDEN" && (
                      <span className="ml-1 rounded bg-stone-300 px-1.5 py-0.5 text-[10px] font-normal uppercase tracking-wide text-stone-700">skryto</span>
                    )}
                  </p>
                  <p className="text-[11px] text-stone-400">{formatDate(p.createdAt)}</p>
                  <p className="mt-1 whitespace-pre-line text-sm text-stone-600">{p.text}</p>
                  {p.photos.length > 0 && (
                    <div className="mt-2 flex gap-2">
                      {p.photos.map((src, i) => (
                        <a key={i} href={src} target="_blank" rel="noopener noreferrer">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={src} alt={`Fotka ${i + 1} od ${p.author}`} className="h-16 w-16 rounded-lg object-cover" loading="lazy" />
                        </a>
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex shrink-0 flex-col gap-2">
                  {isPublic && p.status !== "APPROVED" && (
                    <form action={setAnniversaryStatus.bind(null, slug, p.id, "APPROVED")}><button className={btn}>Schválit</button></form>
                  )}
                  {isPublic && p.status === "APPROVED" && (
                    <form action={setAnniversaryStatus.bind(null, slug, p.id, "HIDDEN")}><button className={btn}>Skrýt</button></form>
                  )}
                  <form action={deleteAnniversaryPost.bind(null, slug, p.id)}><DeletePostButton className={btn} /></form>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
