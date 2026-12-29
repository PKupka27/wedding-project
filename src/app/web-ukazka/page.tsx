import type { Metadata } from "next";
import { WeddingInfoSite } from "@/components/site/WeddingInfoSite";
import { resolveInvitationTemplate } from "@/components/invitation/templates";
import { DEMO_SITE, DEMO_WISHES } from "@/lib/demo";
import { DemoBanner } from "./DemoBanner";

export const metadata: Metadata = {
  title: "Ukázka svatebního webu pro hosty",
  description: "Ukázkový svatební web před svatbou: program, ubytování, doprava, dress code a kontakty. Smyšlený pár, nic se neukládá.",
  robots: { index: false, follow: true },
};

/** Statická ukázka webu pro hosty (stejná komponenta jako skutečný web páru, smyšlená data, bez volání BE). */
export default function DemoSitePage() {
  const t = resolveInvitationTemplate(DEMO_SITE.invitationTemplateId);
  return (
    <>
      <DemoBanner>
        <a href="https://dneszitranavzdy.cz/pozvanka-ukazka" className="underline underline-offset-4">Pozvánka v obálce</a>{" · "}
        <a href="https://dneszitranavzdy.cz/pozvanka-ukazka-skrin" className="underline underline-offset-4">Pozvánka ve starožitné skříni</a>{" · "}
        <a href="/web-ukazka/pozvanka" className="underline underline-offset-4">Osobní pozvánka</a>{" · "}
      </DemoBanner>
      <WeddingInfoSite
        site={DEMO_SITE}
        back={<a href="/web-ukazka/pozvanka" className="underline underline-offset-4">← Zpět na pozvánku</a>}
        after={
          <section id="vzkazy" className="rounded-3xl p-6 sm:p-10" style={{ background: t.card }}>
            <h2 className="mb-6 text-center text-3xl" style={{ fontFamily: t.heading, fontStyle: t.italic ? "italic" : "normal" }}>Přání</h2>
            <ul className="space-y-4">
              {DEMO_WISHES.map((w) => (
                <li key={w.author} className="rounded-2xl border p-4" style={{ borderColor: `${t.accent}55` }}>
                  <p className="text-sm font-semibold">{w.author}</p>
                  <p className="mt-1 text-sm">{w.text}</p>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-center text-xs" style={{ color: t.muted }}>
              Ve skutečném webu sem hosté píšou přání a mohou přiložit fotky. V ukázce je vzkazník jen na čtení.
            </p>
          </section>
        }
      />
    </>
  );
}
