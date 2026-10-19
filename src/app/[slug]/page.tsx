import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import type { Metadata } from "next";
import { TomasMisaSvetlo } from "@/components/themes/TomasMisaSvetlo";
import { TomasMisaZlato } from "@/components/themes/TomasMisaZlato";
import { TomasMisaLouka } from "@/components/themes/TomasMisaLouka";
import { LockScreen } from "@/components/lock/LockScreen";
import { chaptersT176, chaptersT100 } from "@/data/tomasMisaPhotos";
import { toWeddingContext, formatWeddingDate, type WeddingApiResponse } from "@/types/wedding";
import { API_BASE, albumCookieName } from "@/lib/albumAccess";
import { unlockAlbum } from "./actions";
import { fetchAlbumPhotos } from "@/lib/albumPhotos";

// ── foto-sety mapované na motiv + data ────────────────────────────────────────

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

  const photoSetKey = (data.photoSetKey ?? "tm-svetlo-176") as PhotoSetKey;
  const set = PHOTO_SETS[photoSetKey] ?? PHOTO_SETS["tm-svetlo-176"];
  const { Component } = set;
  // Fotky z S3 (přes BE), jinak statický foto-set → stávající alba fungují beze změny.
  const albumToken = (await cookies()).get(albumCookieName(slug))?.value;
  const chapters = (await fetchAlbumPhotos(slug, albumToken)) ?? set.chapters;

  const wedding = toWeddingContext(data);
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;

  return <Component chapters={chapters} wedding={wedding} apiUrl={apiUrl} />;
}