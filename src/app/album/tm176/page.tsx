import { TomasMisaSvetlo } from "@/components/themes/TomasMisaSvetlo";
import { chaptersT176 } from "@/data/tomasMisaPhotos";

export const metadata = { title: "Tomáš & Míša — Světlo (176 fotek)", robots: { index: false, follow: false } };

/**
 * Interní ukázka (demo data, ne reálný pár). Neodkazuje se na ni a je noindex.
 * Bez apiUrl → vzkazník, dary i lajky jen v localStorage, nic se nezapisuje do produkční DB.
 */
export default function Tm176Page() {
  return <TomasMisaSvetlo chapters={chaptersT176} />;
}
