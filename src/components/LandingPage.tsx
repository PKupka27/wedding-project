import Image from "next/image";
import Link from "next/link";

// ── Preview obrázky pro ukázky šablon ───────────────────────────────────────
const TEMPLATES = [
  {
    key: "tm-svetlo",
    label: "Světlo",
    desc: "Vzdušné, bílé pozadí. Elegantní a nadčasové.",
    href: "/album/tm176",
    img: "/redlichovi-tm/Redlichovi-02832.jpg",
    imgPos: "50% 20%",
  },
  {
    key: "tm-zlato",
    label: "Zlato",
    desc: "Teplé tóny espressa a zlatého jantaru.",
    href: "/album/tm100",
    img: "/redlichovi-tm/Redlichovi-02711.jpg",
    imgPos: "50% 30%",
  },
  {
    key: "tm-louka",
    label: "Louka",
    desc: "Lesní zelená a terakota. Svěží a moderní.",
    href: "/album/tm50",
    img: "/redlichovi-tm/Redlichovi-04907.jpg",
    imgPos: "50% 30%",
  },
  {
    key: "klasicky",
    label: "Klasický",
    desc: "Krémová, amber akcenty. Osvědčená elegance.",
    href: "/?theme=klasicky",
    img: "/redlichovi/Redlichovi-03692.jpg",
    imgPos: "50% 35%",
  },
  {
    key: "moderni",
    label: "Moderní",
    desc: "Tmavé pozadí, tučné typo. Dramatický dojem.",
    href: "/?theme=moderni",
    img: "/redlichovi/Redlichovi-02603.jpg",
    imgPos: "50% 30%",
  },
  {
    key: "kniha",
    label: "Kniha",
    desc: "Interaktivní otočení stránek. Jako skutečná kniha.",
    href: "/?theme=kniha",
    img: "/redlichovi/Redlichovi-03159.jpg",
    imgPos: "50% 25%",
  },
];

