import { chaptersR200 } from "@/data/redlichoviPhotos";
import { RedlichoviEditorial } from "@/components/themes/RedlichoviEditorial";

export const metadata = {
  title: "Petr & Bára · Editorial · 200 fotografií",
};

export default function R200Page() {
  return <RedlichoviEditorial chapters={chaptersR200} />;
}
