import type { Metadata } from "next";
import { InvitationCard, type InvitationCardData } from "@/components/invitation/InvitationCard";
import { INVITATION_TEMPLATES, resolveInvitationTemplate } from "@/components/invitation/templates";

export const metadata: Metadata = { title: "Ukázky digitálních svatebních pozvánek", robots: { index: false, follow: false } };

const DEMO: InvitationCardData = {
  addressee: "Honza s rodinou", partner1Name: "Bára", partner2Name: "Petr", date: "2. října 2027",
  time: "14:00", place: "Zámek Loučeň", address: "Loučeň 1, 289 37 Loučeň",
  invitationText: "Budeme moc rádi, když tenhle den strávíte s námi. Odpovězte nám prosím do konce srpna.",
};

/** Veřejná galerie šablon (odkaz z marketingové stránky). ?sablona=id ukáže jednu šablonu přes celou obrazovku. */
export default async function Page({ searchParams }: { searchParams: Promise<{ sablona?: string }> }) {
  const id = (await searchParams).sablona;
  if (id) {
    const t = resolveInvitationTemplate(id);
    return (
      <>
        <InvitationCard t={t} d={DEMO} footer={
          <a href="/pozvanky-ukazka" className="inline-block rounded-full border px-5 py-3 text-sm" style={{ borderColor: t.accent, color: t.text }}>
            ← Všechny šablony
          </a>
        } />
      </>
    );
  }
  return (
    <main className="min-h-screen bg-[#f6f2ea] px-4 py-14">
      <header className="mx-auto mb-10 max-w-2xl text-center">
        <p className="text-[11px] uppercase tracking-[0.3em] text-stone-500">Dnes. Zítra. Navždy.</p>
        <h1 className="mt-2 text-4xl text-stone-800" style={{ fontFamily: "'Cormorant Garamond', serif", fontStyle: "italic" }}>
          Šablony svatebních pozvánek
        </h1>
        <p className="mt-3 text-stone-600">
          Každý host dostane vlastní odkaz s oslovením, třeba „Honza s rodinou“ nebo „Kuba +1“, a odpoví jedním klepnutím.
          Vyberte si vzhled, který vám sedí.
        </p>
      </header>
      <ul className="mx-auto grid max-w-6xl gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <li>
          <a href="https://dneszitranavzdy.cz/pozvanka-ukazka" className="block h-full overflow-hidden rounded-2xl bg-white shadow-sm transition hover:shadow-md">
            <div className="flex h-[520px] items-center justify-center overflow-hidden bg-[#e8e4d6]">
              {/* eslint-disable @next/next/no-img-element */}
              <img
                src="/nahled-pozvanky-s-peceti-v2.webp"
                alt=""
                width={1000}
                height={800}
                className="h-auto w-full"
              />
            </div>
            <div className="border-t border-stone-100 px-5 py-4">
              <p className="font-medium text-stone-800">Pozvánka v obálce s pečetí</p>
              <p className="text-sm text-stone-500">Animovaná pozvánka. Otevře se klepnutím na pečeť.</p>
            </div>
          </a>
        </li>
        <li>
          <a href="https://dneszitranavzdy.cz/pozvanka-ukazka-skrin" className="block h-full overflow-hidden rounded-2xl bg-white shadow-sm transition hover:shadow-md">
            <div className="flex h-[520px] items-center justify-center overflow-hidden bg-[#e8e4d6]">
              {/* eslint-disable @next/next/no-img-element */}
              <img
                src="/nahled-pozvanky-ve-skrini.webp"
                alt=""
                width={1000}
                height={800}
                className="h-auto w-full"
              />
            </div>
            <div className="border-t border-stone-100 px-5 py-4">
              <p className="font-medium text-stone-800">Pozvánka ve starožitné skříni</p>
              <p className="text-sm text-stone-500">Animovaná pozvánka. Otevře se klepnutím na klíček.</p>
            </div>
          </a>
        </li>
        {INVITATION_TEMPLATES.map((t) => (
          <li key={t.id}>
            <a href={`?sablona=${t.id}`} className="block overflow-hidden rounded-2xl bg-white shadow-sm transition hover:shadow-md">
              <div className="pointer-events-none h-[520px] overflow-hidden" aria-hidden>
                <InvitationCard t={t} d={DEMO} compact />
              </div>
              <div className="border-t border-stone-100 px-5 py-4">
                <p className="font-medium text-stone-800">{t.name}</p>
                <p className="text-sm text-stone-500">{t.description}</p>
              </div>
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-12 text-center text-sm text-stone-500">
        <a href="https://dneszitranavzdy.cz/pozvanka-ukazka" className="underline underline-offset-4">Pozvánka v obálce s pečetí</a>
        {" · "}
        <a href="https://dneszitranavzdy.cz/pozvanka-ukazka-skrin" className="underline underline-offset-4">Pozvánka ve starožitné skříni</a>
        {" · "}
        <a href="/web-ukazka/pozvanka" className="underline underline-offset-4">Vyzkoušet osobní pozvánku s odpovědí</a>
        {" · "}
        <a href="/web-ukazka" className="underline underline-offset-4">Ukázkový web pro hosty</a>
        {" · "}
        <a href="https://dneszitranavzdy.cz/digitalni-svatebni-pozvanka" className="underline underline-offset-4">Jak digitální pozvánky fungují</a>
      </p>
    </main>
  );
}
