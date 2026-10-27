import { chaptersR100 } from "@/data/redlichoviPhotos";
import { RedlichoviTimeline } from "@/components/themes/RedlichoviTimeline";
import { DemoOrderCta } from "@/components/DemoOrderCta";

export const metadata = {
  title: "Petr & Bára · Časová osa · 100 fotografií",
};

export default function R100Page() {
  return (
    <>
      <RedlichoviTimeline chapters={chaptersR100} />
      <DemoOrderCta templateId="redlichovi-casova-osa" />
    </>
  );
}
