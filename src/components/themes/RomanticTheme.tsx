import Image from "next/image";
import type { FlexibleThemeProps } from "@/themes/types";
import { themeInfo, galleryPhotos } from "@/themes/info";
import { JustifiedGallery } from "@/components/JustifiedGallery";
import { ThemeDropdown } from "@/components/ThemeDropdown";
import { GuestBook } from "@/components/GuestBook";
import { GiftThanks } from "@/components/GiftThanks";


const SECTION_BG = ["#fdf4f5", "#faf7f5", "#fdf4f5", "#faf7f5", "#fdf4f5"] as const;

function HeartDivider() {
  return (
    <div className="flex items-center justify-center gap-3 my-2">
      <div className="h-px w-10 bg-rose-300/60" />
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-rose-400/80">
        <path d="M12 21.593c-5.63-5.539-11-10.297-11-14.402 0-3.791 3.068-5.191 5.281-5.191 1.312 0 4.151.501 5.719 4.457 1.59-3.968 4.464-4.447 5.726-4.447 2.54 0 5.274 1.621 5.274 5.181 0 4.069-5.136 8.625-11 14.402z" />
      </svg>
      <div className="h-px w-10 bg-rose-300/60" />
    </div>
  );
}

export function RomanticTheme({ chapters, wedding, apiUrl, heroSrc, heroPosition }: FlexibleThemeProps) {
  const info = themeInfo(wedding, apiUrl, "demo-romanticke");
  return (
    <div
      className="min-h-screen bg-[#fdf4f5] text-rose-950"
      style={{ fontFamily: "var(--font-raleway)" }}
    >

      {/* ── NAV ──────────────────────────────────────────────────────────── */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-sm border-b border-rose-200/60">
        <div className="max-w-5xl mx-auto px-5 py-3 flex items-center justify-between gap-4">
          <span
            className="text-xl text-rose-900 tracking-wide"
            style={{ fontFamily: "var(--font-cormorant)", fontStyle: "italic" }}
          >
            {info.coupleNames}
          </span>
          {!info.live && <ThemeDropdown currentThemeId="romanticke" />}
        </div>
      </nav>

      {/* ── HERO ─────────────────────────────────────────────────────────── */}
      <div className="relative h-screen w-full overflow-hidden">
        <Image
          src={heroSrc ?? "/redlichovi/Redlichovi-03159.jpg"}
          alt="Hero photo"
          fill
          className="object-cover"
          priority
          sizes="100vw"
          style={{ objectPosition: heroSrc ? heroPosition ?? "50% 40%" : "50% 22%" }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-rose-950/40 via-rose-950/20 to-rose-950/70" />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-white px-4">
          <p
            className="text-xs md:text-sm tracking-[0.5em] uppercase mb-4 text-rose-200/80 animate-fadeIn"
            style={{ animationDelay: "0.2s" }}
          >
            {info.date}
          </p>
          <h1
            className="text-6xl md:text-8xl lg:text-9xl font-light italic mb-4 drop-shadow-lg animate-fadeInUp"
            style={{ fontFamily: "var(--font-cormorant)", animationDelay: "0.4s" }}
          >
            {info.coupleNames}
          </h1>
          <HeartDivider />
          <p
            className="text-sm md:text-base text-rose-100/80 mt-3 tracking-widest animate-fadeIn"
            style={{ animationDelay: "0.8s" }}
          >
            {info.tagline}
          </p>
        </div>
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce-slow text-rose-200/50">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>

      {/* ── CHAPTERS ─────────────────────────────────────────────────────── */}
      <div className="pt-16 pb-16">
        {chapters.map((chapter, idx) => (
          <section
            key={chapter.id}
            className="py-16"
            style={{ backgroundColor: SECTION_BG[idx % SECTION_BG.length] }}
          >
            <div className="max-w-5xl mx-auto px-5 md:px-8">

              {/* chapter header */}
              <div className="text-center mb-12">
                {chapter.subtitle && (
                  <p
                    className="text-xs tracking-[0.35em] uppercase mb-2 text-rose-700/70"
                    style={{ fontFamily: "var(--font-raleway)" }}
                  >
                    {chapter.subtitle}
                  </p>
                )}
                <h2
                  className="text-4xl md:text-5xl font-light italic text-rose-900"
                  style={{ fontFamily: "var(--font-cormorant)" }}
                >
                  {chapter.title}
                </h2>
                <HeartDivider />
              </div>

              <JustifiedGallery
                photos={galleryPhotos(chapter.photos, info.live)}
                rowHeight={360}
                cellClass=""
                captionClass="text-white/90 text-xs italic tracking-wide"
                gap="gap-4"
                rounded="rounded-md"
              />

            </div>
          </section>
        ))}
      </div>

      {/* ── CLOSING QUOTE ────────────────────────────────────────────────── */}
      <div className="bg-rose-900 py-20 text-center text-white px-6">
        <p
          className="text-3xl md:text-5xl font-light italic mb-6 text-rose-100"
          style={{ fontFamily: "var(--font-cormorant)" }}
        >
          &ldquo;{info.closingQuote}&rdquo;
        </p>
        <HeartDivider />
        <p className="text-sm tracking-[0.3em] uppercase text-rose-300 mt-4">
          {info.coupleNames} · {info.date}
        </p>
      </div>

      {/* GIFT THANKS */}
      <div className="bg-[#fdf4f5] py-16">
        <div className="max-w-5xl mx-auto px-5 md:px-8">
          <div className="text-center mb-8">
            <p className="text-xs tracking-[0.35em] uppercase text-rose-700/70 mb-2">od novomanželů</p>
            <h2 className="text-3xl font-light italic text-rose-900" style={{ fontFamily: "var(--font-cormorant)" }}>
              Poděkování za dary
            </h2>
            <HeartDivider />
          </div>
          <GiftThanks weddingId={info.weddingId} weddingSlug={info.weddingSlug} apiUrl={info.apiUrl} defaultText={info.thanksforgifts} accentColor="#be185d" textColor="#4c0519" />
        </div>
      </div>

      <GuestBook weddingId={info.weddingId} apiUrl={info.apiUrl} variant="rose" accentColor="#be185d" cardsPerRow={4} />

      {/* ── FOOTER ───────────────────────────────────────────────────────── */}
      <footer className="py-10 text-center bg-[#fdf4f5]">
        <p
          className="text-xl italic text-rose-900 mb-2"
          style={{ fontFamily: "var(--font-cormorant)" }}
        >
          {info.coupleNames}
        </p>
        <p className="text-xs text-rose-400/70 tracking-wider">
          {info.photographerUrl ? (
            <a href={`https://${info.photographerUrl.replace(/^https?:\/\//, "")}`} target="_blank" rel="noopener noreferrer" className="hover:underline">{info.photographer}</a>
          ) : info.photographer}
        </p>
      </footer>
    </div>
  );
}
