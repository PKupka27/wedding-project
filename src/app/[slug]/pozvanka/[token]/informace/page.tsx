import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { fetchSite } from "@/lib/invitations";
import { WeddingInfoSite } from "@/components/site/WeddingInfoSite";
import { GuestBook } from "@/components/GuestBook";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Informace pro hosty", robots: { index: false, follow: false }, referrer: "no-referrer" };

/** Web pro hosty otevřený z osobní pozvánky: token pozvánky obejde případné heslo alba. */
export default async function InvitationInfoPage({ params }: { params: Promise<{ slug: string; token: string }> }) {
  const { slug, token } = await params;
  const site = await fetchSite(slug, { guestToken: token, fwd: (await headers()).get("x-forwarded-for") ?? undefined });
  if (!site) notFound();
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  return (
    <WeddingInfoSite
      site={site}
      back={<a href={`/${slug}/pozvanka/${encodeURIComponent(token)}`} className="underline underline-offset-4">← Zpět na pozvánku</a>}
      after={apiUrl ? <GuestBook weddingId={site.weddingId} apiUrl={apiUrl} variant="light" /> : undefined}
    />
  );
}
