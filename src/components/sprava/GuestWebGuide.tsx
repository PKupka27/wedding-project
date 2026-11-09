/**
 * Onboarding ve správě: „Web pro hosty a pozvánky – jak začít“.
 * Pár po odemčení webu často neví, že web a pozvánky má, ani kam co zadat.
 * Kroky používají skutečné názvy záložek a tlačítek ze SiteEditor / InvitationsManager.
 * Hotové kroky se odškrtnou podle stavu (vyplněný program, zveřejněný web, počet pozvánek).
 */
export const GUIDE_URL = "https://dneszitranavzdy.cz/navod";
export const DEMO_SITE_URL = "/web-ukazka";

export type GuideState = {
  /** null = nevíme (data se pro tuto záložku nenačítala) */
  hasProgram: boolean | null;
  published: boolean | null;
  invitations: number | null;
  sent: number | null;
};

export function GuestWebGuide({ slug, state }: { slug: string; state: GuideState }) {
  const steps: { done: boolean | null; title: string; body: React.ReactNode }[] = [
    {
      done: state.hasProgram,
      title: "Vyplňte web pro hosty",
      body: <>V záložce <a href="?tab=web" className="underline">Web pro hosty</a> napište nadpis a pár slov pro hosty, přidejte
        body programu (<em>+ Přidat bod programu</em>: čas, co se děje, místo, adresa, odkaz na mapu), praktické informace
        (ubytování, doprava, parkování, dress code) a kontakty. Čas a místo z prvního bodu programu se objeví i na pozvánce.</>,
    },
    {
      done: null,
      title: "Vyberte vzhled pozvánky",
      body: <>Tamtéž v části <em>Pozvánka</em> napište text pozvánky, termín <em>Odpovědět do</em> a vyberte šablonu.
        Volitelně nahrajte vlastní fotku na pozvánku a v části <em>Jídlo</em> přidejte menu, ze kterého hosté vyberou.</>,
    },
    {
      done: state.published,
      title: "Zveřejněte web",
      body: <>Dole klikněte na <em>Uložit a zveřejnit</em>. Web pak hosté uvidí na adrese{" "}
        <a href={`/${slug}`} className="underline" target="_blank" rel="noopener noreferrer">dneszitranavzdy.cz/{slug}</a>.
        Dokud ho nezveřejníte, vidí jen „připravujeme“. Pozvánky fungují i bez zveřejněného webu.</>,
    },
    {
      done: state.invitations == null ? null : state.invitations > 0,
      title: "Přidejte hosty",
      body: <>V záložce <a href="?tab=pozvanky" className="underline">Pozvánky</a> vyplňte <em>Komu je určená (oslovení)</em>,
        třeba „Honza s rodinou“, a <em>Max. osob</em>, pak <em>Přidat pozvánku</em>. Víc hostů naráz přidáte přes{" "}
        <em>Vložit víc hostů najednou</em> nebo <em>Nahrát CSV z Excelu</em>.</>,
    },
    {
      done: state.sent == null ? null : state.sent > 0,
      title: "Rozešlete odkazy",
      body: <>Každý host má vlastní odkaz. U pozvánky použijte <em>Kopírovat odkaz</em> nebo <em>Poslat zprávou</em> (WhatsApp, SMS…),
        případně <em>QR kód</em> či <em>Tisk QR kódů</em> pro papírové pozvánky.</>,
    },
    {
      done: null,
      title: "Sledujte odpovědi",
      body: <>Nahoře v záložce Pozvánky hned vidíte, kolik lidí přijde a co si dají k jídlu. Seznam stáhnete přes{" "}
        <em>Stáhnout CSV (Excel)</em>. Po svatbě se na stejné adrese místo webu ukáže album.</>,
    },
  ];
  const known = steps.filter((s) => s.done !== null);
  const allDone = known.length > 0 && known.every((s) => s.done);

  return (
    <details open={!allDone} className="mb-8 rounded-2xl border border-amber-200 bg-amber-50/60 p-5 text-sm text-stone-700" data-testid="guest-web-guide">
      <summary className="cursor-pointer list-none">
        <span className="text-[11px] uppercase tracking-[0.25em] text-amber-800">Před svatbou</span>
        <span className="mt-1 block text-lg font-medium text-stone-800">Web pro hosty a pozvánky: jak začít</span>
        <span className="mt-1 block text-stone-600">
          K albu máte i web pro hosty s programem a osobní pozvánky s potvrzením účasti. Stačí pár kroků.
          {allDone && " Hotovo, rozbalíte kliknutím."}
        </span>
      </summary>
      <ol className="mt-4 space-y-3">
        {steps.map((s, i) => (
          <li key={i} className="flex gap-3">
            <span aria-hidden className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs ${s.done ? "bg-emerald-600 text-white" : "bg-white text-stone-700 ring-1 ring-stone-300"}`}>
              {s.done ? "✓" : i + 1}
            </span>
            <div>
              <p className="font-medium text-stone-800">{s.title}{s.done ? <span className="sr-only"> (hotovo)</span> : null}</p>
              <p className="mt-0.5 text-stone-600">{s.body}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className="mt-4 text-stone-600">
        Jak to může vypadat: <a href={DEMO_SITE_URL} target="_blank" rel="noopener noreferrer" className="underline">ukázkový web pro hosty</a>
        {" · "}<a href="/pozvanky-ukazka" target="_blank" rel="noopener noreferrer" className="underline">ukázky pozvánek</a>
        {" · "}<a href={GUIDE_URL} target="_blank" rel="noopener noreferrer" className="underline">návod krok za krokem</a>
      </p>
    </details>
  );
}

/** Krátká připomínka na ostatních záložkách před svatbou. */
export function GuestWebHint() {
  return (
    <p className="mb-6 rounded-xl bg-amber-50/70 px-4 py-3 text-sm text-stone-700">
      Před svatbou si můžete připravit <a href="?tab=web" className="underline">web pro hosty</a> a rozeslat{" "}
      <a href="?tab=pozvanky" className="underline">pozvánky</a>.{" "}
      <a href={GUIDE_URL} target="_blank" rel="noopener noreferrer" className="underline">Jak na to</a>
    </p>
  );
}
