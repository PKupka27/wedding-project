import type { Metadata } from "next";
import {
  adminFetch, arrangeAlbum, arrangeChapters, arrangeDeletePhoto, arrangeOrder, arrangePhoto,
  login, logout, photoUploadUrl, registerPhoto, saveGiftThanks, saveSettings, setMessageApproved,
  saveSite, createInvitation, bulkInvitations, updateInvitation, deleteInvitation, regenerateInvitationLink,
  markInvitationSent, clearInvitationResponse, coverUploadUrl, setCover, deleteCover, requestZipTicket, setAlbumStatus,
} from "./actions";
import { SiteEditor } from "@/components/sprava/SiteEditor";
import { InvitationsManager } from "@/components/sprava/InvitationsManager";
import type { AdminInvitation, InvitationSummary, SiteView } from "@/lib/invitations";
import { ArrangeBoard, type BoardChapter } from "@/components/sprava/ArrangeBoard";
import { PhotoUploader } from "@/components/sprava/PhotoUploader";
import { GiftThanksForm, PinLogin, SettingsForm } from "@/components/sprava/SpravaForms";
import { AnniversaryTab, type AnniversaryAdmin } from "@/components/sprava/AnniversaryTab";
import { ZipDownloadButton } from "@/components/sprava/ZipDownloadButton";
import { ANNIVERSARY_ENABLED } from "@/lib/anniversary";
import { GuestWebGuide, GuestWebHint } from "@/components/sprava/GuestWebGuide";
import { AlbumPublishBanner } from "@/components/sprava/AlbumPublishBanner";

