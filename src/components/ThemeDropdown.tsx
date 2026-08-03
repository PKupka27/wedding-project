"use client";

import { useRouter } from "next/navigation";

const ALL_THEMES = [
  { id: "tm-svetlo",   label: "Světlo (176)" },
  { id: "tm-zlato",    label: "Zlato (100)" },
  { id: "tm-louka",    label: "Louka (50)" },
  { id: "klasicky",    label: "Klasický" },
  { id: "moderni",     label: "Moderní" },
  { id: "romanticke",  label: "Romantické" },
  { id: "kniha",       label: "Kniha" },
  { id: "kniha-2",     label: "Kniha 2" },
  { id: "kniha-3",     label: "Kniha 3" },
  { id: "casova-osa",  label: "Časová osa" },
  { id: "casova-osa-2", label: "Časová osa 2" },
  { id: "casova-osa-3", label: "Časová osa 3" },
  { id: "editorial",   label: "Editorial" },
  { id: "prani",       label: "Přání" },
  { id: "hostovnicek", label: "Hostovníček" },
] as const;

interface Props {
  currentThemeId: string;
  /** "dark" for dark-background navs, "light" (default) for light navs */
  variant?: "dark" | "light";
}

export function ThemeDropdown({ currentThemeId, variant = "light" }: Props) {
  const router = useRouter();

  const isDark = variant === "dark";

  return (
    <div className="relative inline-flex items-center" style={{ fontFamily: "var(--font-lato)" }}>
      <select
        value={currentThemeId}
        onChange={(e) => router.push(`/album?t=${e.target.value}`)}
        className={[
          "appearance-none cursor-pointer rounded-sm text-xs tracking-wider",
          "pl-3 pr-7 py-1.5 border outline-none transition-colors",
          isDark
            ? "bg-stone-800 border-stone-600 text-stone-300 hover:border-stone-400 focus:border-amber-500"
            : "bg-transparent border-stone-300/60 text-stone-600 hover:border-stone-500 focus:border-amber-500",
        ].join(" ")}
      >
        {ALL_THEMES.map((t) => (
          <option key={t.id} value={t.id} className="bg-white text-stone-800">
            {t.label}
          </option>
        ))}
      </select>
      {/* Chevron */}
      <svg
        className={`absolute right-2 w-3 h-3 pointer-events-none ${isDark ? "text-stone-400" : "text-stone-500"}`}
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
      </svg>
    </div>
  );
}
