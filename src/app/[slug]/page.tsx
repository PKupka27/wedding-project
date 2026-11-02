import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import type { Metadata } from "next";
import { TomasMisaSvetlo } from "@/components/themes/TomasMisaSvetlo";
import { TomasMisaZlato } from "@/components/themes/TomasMisaZlato";
import { TomasMisaLouka } from "@/components/themes/TomasMisaLouka";
import { resolveTheme } from "@/themes/registry";
import { LockScreen } from "@/components/lock/LockScreen";
import { chaptersT176, chaptersT100 } from "@/data/tomasMisaPhotos";
import { toWeddingContext, formatWeddingDate, type WeddingApiResponse } from "@/types/wedding";
import { API_BASE, albumCookieName } from "@/lib/albumAccess";
import { unlockAlbum } from "./actions";
import { fetchAlbumPhotos } from "@/lib/albumPhotos";
import { PreEventPage } from "@/components/status/PreEventPage";
import { AlbumClosedPage } from "@/components/status/AlbumClosedPage";
import { fetchSite } from "@/lib/invitations";
import { WeddingInfoSite } from "@/components/site/WeddingInfoSite";
import { GuestBook } from "@/components/GuestBook";

// ── statické foto-sety (jen alba s výslovně nastaveným photoSetKey, např. tomasmisa13062026) ──

const PHOTO_SETS = {
  "tm-svetlo-176": { chapters: chaptersT176, Component: TomasMisaSvetlo },
  "tm-zlato-100":  { chapters: chaptersT100, Component: TomasMisaZlato  },
  "tm-louka-50":   { chapters: chaptersT100, Component: TomasMisaLouka  },
} as const;

type PhotoSetKey = keyof typeof PHOTO_SETS;

// ── API fetch (server-side) ───────────────────────────────────────────────────

async function fetchWedding(slug: string): Promise<WeddingApiResponse | null> {
  const token = (await cookies()).get(albumCookieName(slug))?.value;
  try {
    const res = await fetch(`${API_BASE}/weddings/${encodeURIComponent(slug)}`, {
      cache: "no-store",
      headers: token ? { "X-Album-Token": token } : undefined,
    });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

// ── Metadata (SEO) ────────────────────────────────────────────────────────────

export async function generateMetadata(
  { params }: { params: Promise<{ slug: string }> }
): Promise<Metadata> {
  const { slug } = await params;
  const data = await fetchWedding(slug);
  if (!data) return { title: "Album nenalezeno", robots: "noindex" };
  return {
    title: `${data.partner1Name} & ${data.partner2Name} — Svatební album`,
    robots: "noindex",
  };
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default async function SlugPage(
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const data = await fetchWedding(slug);

  if (!data) notFound();

  if (data.locked) {
    return (
      <LockScreen
        coupleNames={`${data.partner1Name} & ${data.partner2Name}`}
        date={formatWeddingDate(data.weddingDate)}
        action={unlockAlbum.bind(null, slug)}
      />
    );
  }

  const coupleNames = `${data.partner1Name} & ${data.partner2Name}`;
  const date = formatWeddingDate(data.weddingDate);
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;

  if (data.status === "LOCKED") {
    return <AlbumClosedPage coupleNames={coupleNames} date={date} />;
  }
  if (data.status === "PRE_EVENT") {
    // Před svatbou: když pár publikoval web pro hosty, ukážeme ho (vzkazník zůstává dole),
    // jinak dosavadní „Album se připravuje“.
    const site = await fetchSite(slug, { albumToken: (await cookies()).get(albumCookieName(slug))?.value });
    if (site) {
      return (
        <WeddingInfoSite site={site}
          after={apiUrl ? <GuestBook weddingId={data.id} apiUrl={apiUrl} variant="light" /> : undefined} />
      );
    }
    return <PreEventPage coupleNames={coupleNames} date={date} weddingId={data.id} apiUrl={apiUrl} />;
  }

  // Fotky: 1) ze S3 (přes BE) → šablona podle templateId (THEMES registry),
  //        2) statický foto-set JEN když ho má album výslovně nastavený (photoSetKey) – beze změny,
  //        3) jinak „připravujeme“ – nikdy cizí fotky.
  const albumToken = (await cookies()).get(albumCookieName(slug))?.value;
  const album = await fetchAlbumPhotos(slug, albumToken);
  const staticSet = data.photoSetKey && data.photoSetKey in PHOTO_SETS
    ? PHOTO_SETS[data.photoSetKey as PhotoSetKey] : null;
  if (!album && !staticSet) {
    return <PreEventPage coupleNames={coupleNames} date={date} weddingId={data.id} apiUrl={apiUrl} />;
  }
  const wedding = toWeddingContext(data);

  if (album) {
    const { Component } = resolveTheme(data.templateId);
    return <Component chapters={album.chapters} wedding={wedding} apiUrl={apiUrl} heroSrc={album.heroSrc} heroPosition={album.heroPosition} />;
  }
  const { Component, chapters } = staticSet!;
  return <Component chapters={chapters} wedding={wedding} apiUrl={apiUrl} />;
}