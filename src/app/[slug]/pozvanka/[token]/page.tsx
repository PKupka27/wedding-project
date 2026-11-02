import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { fetchInvitation } from "@/lib/invitations";
import { InvitationCard } from "@/components/invitation/InvitationCard";
import { RsvpForm } from "@/components/invitation/RsvpForm";
import { resolveInvitationTemplate } from "@/components/invitation/templates";
import { formatWeddingDate } from "@/types/wedding";
import { submitRsvp } from "../actions";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string; token: string }> }): Promise<Metadata> {
  const { slug, token } = await params;
  const inv = await fetchInvitation(slug, token, (await headers()).get("x-forwarded-for") ?? undefined);
  const title = inv && inv !== "limited" ? `Pozvánka na svatbu: ${inv.partner1Name} & ${inv.partner2Name}` : "Pozvánka na svatbu";
  // referrer: osobní odkaz s tokenem neposílat dál (odkazy na mapy apod.)
  return { title, robots: { index: false, follow: false }, referrer: "no-referrer" };
}

export default async function InvitationPage({ params }: { params: Promise<{ slug: string; token: string }> }) {
  const { slug, token } = await params;
  const inv = await fetchInvitation(slug, token, (await headers()).get("x-forwarded-for") ?? undefined);
  if (inv === "limited") {
    return <p className="p-10 text-center text-stone-600">Moc pokusů za sebou. Zkuste to prosím za pár minut.</p>;
  }
  if (!inv) notFound();

  const t = resolveInvitationTemplate(inv.templateId);
  const date = formatWeddingDate(inv.weddingDate ?? undefined);
  const after = inv.weddingStatus === "PUBLISHED";

  return (
    <InvitationCard
      t={t}
      photoUrl={inv.coverUrl}
      d={{
        addressee: inv.addressee, partner1Name: inv.partner1Name, partner2Name: inv.partner2Name, date,
        invitationText: inv.invitationText, time: inv.firstTime, place: inv.firstPlace, address: inv.firstAddress, mapUrl: inv.firstMapUrl,
      }}
      footer={
        <div className="space-y-3 text-sm">
          {after && (
            <a href={`/${slug}`} className="block rounded-full border px-5 py-3" style={{ borderColor: t.accent, color: t.text }}>
              Svatba už proběhla. Podívejte se na album
            </a>
          )}
          {!after && inv.siteAvailable && (
            <a href={`/${slug}/pozvanka/${encodeURIComponent(token)}/informace`} className="block rounded-full border px-5 py-3"
              style={{ borderColor: t.accent, color: t.text }}>
              Program, ubytování a další informace →
            </a>
          )}
        </div>
      }
    >
      {!after && (
        <RsvpForm
          action={submitRsvp.bind(null, slug, token)}
          t={t}
          maxPeople={inv.maxPeople}
          meals={inv.mealOptions ?? []}
          initial={inv.response}
          open={inv.rsvpOpen}
          deadline={inv.rsvpDeadline ? formatWeddingDate(inv.rsvpDeadline) : undefined}
        />
      )}
    </InvitationCard>
  );
}
