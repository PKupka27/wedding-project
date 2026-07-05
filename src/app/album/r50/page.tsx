import { chaptersR50 } from "@/data/redlichoviPhotos";
import { RedlichoviClassic } from "@/components/themes/RedlichoviClassic";

export const metadata = {
  title: "Petr & Bára · Klasický styl · 50 fotografií",
};

export default function R50Page() {
  return <RedlichoviClassic chapters={chaptersR50} />;
}