export function LandingPage() {
  return (
    <div className="min-h-screen bg-[#faf8f3] text-stone-800" style={{ fontFamily: "var(--font-lato)" }}>

      {/* ── NAV ───────────────────────────────────────────────────────────── */}
      <nav className="fixed top-0 inset-x-0 z-50 bg-[#faf8f3]/95 backdrop-blur-sm border-b border-amber-200/60">
        <div className="max-w-6xl mx-auto px-5 py-3 flex items-center justify-between gap-4">
          <span className="text-lg tracking-[0.15em] text-stone-800" style={{ fontFamily: "var(--font-playfair)" }}>
            Dnes&thinsp;·&thinsp;Zítra&thinsp;·&thinsp;Navždy
          </span>
          <a
            href="mailto:info@dneszitranavzdy.cz"
            className="rounded-full bg-stone-800 px-5 py-2 text-xs font-semibold tracking-widest uppercase text-white hover:bg-amber-700 transition-colors"
          >
            Napište nám
          </a>
        </div>
      </nav>

      {/* ── HERO ──────────────────────────────────────────────────────────── */}
      <div className="relative h-screen w-full overflow-hidden">
        <Image
          src="/redlichovi-tm/Redlichovi-02832.jpg"
          alt="Svatební fotografie"
          fill
          className="object-cover"
          priority
          sizes="100vw"
          style={{ objectPosition: "50% 25%", filter: "brightness(0.45)" }}
        />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
          <p className="text-[10px] tracking-[0.6em] uppercase text-amber-400 mb-6">
            Digitální svatební album
          </p>
          <h1
            className="text-5xl md:text-7xl lg:text-8xl font-light text-white leading-tight mb-6 max-w-4xl"
            style={{ fontFamily: "var(--font-playfair)", fontStyle: "italic" }}
          >
            Váš svatební příběh.<br />Navždy online.
          </h1>
          <p className="text-sm md:text-base text-white/70 max-w-xl mb-10 leading-relaxed">
            Sdílejte nejkrásnější den se všemi, kdo vám leží na srdci&nbsp;—
            a uchovejte ho pro generace.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <a
              href="#sablony"
              className="rounded-full bg-amber-500 px-8 py-3 text-sm font-semibold text-white hover:bg-amber-400 transition-colors"
            >
              Prohlédnout ukázky
            </a>
            <a
              href="mailto:info@dneszitranavzdy.cz"
              className="rounded-full border border-white/40 px-8 py-3 text-sm font-semibold text-white hover:bg-white/10 transition-colors"
            >
              Napsat nám
            </a>
          </div>
        </div>
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/40 animate-bounce-slow">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>

      {/* ── CO DOSTANETE ──────────────────────────────────────────────────── */}
      <section className="max-w-6xl mx-auto px-5 py-24">
        <div className="text-center mb-16">
          <p className="text-[10px] tracking-[0.5em] uppercase text-amber-600 mb-3">Co dostanete</p>
          <h2 className="text-3xl md:text-4xl font-light text-stone-800" style={{ fontFamily: "var(--font-playfair)" }}>
            Víc než jen album
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {[
            {
              icon: (
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.3}
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              ),
              title: "Krásné online album",
              text: "Z vašich fotek vytvoříme elegantní webové album ve stylu, který sedí vaší svatbě. Dostupné odkudkoliv, na mobilu i počítači.",
            },
            {
              icon: (
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.3}
                    d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
                </svg>
              ),
              title: "Poděkování za dary",
              text: "Přímo přes album pošlete osobní poděkování každému dárci. Jednoduše, elegantně a přímo z vašeho svatebního webu.",
            },
            {
              icon: (
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.3}
                    d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              ),
              title: "Vzkazy od hostů",
              text: "Svatebčané mohou zanechat přání přímo v albu. Nebo napsat skrytý vzkaz k výročí — zobrazí se přesně za rok jako milé překvapení.",
            },
            {
              icon: (
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.3}
                    d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
                </svg>
              ),
              title: "Váš styl",
              text: "Šablony od vzdušného a světlého po dramaticky moderní nebo interaktivní knihu. Album bude vypadat přesně tak, jak si představujete.",
            },
            {
              icon: (
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.3}
                    d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.3} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              ),
              title: "Sami nebo s naší pomocí",
              text: "Máte chuť si album nakonfigurovat sami? Náš konfigurátor to zvládne. Nebo nám prostě pošlete fotky a my se postaráme o zbytek.",
            },
            {
              icon: (
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.3}
                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              ),
              title: "Soukromý přístup",
              text: "Album je přístupné jen těm, komu odkaz pošlete. Vaše vzpomínky jsou v bezpečí.",
            },
          ].map((item, i) => (
            <div key={i} className="flex gap-4">
              <div className="flex-shrink-0 mt-0.5 text-amber-600">{item.icon}</div>
              <div>
                <h3 className="font-semibold text-stone-800 mb-1.5">{item.title}</h3>
                <p className="text-sm text-stone-500 leading-relaxed">{item.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── JAK TO FUNGUJE ────────────────────────────────────────────────── */}
      <section className="bg-stone-800 py-24 px-5">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-[10px] tracking-[0.5em] uppercase text-amber-400 mb-3">Postup</p>
            <h2 className="text-3xl md:text-4xl font-light text-white" style={{ fontFamily: "var(--font-playfair)" }}>
              Jak to funguje
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {[
              {
                num: "01",
                title: "Vyberte šablonu",
                text: "Prohlédněte si ukázkové šablony a vyberte styl, který odpovídá vaší svatbě — od vzdušně světlého po dramaticky moderní.",
              },
              {
                num: "02",
                title: "Pošlete fotky",
                text: "Nahrajte fotky sami přes náš konfigurátor a rozmístěte je jak chcete — nebo nám je jednoduše zašlete a my album sestavíme za vás.",
              },
              {
                num: "03",
                title: "Sdílejte s rodinou",
                text: "Dostanete unikátní odkaz. Sdílejte ho s hosty, kteří mohou psát vzkazy, a vy můžete děkovat za dary — vše na jednom místě.",
              },
            ].map((step) => (
              <div key={step.num} className="text-center md:text-left">
                <p className="text-5xl font-bold text-amber-500/30 mb-3 tabular-nums" style={{ fontFamily: "var(--font-playfair)" }}>
                  {step.num}
                </p>
                <h3 className="text-lg font-semibold text-white mb-2">{step.title}</h3>
                <p className="text-sm text-stone-400 leading-relaxed">{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── UKÁZKY ŠABLON ─────────────────────────────────────────────────── */}
      <section id="sablony" className="max-w-6xl mx-auto px-5 py-24">
        <div className="text-center mb-12">
          <p className="text-[10px] tracking-[0.5em] uppercase text-amber-600 mb-3">Šablony</p>
          <h2 className="text-3xl md:text-4xl font-light text-stone-800 mb-4" style={{ fontFamily: "var(--font-playfair)" }}>
            Vyberte si svůj styl
          </h2>
          <p className="text-sm text-stone-500 max-w-lg mx-auto">
            Každá ukázka obsahuje skutečné fotografie. Klikněte a prohlédněte si album nanečisto.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {TEMPLATES.map((tpl) => (
            <Link
              key={tpl.key}
              href={tpl.href}
              target={tpl.href.startsWith("http") ? "_blank" : undefined}
              className="group overflow-hidden rounded-xl bg-white shadow-sm hover:shadow-xl transition-shadow duration-300 border border-stone-100"
            >
              <div className="relative h-56 overflow-hidden">
                <Image
                  src={tpl.img}
                  alt={`Ukázka šablony ${tpl.label}`}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                  style={{ objectPosition: tpl.imgPos }}
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                <div className="absolute bottom-3 left-4">
                  <span className="rounded-full bg-white/20 backdrop-blur-sm px-3 py-1 text-[10px] font-semibold tracking-widest uppercase text-white">
                    {tpl.label}
                  </span>
                </div>
              </div>
              <div className="px-5 py-4 flex items-center justify-between">
                <p className="text-sm text-stone-500">{tpl.desc}</p>
                <svg className="w-4 h-4 text-stone-300 group-hover:text-amber-500 transition-colors flex-shrink-0 ml-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </Link>
          ))}
        </div>

        <p className="text-center text-xs text-stone-400 mt-8">
          Všechny ukázky jsou dostupné na{" "}
          <a href="https://album.dneszitranavzdy.cz" className="text-amber-600 underline underline-offset-2">
            album.dneszitranavzdy.cz
          </a>
        </p>
      </section>

      {/* ── CTA ───────────────────────────────────────────────────────────── */}
      <section className="bg-amber-50 border-t border-amber-200/60 py-24 px-5 text-center">
        <div className="max-w-2xl mx-auto">
          <div className="w-10 h-px bg-amber-400 mx-auto mb-8" />
          <h2 className="text-3xl md:text-4xl font-light text-stone-800 mb-4" style={{ fontFamily: "var(--font-playfair)", fontStyle: "italic" }}>
            Připraveni začít?
          </h2>
          <p className="text-stone-500 text-sm leading-relaxed mb-8">
            Napište nám — sdělte, na kdy máte svatbu a jaký styl se vám líbí.
            Pošlete nám fotky a my se postaráme o zbytek. Nebo si album nakonfigurujte
            sami přes náš konfigurátor.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <a
              href="mailto:info@dneszitranavzdy.cz"
              className="rounded-full bg-stone-800 px-8 py-3 text-sm font-semibold text-white hover:bg-amber-700 transition-colors"
            >
              info@dneszitranavzdy.cz
            </a>
            <a
              href="#sablony"
              className="rounded-full border border-stone-300 px-8 py-3 text-sm font-semibold text-stone-700 hover:border-amber-400 hover:text-amber-700 transition-colors"
            >
              Prohlédnout šablony
            </a>
          </div>
        </div>
      </section>

      {/* ── FOOTER ────────────────────────────────────────────────────────── */}
      <footer className="py-8 text-center border-t border-amber-200/40 bg-[#faf8f3]">
        <p className="text-xs tracking-[0.3em] uppercase text-stone-400">
          Dnes&thinsp;·&thinsp;Zítra&thinsp;·&thinsp;Navždy &ensp;·&ensp; dneszitranavzdy.cz
        </p>
      </footer>
    </div>
  );
}
