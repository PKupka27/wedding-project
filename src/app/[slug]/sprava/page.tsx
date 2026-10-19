import type { Metadata } from "next";
import { adminFetch, deletePhoto, login, logout, photoUploadUrl, registerPhoto, saveSettings, setMessageApproved } from "./actions";
import { PhotoUploader } from "@/components/sprava/PhotoUploader";
import { PinLogin, SettingsForm } from "@/components/sprava/SpravaForms";

export const metadata: Metadata = { title: "Správa alba", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

type Overview = {
  slug: string; partner1Name: string; partner2Name: string; weddingDate?: string;
  passwordProtected: boolean; audioBackgroundUrl?: string; closingQuote?: string;
};
type Photo = { id: string; src: string; thumb?: string };
type Msg = { id: string; author: string; text: string; createdAt: string; photos: string[]; approved: boolean };

export default async function SpravaPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  let res: Response | null = null;
  try { res = await adminFetch(slug, ""); } catch { res = null; }

  if (!res || res.status === 404) {
    return <Shell><p className="text-center text-stone-500">Album nenalezeno.</p></Shell>;
  }
  if (res.status === 401) {
    return <Shell><PinLogin action={login.bind(null, slug)} /></Shell>;
  }
  const ov: Overview = await res.json();
  const photoChapters: { id: string; photos: Photo[] }[] = await adminFetch(slug, "/photos")
    .then((r) => (r.ok ? r.json() : { chapters: [] })).then((d) => d.chapters ?? []).catch(() => []);
  const msgs: Msg[] = await adminFetch(slug, "/messages").then((r) => (r.ok ? r.json() : [])).catch(() => []);

  return (
    <Shell>
      <header className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.3em] text-stone-500">Správa alba</p>
          <h1 className="mt-1 text-3xl text-stone-800" style={{ fontFamily: "'Cormorant Garamond', serif", fontStyle: "italic" }}>
            {ov.partner1Name} &amp; {ov.partner2Name}
          </h1>
        </div>
        <div className="flex gap-3 text-sm">
          <a href={`/${slug}`} className="rounded-full border border-stone-300 px-4 py-2 text-stone-700 hover:bg-white">Zobrazit album</a>
          <form action={logout.bind(null, slug)}>
            <button className="rounded-full px-4 py-2 text-stone-500 hover:text-stone-800">Odhlásit</button>
          </form>
        </div>
      </header>

      <section className="mb-12 rounded-2xl bg-white p-6 shadow-sm" aria-labelledby="nastaveni">
        <h2 id="nastaveni" className="mb-4 text-lg font-medium text-stone-800">Nastavení</h2>
        <SettingsForm
          action={saveSettings.bind(null, slug)}
          passwordProtected={ov.passwordProtected}
          audioBackgroundUrl={ov.audioBackgroundUrl ?? ""}
          closingQuote={ov.closingQuote ?? ""}
        />
      </section>

      <section className="mb-12 rounded-2xl bg-white p-6 shadow-sm" aria-labelledby="fotky">
        <h2 id="fotky" className="mb-1 text-lg font-medium text-stone-800">Fotky alba</h2>
        <p className="mb-5 text-sm text-stone-500">Fotky se ukládají soukromě a zobrazí se jen v albu. Před nahráním je zmenšíme na 2560 px.</p>
        <PhotoUploader uploadUrl={photoUploadUrl.bind(null, slug)} register={registerPhoto.bind(null, slug)} />
        {photoChapters.map((c) => (
          <div key={c.id} className="mt-6">
            <p className="mb-2 text-xs uppercase tracking-[0.2em] text-stone-500">{c.id} · {c.photos.length}</p>
            <ul className="grid grid-cols-4 gap-2 sm:grid-cols-6">
              {c.photos.map((p) => (
                <li key={p.id} className="group relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.thumb ?? p.src} alt="" className="aspect-square w-full rounded-lg object-cover" loading="lazy" />
                  <form action={deletePhoto.bind(null, slug, p.id)} className="absolute right-1 top-1">
                    <button aria-label="Smazat fotku" className="rounded-full bg-white/90 px-2 text-xs text-stone-700 shadow hover:bg-red-50 hover:text-red-700">✕</button>
                  </form>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section className="rounded-2xl bg-white p-6 shadow-sm" aria-labelledby="vzkazy">
        <h2 id="vzkazy" className="mb-1 text-lg font-medium text-stone-800">Vzkazy od hostů</h2>
        <p className="mb-5 text-sm text-stone-500">Skryté vzkazy hosté neuvidí. Kdykoli je můžete znovu zobrazit.</p>
        {msgs.length === 0 && <p className="text-sm italic text-stone-400">Zatím žádné vzkazy.</p>}
        <ul className="space-y-3">
          {msgs.map((m) => (
            <li key={m.id} className={`rounded-xl border p-4 ${m.approved ? "border-stone-200" : "border-dashed border-stone-300 bg-stone-50 opacity-70"}`}>
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-stone-800">
                    {m.author}
                    {!m.approved && <span className="ml-2 rounded bg-stone-200 px-1.5 py-0.5 text-[10px] font-normal uppercase tracking-wide text-stone-600">skryto</span>}
                  </p>
                  <p className="mt-1 whitespace-pre-line text-sm text-stone-600">{m.text}</p>
                  {m.photos?.length > 0 && (
                    <div className="mt-2 flex gap-2">
                      {m.photos.map((p, i) => (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img key={i} src={p} alt={`Fotka ${i + 1} od ${m.author}`} className="h-16 w-16 rounded-lg object-cover" loading="lazy" />
                      ))}
                    </div>
                  )}
                </div>
                <form action={setMessageApproved.bind(null, slug, m.id, !m.approved)}>
                  <button className="shrink-0 rounded-full border border-stone-300 px-3 py-1.5 text-xs text-stone-700 hover:bg-stone-100">
                    {m.approved ? "Skrýt" : "Zobrazit"}
                  </button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return <main className="min-h-screen bg-[#f6f2ea] px-5 py-12"><div className="mx-auto max-w-2xl">{children}</div></main>;
}
