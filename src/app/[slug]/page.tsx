import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import type { Metadata } from "next";
import { TomasMisaSvetlo } from "@/components/themes/TomasMisaSvetlo";
import { TomasMisaZlato } from "@/components/themes/TomasMisaZlato";
import { TomasMisaLouka } from "@/components/themes/TomasMisaLouka";
import { LockScreen } from "@/components/lock/LockScreen";
import { chaptersT176, chaptersT100, type TmChapter } from "@/data/tomasMisaPhotos";
import { toWeddingContext, formatWeddingDate, type WeddingApiResponse } from "@/types/wedding";
import { API_BASE, albumCookieName } from "@/lib/albumAccess";
import { unlockAlbum } from "./actions";
import { fetchAlbumPhotos } from "@/lib/albumPhotos";
import { PreEventPage } from "@/components/status/PreEventPage";
import { AlbumClosedPage } from "@/components/status/AlbumClosedPage";

// ── foto-sety mapované na motiv + data ────────────────────────────────────────

const PHOTO_SETS = {
  "tm-svetlo-176": { chapters: chaptersT176, Component: TomasMisaSvetlo },
  "tm-zlato-100":  { chapters: chaptersT100, Component: TomasMisaZlato  },
  "tm-louka-50":   { chapters: chaptersT100, Component: TomasMisaLouka  },
} as const;

type PhotoSetKey = keyof typeof PHOTO_SETS;

/** Motiv pro alba ze S3 podle templateId (tm-zlato*, tm-louka*, jinak Světlo). */
function themeFor(templateId?: string): PhotoSetKey {
  if (templateId?.startsWith("tm-zlato")) return "tm-zlato-100";
  if (templateId?.startsWith("tm-louka")) return "tm-louka-50";
  return "tm-svetlo-176";
}

function pickHero(chapters: TmChapter[]): string | undefined {
  const all = chapters.flatMap((c) => c.photos);
  return (all.find((p) => !p.portrait) ?? all[0])?.src;
}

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
    return <PreEventPage coupleNames={coupleNames} date={date} weddingId={data.id} apiUrl={apiUrl} />;
  }

  // Fotky: 1) ze S3 (přes BE), 2) statický foto-set JEN když ho má album výslovně nastavený
  // (photoSetKey, např. tomasmisa13062026). Jinak „připravujeme“ – nikdy cizí fotky.
  const albumToken = (await cookies()).get(albumCookieName(slug))?.value;
  const s3Chapters = await fetchAlbumPhotos(slug, albumToken);
  const staticSet = data.photoSetKey && data.photoSetKey in PHOTO_SETS
    ? PHOTO_SETS[data.photoSetKey as PhotoSetKey] : null;
  if (!s3Chapters && !staticSet) {
    return <PreEventPage coupleNames={coupleNames} date={date} weddingId={data.id} apiUrl={apiUrl} />;
  }
  const chapters = s3Chapters ?? staticSet!.chapters;
  const Component = (staticSet ?? PHOTO_SETS[themeFor(data.templateId)]).Component;
  // Alba ze S3 mají vlastní úvodní fotku (první na šířku), statické sety svou výchozí.
  const heroSrc = s3Chapters ? pickHero(s3Chapters) : undefined;

  const wedding = toWeddingContext(data);

  return <Component chapters={chapters} wedding={wedding} apiUrl={apiUrl} heroSrc={heroSrc} />;
}