import { TomasMisaLouka } from "@/components/themes/TomasMisaLouka";
import { chaptersT100 } from "@/data/tomasMisaPhotos";

export const metadata = { title: "Tomáš & Míša — Louka", robots: { index: false, follow: false } };

/**
 * Interní ukázka (demo data, ne reálný pár). Neodkazuje se na ni a je noindex.
 * Bez apiUrl → vzkazník, dary i lajky jen v localStorage, nic se nezapisuje do produkční DB.
 */
export default function Tm50Page() {
  return <TomasMisaLouka chapters={chaptersT100} />;
}
