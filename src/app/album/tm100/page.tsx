import { TomasMisaZlato } from "@/components/themes/TomasMisaZlato";
import { chaptersT100 } from "@/data/tomasMisaPhotos";

export const metadata = { title: "Tomáš & Míša — Zlato (100 fotek)", robots: "noindex" };

export default function Tm100Page() {
  return <TomasMisaZlato chapters={chaptersT100} apiUrl={process.env.NEXT_PUBLIC_API_URL} />;
}