export const metadata: Metadata = { title: "Správa alba", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

type Overview = {
  slug: string; partner1Name: string; partner2Name: string; weddingDate?: string;
  passwordProtected: boolean; audioBackgroundUrl?: string; closingQuote?: string;
  giftThanks?: string | null; giftThanksDefault?: string | null;
  /** PRE_EVENT | PUBLISHED | LOCKED (starší BE pole nevrací) */
  status?: "PRE_EVENT" | "PUBLISHED" | "LOCKED"; photoCount?: number;
};
type Msg = { id: string; author: string; text: string; createdAt: string; photos: string[]; approved: boolean };

const BASE_TABS = [
  { id: "pozvanky", label: "Pozvánky" },
  { id: "web", label: "Web pro hosty" },
  { id: "fotky", label: "Fotky a kapitoly" },
  { id: "upravit", label: "Upravit album" },
  { id: "nastaveni", label: "Nastavení" },
  { id: "vzkazy", label: "Vzkazy" },
  { id: "dary", label: "Poděkování za dary" },
] as const;
// Záložka Výročí jen při zapnutém feature flagu (NEXT_PUBLIC_ANNIVERSARY_ENABLED), jinak se UI nemění.
const TABS = ANNIVERSARY_ENABLED ? ([...BASE_TABS, { id: "vyroci", label: "Výročí" }] as const) : BASE_TABS;
type Tab = (typeof BASE_TABS)[number]["id"] | "vyroci";
const PRE_WEDDING_TABS = new Set(["pozvanky", "web"]);

export default async function SpravaPage({ params, searchParams }: {
  params: Promise<{ slug: string }>; searchParams: Promise<{ tab?: string }>;
}) {
  const { slug } = await params;
  const tabParam = (await searchParams).tab;
  const tabFromUrl = (TABS as readonly { id: string }[]).some((t) => t.id === tabParam) ? (tabParam as Tab) : null;

  let res: Response | null = null;
  try { res = await adminFetch(slug, ""); } catch { res = null; }

  if (!res || res.status === 404) {
    return <Shell><p className="text-center text-stone-500">Album nenalezeno.</p></Shell>;
  }
  if (res.status === 401) {
    return <Shell><PinLogin action={login.bind(null, slug)} /></Shell>;
  }
  const ov: Overview = await res.json();
  // Výchozí záložka: před svatbou Pozvánky, potom Fotky.
  const beforeWedding = !ov.weddingDate || ov.weddingDate >= new Date().toISOString().slice(0, 10);
  const tab: Tab = tabFromUrl ?? (beforeWedding ? "pozvanky" : "fotky");
  const site: SiteView | null = PRE_WEDDING_TABS.has(tab as string)
    ? await adminFetch(slug, "/site").then((r) => (r.ok ? r.json() : null)).catch(() => null)
    : null;
  const invitations: AdminInvitation[] = tab === "pozvanky"
    ? await adminFetch(slug, "/invitations").then((r) => (r.ok ? r.json() : [])).catch(() => [])
    : [];
  const summary: InvitationSummary | null = tab === "pozvanky"
    ? await adminFetch(slug, "/invitations/summary").then((r) => (r.ok ? r.json() : null)).catch(() => null)
    : null;
  const photos: { chapters: BoardChapter[]; heroPhotoId?: string | null; photoLimit?: number | null; photoCount?: number | null } = tab === "fotky"
    ? await adminFetch(slug, "/photos").then((r) => (r.ok ? r.json() : { chapters: [] })).catch(() => ({ chapters: [] }))
    : { chapters: [] };
  const album: { templateId?: string } = tab === "fotky"
    ? await adminFetch(slug, "/album").then((r) => (r.ok ? r.json() : {})).catch(() => ({}))
    : {};
  const msgs: Msg[] = tab === "vzkazy"
    ? await adminFetch(slug, "/messages").then((r) => (r.ok ? r.json() : [])).catch(() => [])
    : [];
  let anniversary: AnniversaryAdmin | null = null;
  let anniversaryUnavailable = false;
  if (tab === "vyroci") {
    const r = await adminFetch(slug, "/anniversary").catch(() => null);
    if (r?.ok) anniversary = await r.json();
    else anniversaryUnavailable = true;
  }
  // Pro banner zveřejnění: je web pro hosty zveřejněný? (na záložkách bez načteného webu se doptáme jen u PRE_EVENT)
  const siteVisibleAnyTab = !site && ov.status === "PRE_EVENT"
    ? await adminFetch(slug, "/site").then((r) => (r.ok ? r.json() : null)).then((x: SiteView | null) => !!x?.published).catch(() => false)
    : false;
  // remount boardu jen když se změní sada fotek / kapitol na serveru (upload, smazání)
  const boardKey = photos.chapters.map((c) => c.id + ":" + c.photos.map((p) => p.id).join(",")).join("|");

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

      <nav aria-label="Sekce správy" className="mb-8 flex gap-1 overflow-x-auto rounded-full bg-white p-1 text-sm shadow-sm">
        {TABS.map((t) => (
          <a key={t.id} href={`?tab=${t.id}`} aria-current={tab === t.id ? "page" : undefined}
            className={`flex-1 whitespace-nowrap rounded-full px-4 py-2 text-center ${tab === t.id ? "bg-stone-800 text-white" : "text-stone-600 hover:bg-stone-100"}`}>
            {t.label}
          </a>
        ))}
      </nav>

      {ov.status && (
        <AlbumPublishBanner slug={slug} status={ov.status} photoCount={ov.photoCount ?? 0}
          siteVisible={!!site?.published || siteVisibleAnyTab} setStatus={setAlbumStatus.bind(null, slug)} />
      )}

      {beforeWedding && PRE_WEDDING_TABS.has(tab as string) && site && (
        <GuestWebGuide slug={slug} state={{
          hasProgram: (site.program?.length ?? 0) > 0,
          published: site.published,
          invitations: tab === "pozvanky" ? invitations.length : null,
          sent: tab === "pozvanky" ? invitations.filter((i) => i.invitedAt).length : null,
        }} />
      )}
      {beforeWedding && !PRE_WEDDING_TABS.has(tab as string) && <GuestWebHint />}

      {tab === "pozvanky" && (
        <section className="mb-12 rounded-2xl bg-white p-6 shadow-sm" aria-labelledby="pozvanky">
          <h2 id="pozvanky" className="mb-1 text-lg font-medium text-stone-800">Pozvánky a odpovědi</h2>
          <p className="mb-5 text-sm text-stone-500">
            Každý host nebo rodina dostane vlastní odkaz s oslovením, které napíšete. Odkaz pošlete třeba přes WhatsApp nebo SMS,
            host na něm potvrdí účast a vy tady hned vidíte, kdo přijde.
            {" "}Kvůli ochraně údajů hostů pozvánky a odpovědi smažeme 30 dní po svatbě, seznam si případně stáhněte do CSV.
            {site && !site.published && <> Vzhled a text pozvánky nastavíte v záložce <a href="?tab=web" className="underline">Web pro hosty</a>.</>}
          </p>
          <InvitationsManager slug={slug} items={invitations} summary={summary} couple={`${ov.partner1Name} a ${ov.partner2Name}`}
            meals={site?.mealOptions ?? []}
            actions={{
              create: createInvitation.bind(null, slug), bulk: bulkInvitations.bind(null, slug), update: updateInvitation.bind(null, slug),
              remove: deleteInvitation.bind(null, slug), regenerate: regenerateInvitationLink.bind(null, slug),
              markSent: markInvitationSent.bind(null, slug), clearResponse: clearInvitationResponse.bind(null, slug),
            }} />
        </section>
      )}

      {tab === "web" && (
        <section className="mb-12 rounded-2xl bg-white p-6 shadow-sm" aria-labelledby="web">
          <h2 id="web" className="mb-1 text-lg font-medium text-stone-800">Web pro hosty</h2>
          <p className="mb-5 text-sm text-stone-500">
            Program, místa, ubytování a další praktické věci. Hosté web otevřou z pozvánky nebo na adrese alba. Po svatbě se tu místo něj ukáže album.
          </p>
          {site ? <SiteEditor slug={slug} site={site} save={saveSite.bind(null, slug)}
              cover={{ uploadUrl: coverUploadUrl.bind(null, slug), set: setCover.bind(null, slug), remove: deleteCover.bind(null, slug) }} />
            : <p className="text-sm text-red-700">Web se nepodařilo načíst. Zkuste stránku obnovit.</p>}
        </section>
      )}

      {tab === "nastaveni" && (
      <section className="mb-12 rounded-2xl bg-white p-6 shadow-sm" aria-labelledby="nastaveni">
        <h2 id="nastaveni" className="mb-4 text-lg font-medium text-stone-800">Nastavení</h2>
        <SettingsForm
          action={saveSettings.bind(null, slug)}
          passwordProtected={ov.passwordProtected}
          audioBackgroundUrl={ov.audioBackgroundUrl ?? ""}
          closingQuote={ov.closingQuote ?? ""}
        />
        <div className="mt-8">
          <ZipDownloadButton slug={slug} requestTicket={requestZipTicket.bind(null, slug)} />
        </div>
      </section>
      )}

      {tab === "dary" && (
      <section className="mb-12 rounded-2xl bg-white p-6 shadow-sm" aria-labelledby="dary">
        <h2 id="dary" className="mb-1 text-lg font-medium text-stone-800">Poděkování za dary</h2>
        <p className="mb-5 text-sm text-stone-500">Krátké poděkování hostům, které se v albu zobrazí u fotky darů.</p>
        <GiftThanksForm action={saveGiftThanks.bind(null, slug)} text={ov.giftThanks ?? ""} defaultText={ov.giftThanksDefault ?? ""} />
      </section>
      )}

      {tab === "fotky" && (
        <section className="mb-12 rounded-2xl bg-white p-6 shadow-sm" aria-labelledby="fotky">
          <h2 id="fotky" className="mb-1 text-lg font-medium text-stone-800">Fotky alba</h2>
          <p className="mb-5 text-sm text-stone-500">Fotky se ukládají soukromě a zobrazí se jen v albu. Před nahráním je zmenšíme na 2560 px, fotky z iPhonu (HEIC) převedeme na JPEG.
            {" "}Jak album vypadá v šabloně, výřezy a prohození fotek upravíte v <a href={`/${slug}/edit`} className="underline">Upravit album</a>.</p>
          <div className="mb-6">
            <ZipDownloadButton slug={slug} requestTicket={requestZipTicket.bind(null, slug)} />
          </div>
          <PhotoUploader uploadUrl={photoUploadUrl.bind(null, slug)} register={registerPhoto.bind(null, slug)}
            chapters={photos.chapters.map((c) => ({ id: c.id, title: c.title }))}
            photoLimit={photos.photoLimit} photoCount={photos.photoCount} />
          <div className="mt-10">
            <ArrangeBoard key={boardKey} slug={slug}
              initialChapters={photos.chapters} initialHeroPhotoId={photos.heroPhotoId} initialTemplateId={album.templateId}
              saveChapters={arrangeChapters.bind(null, slug)} saveOrder={arrangeOrder.bind(null, slug)}
              savePhoto={arrangePhoto.bind(null, slug)} saveAlbum={arrangeAlbum.bind(null, slug)}
              deletePhoto={arrangeDeletePhoto.bind(null, slug)} />
          </div>
        </section>
      )}

      {tab === "upravit" && (
        <section className="mb-12 rounded-2xl bg-white p-6 shadow-sm" aria-labelledby="upravit">
          <h2 id="upravit" className="mb-1 text-lg font-medium text-stone-800">Upravit album</h2>
          <p className="mb-4 text-sm text-stone-500">
            Otevře se album přesně tak, jak ho uvidí hosté, ve vybrané šabloně. Přímo v něm:
          </p>
          <ul className="mb-6 list-disc space-y-1 pl-5 text-sm text-stone-600">
            <li>klikněte na fotku a posuňte výřez, když šablona usekla hlavy,</li>
            <li>přetáhněte fotku na jinou a prohodí se (i mezi kapitolami), na mobilu „Prohodit s…“,</li>
            <li>klikněte na titulní fotku a vyberte jinou,</li>
            <li>vyzkoušejte jinou šablonu.</li>
          </ul>
          <a href={`/${slug}/edit`} className="inline-block rounded-full bg-stone-800 px-5 py-2.5 text-sm text-white hover:bg-stone-700">
            Otevřít úpravu alba
          </a>
          <p className="mt-4 text-xs text-stone-400">
            Nahrávání, mazání fotek a třídění do kapitol najdete v záložce <a href="?tab=fotky" className="underline">Fotky a kapitoly</a>. Všechny změny se ukládají hned.
          </p>
        </section>
      )}

      {tab === "vyroci" && (
        <AnniversaryTab slug={slug} data={anniversary} unavailable={anniversaryUnavailable} />
      )}

      {tab === "vzkazy" && (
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
      )}
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return <main className="min-h-screen bg-[#f6f2ea] px-5 py-12"><div className="mx-auto max-w-2xl">{children}</div></main>;
}
