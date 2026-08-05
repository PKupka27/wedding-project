import { TomasMisaLouka } from "@/components/themes/TomasMisaLouka";
import { chaptersT100 } from "@/data/tomasMisaPhotos";

export const metadata = { title: "Tomáš & Míša — Louka", robots: "noindex" };

export default function Tm50Page() {
  return <TomasMisaLouka chapters={chaptersT100} apiUrl={process.env.NEXT_PUBLIC_API_URL} />;
}
