import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { LockScreen } from "@/components/lock/LockScreen";
import { AlbumClosedPage } from "@/components/status/AlbumClosedPage";
import { AnniversaryPage } from "@/components/anniversary/AnniversaryPage";
import { formatWeddingDate } from "@/types/wedding";
import { ANNIVERSARY_ENABLED, fetchAnniversary, fetchWeddingForAnniversary } from "@/lib/anniversary";
import { unlockAlbum } from "../actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Výročí svatby", robots: { index: false, follow: false } };

export default async function VyrociPage({ params, searchParams }: {
  params: Promise<{ slug: string }>; searchParams: Promise<{ odber?: string }>;
}) {
  if (!ANNIVERSARY_ENABLED) notFound();
  const { slug } = await params;
  const { odber } = await searchParams;

  const wedding = await fetchWeddingForAnniversary(slug);
  if (!wedding) notFound();
  const coupleNames = `${wedding.partner1Name} & ${wedding.partner2Name}`;
  const date = formatWeddingDate(wedding.weddingDate);

  if (wedding.locked) {
    return <LockScreen coupleNames={coupleNames} date={date} action={unlockAlbum.bind(null, slug)} />;
  }
  if (wedding.status === "LOCKED") return <AlbumClosedPage coupleNames={coupleNames} date={date} />;

  const res = await fetchAnniversary(slug);
  if (res.status === "unauthorized") {
    return <LockScreen coupleNames={coupleNames} date={date} action={unlockAlbum.bind(null, slug)} />;
  }
  if (res.status === "locked") return <AlbumClosedPage coupleNames={coupleNames} date={date} />;
  if (res.status !== "ok") notFound();

  return <AnniversaryPage slug={slug} data={res.data} notice={odber === "potvrzeno" || odber === "odhlaseno" ? odber : undefined} />;
}
