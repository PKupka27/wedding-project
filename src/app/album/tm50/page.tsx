import { TomasMisaLouka } from "@/components/themes/TomasMisaLouka";
import { chaptersT50 } from "@/data/tomasMisaPhotos";

export const metadata = { title: "Tomáš & Míša — Louka (50 fotek)", robots: "noindex" };

export default function Tm50Page() {
  return <TomasMisaLouka chapters={chaptersT50} apiUrl={process.env.NEXT_PUBLIC_API_URL} />;
}
