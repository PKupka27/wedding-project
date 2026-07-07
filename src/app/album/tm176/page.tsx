import { TomasMisaSvetlo } from "@/components/themes/TomasMisaSvetlo";
import { chaptersT176 } from "@/data/tomasMisaPhotos";

export const metadata = { title: "Tomáš & Míša — Světlo (176 fotek)", robots: "noindex" };

export default function Tm176Page() {
  return <TomasMisaSvetlo chapters={chaptersT176} apiUrl={process.env.NEXT_PUBLIC_API_URL} />;
}
