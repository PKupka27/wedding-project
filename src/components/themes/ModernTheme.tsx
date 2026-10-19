import Image from "next/image";
import type { FlexibleThemeProps } from "@/themes/types";
import { themeInfo, galleryPhotos } from "@/themes/info";
import { JustifiedGallery } from "@/components/JustifiedGallery";
import { ThemeDropdown } from "@/components/ThemeDropdown";
import { GuestBook } from "@/components/GuestBook";
import { GiftThanks } from "@/components/GiftThanks";


const CHAPTER_NUMS = ["01", "02", "03", "04", "05"] as const;

export function ModernTheme({ chapters, wedding, apiUrl, heroSrc, heroPosition }: FlexibleThemeProps) {
  const info = themeInfo(wedding, apiUrl, "demo-moderni");
  return (
    <div
      className="min-h-screen bg-[#111111] text-neutral-100"
      style={{ fontFamily: "var(--font-dm-sans)" }}
    >

      {/* ── NAV ──────────────────────────────────────────────────────────── */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#111111]/90 backdrop-blur-sm border-b border-neutral-800">
        <div className="max-w-6xl mx-auto px-5 py-3 flex items-center justify-between gap-4">
          <span className="text-lg font-light tracking-[0.15em] uppercase">
            {info.coupleNames}
          </span>
          {!info.live && <ThemeDropdown currentThemeId="moderni" variant="dark" />}
        </div>
      </nav>

      {/* ── HERO ─────────────────────────────────────────────────────────── */}
      <div className="relative h-screen w-full overflow-hidden">
        <Image
          src={heroSrc ?? "/redlichovi/Redlichovi-02603.jpg"}
          alt="Hero photo"
          fill
          className="object-cover brightness-50"
          priority
          sizes="100vw"
          style={{ objectPosition: heroSrc ? heroPosition ?? "50% 40%" : "50% 30%" }}
        />
        <div className="absolute inset-0 flex flex-col items-end justify-end px-8 md:px-16 pb-16 md:pb-24">
          <div className="text-right">
            <p className="text-xs tracking-[0.5em] uppercase text-amber-400 mb-4 animate-fadeIn">
              {info.date}
            </p>
            <h1
              className="text-7xl md:text-[10rem] lg:text-[13rem] font-bold leading-none tracking-tight text-white animate-fadeInUp"
              style={{ animationDelay: "0.2s" }}
            >
              {info.first.toUpperCase()}
            </h1>
            <h1
              className="text-7xl md:text-[10rem] lg:text-[13rem] font-bold leading-none tracking-tight text-white animate-fadeInUp"
              style={{ animationDelay: "0.4s" }}
            >
              &amp;
            </h1>
            <h1
              className="text-7xl md:text-[10rem] lg:text-[13rem] font-bold leading-none tracking-tight text-amber-400 animate-fadeInUp"
              style={{ animationDelay: "0.6s" }}
            >
              {info.second.toUpperCase()}
            </h1>
          </div>
        </div>
      </div>

      {/* ── CHAPTERS ─────────────────────────────────────────────────────── */}
      <div className="max-w-6xl mx-auto px-5 md:px-8 pt-20 pb-16">
        {chapters.map((chapter, idx) => (
          <section key={chapter.id} className={idx > 0 ? "mt-24" : ""}>

            <div className="mb-10 flex items-start gap-6">
              <span className="text-6xl md:text-8xl font-bold text-neutral-700 leading-none select-none tabular-nums">
                {CHAPTER_NUMS[idx] ?? String(idx + 1).padStart(2, "0")}
              </span>
              <div className="pt-3">
                <h2 className="text-2xl md:text-3xl font-light tracking-wide uppercase">
                  {chapter.title}
                </h2>
                {chapter.subtitle && (
                  <p className="text-xs tracking-[0.3em] text-amber-500 uppercase mt-1">
                    {chapter.subtitle}
                  </p>
                )}
              </div>
            </div>

            <JustifiedGallery
              photos={galleryPhotos(chapter.photos, info.live)}
              rowHeight={350}
              captionClass="text-white text-xs tracking-widest uppercase font-medium"
              gap="gap-3"
            />

          </section>
        ))}
      </div>

      {/* GIFT THANKS */}
      <div className="max-w-6xl mx-auto px-5 md:px-8 py-16">
        <div className="flex items-center gap-6 mb-8">
          <div className="h-px flex-1 bg-neutral-700" />
          <h2 className="text-xl font-light tracking-widest uppercase text-neutral-400">
            Poděkování za dary
          </h2>
          <div className="h-px flex-1 bg-neutral-700" />
        </div>
        <GiftThanks weddingId={info.weddingId} weddingSlug={info.weddingSlug} apiUrl={info.apiUrl} defaultText={info.thanksforgifts} accentColor="#fbbf24" textColor="#e5e5e5" />
      </div>

      <GuestBook weddingId={info.weddingId} apiUrl={info.apiUrl} variant="dark" accentColor="#fbbf24" cardsPerRow={4} />

      <div className="border-t border-neutral-800 mx-8" />

      {/* ── FOOTER ───────────────────────────────────────────────────────── */}
      <footer className="py-12 text-center">
        <p className="text-xs tracking-[0.5em] uppercase text-neutral-500 mb-3">
          {info.coupleNames} · {info.date}
        </p>
        <p className="text-xs tracking-[0.3em] uppercase text-neutral-700">
          {info.photographerUrl ? (
            <a href={`https://${info.photographerUrl.replace(/^https?:\/\//, "")}`} target="_blank" rel="noopener noreferrer" className="hover:underline">{info.photographer}</a>
          ) : info.photographer}
        </p>
      </footer>
    </div>
  );
}
