import type { Metadata } from "next";
import { adminFetch, arrangeAlbum, arrangeOrder, arrangePhoto } from "../sprava/actions";
import { loginForEdit } from "./actions";
import { PinLogin } from "@/components/sprava/SpravaForms";
import { AlbumLiveEditor } from "@/components/album-editor/AlbumLiveEditor";
import type { BoardChapter } from "@/components/sprava/ArrangeBoard";
import { cookies } from "next/headers";
import { formatWeddingDate, toWeddingContext, type WeddingApiResponse, type WeddingContext } from "@/types/wedding";
import { API_BASE, albumCookieName } from "@/lib/albumAccess";

export const metadata: Metadata = { title: "Upravit album", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

type Overview = { slug: string; partner1Name: string; partner2Name: string; weddingDate?: string; closingQuote?: string };

/**
 * Upravit album: živý editor nad skutečnou šablonou (fotky z S3 přes /admin/photos).
 * Chráněno stejným PINem / edit tokenem jako /sprava. Hosté tuto stránku nevidí – veřejné album je /[slug].
 */
export default async function EditPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  let res: Response | null = null;
  try { res = await adminFetch(slug, ""); } catch { res = null; }
  if (!res || res.status === 404) return <Center><p className="text-stone-500">Album nenalezeno.</p></Center>;
  if (res.status === 401) return <Center><PinLogin action={loginForEdit.bind(null, slug)} /></Center>;
  const ov: Overview = await res.json();

  const [photos, album] = await Promise.all([
    adminFetch(slug, "/photos").then((r) => (r.ok ? r.json() : { chapters: [] })).catch(() => ({ chapters: [] })) as Promise<{ chapters: BoardChapter[]; heroPhotoId?: string | null }>,
    adminFetch(slug, "/album").then((r) => (r.ok ? r.json() : {})).catch(() => ({})) as Promise<{ templateId?: string; heroPhotoId?: string | null }>,
  ]);

  // Stejné údaje jako veřejné album (id kvůli vzkazníku, fotograf, poděkování); záloha z přehledu správy.
  const albumToken = (await cookies()).get(albumCookieName(slug))?.value;
  const pub: WeddingApiResponse | null = await fetch(`${API_BASE}/weddings/${encodeURIComponent(slug)}`, {
    cache: "no-store", headers: albumToken ? { "X-Album-Token": albumToken } : undefined,
  }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  const wedding: WeddingContext = pub?.id ? toWeddingContext(pub) : {
    id: `edit-${slug}`, slug, coupleNames: `${ov.partner1Name} & ${ov.partner2Name}`,
    date: ov.weddingDate ? formatWeddingDate(ov.weddingDate) : "", closingQuote: ov.closingQuote,
  };

  return (
    <AlbumLiveEditor
      slug={slug}
      wedding={wedding}
      // s apiUrl je šablona v „živém“ režimu jako u hostů (popisky, skutečný vzkazník místo demo přepínače šablon)
      apiUrl={pub?.id ? process.env.NEXT_PUBLIC_API_URL : undefined}
      initialChapters={photos.chapters}
      initialHeroPhotoId={photos.heroPhotoId ?? album.heroPhotoId ?? null}
      initialTemplateId={album.templateId}
      saveOrder={arrangeOrder.bind(null, slug)}
      savePhoto={arrangePhoto.bind(null, slug)}
      saveAlbum={arrangeAlbum.bind(null, slug)}
    />
  );
}

function Center({ children }: { children: React.ReactNode }) {
  return <main className="min-h-screen bg-[#f6f2ea] px-5 py-12"><div className="mx-auto max-w-2xl">{children}</div></main>;
}
