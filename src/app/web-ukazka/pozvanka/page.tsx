import type { Metadata } from "next";
import { InvitationCard } from "@/components/invitation/InvitationCard";
import { RsvpForm } from "@/components/invitation/RsvpForm";
import { resolveInvitationTemplate } from "@/components/invitation/templates";
import { formatWeddingDate } from "@/types/wedding";
import { DEMO_INVITATION, DEMO_SITE } from "@/lib/demo";
import { DemoBanner } from "../DemoBanner";
import { demoRsvp } from "./actions";

export const metadata: Metadata = {
  title: "Ukázka osobní svatební pozvánky",
  description: "Ukázková osobní pozvánka s potvrzením účasti a výběrem jídla. Smyšlený pár, odpověď se nikam neukládá.",
  robots: { index: false, follow: true },
};

/** Statická ukázka osobní pozvánky s funkčním (neukládajícím) potvrzením účasti. ?sablona=id přepne vzhled. */
export default async function DemoInvitationPage({ searchParams }: { searchParams: Promise<{ sablona?: string }> }) {
  const id = (await searchParams).sablona ?? DEMO_SITE.invitationTemplateId;
  const t = resolveInvitationTemplate(id);
  const first = DEMO_SITE.program[0];
  return (
    <>
      <DemoBanner>
        <a href="https://dneszitranavzdy.cz/pozvanka-ukazka" className="underline underline-offset-4">Pozvánka v obálce</a>{" · "}
        <a href="https://dneszitranavzdy.cz/pozvanka-ukazka-skrin" className="underline underline-offset-4">Pozvánka ve starožitné skříni</a>{" · "}
        <a href="/pozvanky-ukazka" className="underline underline-offset-4">Další šablony</a>{" · "}
      </DemoBanner>
      <InvitationCard
        t={t}
        d={{
          addressee: DEMO_INVITATION.addressee, partner1Name: DEMO_SITE.partner1Name, partner2Name: DEMO_SITE.partner2Name,
          date: formatWeddingDate(DEMO_SITE.weddingDate ?? undefined), invitationText: DEMO_SITE.invitationText,
          time: first?.time, place: first?.place, address: first?.address, mapUrl: first?.mapUrl,
        }}
        footer={
          <div className="space-y-3 text-sm">
            <a href="/web-ukazka" className="block rounded-full border px-5 py-3" style={{ borderColor: t.accent, color: t.text }}>
              Program, ubytování a další informace →
            </a>
            <p className="text-xs opacity-70">Ukázka: odpověď si můžete vyzkoušet, nikam se neuloží.</p>
          </div>
        }
      >
        <RsvpForm action={demoRsvp} t={t} maxPeople={DEMO_INVITATION.maxPeople} meals={DEMO_SITE.mealOptions ?? []}
          open deadline={formatWeddingDate(DEMO_SITE.rsvpDeadline ?? undefined)} />
      </InvitationCard>
    </>
  );
}
