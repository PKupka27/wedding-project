import Image from "next/image";
import type { FlexibleThemeProps } from "@/themes/types";
import { themeInfo, galleryPhotos } from "@/themes/info";
import { JustifiedGallery } from "@/components/JustifiedGallery";
import { ThemeDropdown } from "@/components/ThemeDropdown";
import { GuestBook } from "@/components/GuestBook";
import { GiftThanks } from "@/components/GiftThanks";


export function ClassicTheme({ chapters, wedding, apiUrl, heroSrc, heroPosition }: FlexibleThemeProps) {
  const info = themeInfo(wedding, apiUrl, "demo-klasicky");
  return (
    <div className="min-h-screen bg-[#faf8f3] text-stone-800">

      {/* ── NAV ──────────────────────────────────────────────────────────── */}
      <nav
        className="fixed top-0 left-0 right-0 z-50 bg-[#faf8f3]/92 backdrop-blur-sm border-b border-amber-300/40"
        style={{ fontFamily: "var(--font-lato)" }}
      >
        <div className="max-w-5xl mx-auto px-5 py-3 flex items-center justify-between gap-4">
          <span
            className="text-xl text-stone-800 tracking-wide shrink-0"
            style={{ fontFamily: "var(--font-playfair)" }}
          >
            {info.coupleNames}
          </span>
          {!info.live && <ThemeDropdown currentThemeId="klasicky" />}
        </div>
      </nav>

      {/* ── HERO ─────────────────────────────────────────────────────────── */}
      <div className="relative h-screen w-full overflow-hidden">
        <Image
          src={heroSrc ?? "/redlichovi/Redlichovi-03692.jpg"}
          alt="Hero photo"
          fill
          className="object-cover"
          priority
          sizes="100vw"
          style={{ objectPosition: heroSrc ? heroPosition ?? "50% 40%" : "50% 35%" }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/60" />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-white px-4">
          <p
            className="text-xs tracking-[0.4em] uppercase mb-5 opacity-75 animate-fadeIn"
            style={{ fontFamily: "var(--font-lato)", animationDelay: "0.3s" }}
          >
            {info.date}
          </p>
          <h1
            className="text-6xl md:text-8xl lg:text-9xl font-light mb-6 drop-shadow-lg animate-fadeInUp"
            style={{ fontFamily: "var(--font-playfair)", animationDelay: "0.5s" }}
          >
            {info.coupleNames}
          </h1>
          <div
            className="flex items-center gap-5 animate-fadeIn"
            style={{ animationDelay: "0.8s" }}
          >
            <div className="h-px w-14 bg-amber-400/80" />
            <p
              className="text-xs tracking-[0.25em] uppercase opacity-80"
              style={{ fontFamily: "var(--font-lato)" }}
            >
              {info.siteTitle}
            </p>
            <div className="h-px w-14 bg-amber-400/80" />
          </div>
        </div>
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce-slow text-white/50">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>

      {/* ── CHAPTERS ─────────────────────────────────────────────────────── */}
      <div className="max-w-5xl mx-auto px-5 md:px-8 pt-20 pb-16">
        {chapters.map((chapter, idx) => (
          <section key={chapter.id} className={idx > 0 ? "mt-24" : ""}>

            {/* chapter header */}
            <div className="flex items-center gap-6 mb-10">
              <div className="h-px flex-1 bg-amber-400/50" />
              <div className="text-center">
                <h2
                  className="text-3xl md:text-4xl font-light text-stone-800"
                  style={{ fontFamily: "var(--font-playfair)" }}
                >
                  {chapter.title}
                </h2>
                {chapter.subtitle && (
                  <p
                    className="text-xs tracking-[0.2em] text-amber-700 uppercase mt-2"
                    style={{ fontFamily: "var(--font-lato)" }}
                  >
                    {chapter.subtitle}
                  </p>
                )}
              </div>
              <div className="h-px flex-1 bg-amber-400/50" />
            </div>

            <JustifiedGallery
              photos={galleryPhotos(chapter.photos, info.live)}
              rowHeight={370}
              captionClass="text-white/90 text-xs italic tracking-wide"
              gap="gap-4"
            />

          </section>
        ))}
      </div>

      {/* GIFT THANKS */}
      <div className="max-w-5xl mx-auto px-5 md:px-8 py-16">
        <div className="flex items-center gap-6 mb-8">
          <div className="h-px flex-1 bg-amber-400/50" />
          <h2 className="text-2xl font-light text-stone-800" style={{ fontFamily: "var(--font-playfair)" }}>
            Poděkování za dary
          </h2>
          <div className="h-px flex-1 bg-amber-400/50" />
        </div>
        <GiftThanks weddingId={info.weddingId} weddingSlug={info.weddingSlug} apiUrl={info.apiUrl} defaultText={info.thanksforgifts} accentColor="#d97706" textColor="#44403c" />
      </div>

      <GuestBook weddingId={info.weddingId} apiUrl={info.apiUrl} variant="light" accentColor="#d97706" cardsPerRow={4} />

      {/* ── FOOTER ───────────────────────────────────────────────────────── */}
      <footer className="border-t border-amber-300/40 py-14 text-center bg-[#faf8f3]">
        <p
          className="text-2xl text-stone-700 mb-3"
          style={{ fontFamily: "var(--font-playfair)" }}
        >
          {info.coupleNames}
        </p>
        <div className="flex items-center justify-center gap-4">
          <div className="h-px w-12 bg-amber-400/60" />
          <p
            className="text-xs tracking-[0.25em] text-amber-700 uppercase"
            style={{ fontFamily: "var(--font-lato)" }}
          >
            {info.date}
          </p>
          <div className="h-px w-12 bg-amber-400/60" />
        </div>
        <p
          className="text-xs text-stone-400 mt-5"
          style={{ fontFamily: "var(--font-lato)" }}
        >
          {info.photographerUrl ? (
            <a href={`https://${info.photographerUrl.replace(/^https?:\/\//, "")}`} target="_blank" rel="noopener noreferrer" className="hover:underline">{info.photographer}</a>
          ) : info.photographer}
        </p>
      </footer>
    </div>
  );
}
