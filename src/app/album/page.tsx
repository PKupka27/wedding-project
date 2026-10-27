import { chapters } from "@/data/photos";
import { timelineChapters, editorialChapters, wishesChapters } from "@/data/albumPhotos";
import { chaptersT176, chaptersT100, chaptersT50 } from "@/data/tomasMisaPhotos";
import { ClassicTheme }      from "@/components/themes/ClassicTheme";
import { ModernTheme }       from "@/components/themes/ModernTheme";
import { RomanticTheme }     from "@/components/themes/RomanticTheme";
import { BookTheme }         from "@/components/themes/BookTheme";
import { BookTheme2 }        from "@/components/themes/BookTheme2";
import { BookTheme3 }        from "@/components/themes/BookTheme3";
import { TimelineTheme }     from "@/components/themes/TimelineTheme";
import { TimelineTheme2 }    from "@/components/themes/TimelineTheme2";
import { TimelineTheme3 }    from "@/components/themes/TimelineTheme3";
import { EditorialTheme }    from "@/components/themes/EditorialTheme";
import { WishesTheme }       from "@/components/themes/WishesTheme";
import { WishCardsTheme }    from "@/components/themes/WishCardsTheme";
import { TomasMisaSvetlo }   from "@/components/themes/TomasMisaSvetlo";
import { TomasMisaZlato }    from "@/components/themes/TomasMisaZlato";
import { TomasMisaLouka }    from "@/components/themes/TomasMisaLouka";
import { DemoOrderCta }      from "@/components/DemoOrderCta";
import { DEFAULT_TEMPLATE, isTemplateId } from "@/themes/catalog";

type Props = {
  searchParams: Promise<{ t?: string }>;
};

export default async function AlbumPage({ searchParams }: Props) {
  const { t = "tm-svetlo" } = await searchParams;

  let theme: React.ReactNode;
  switch (t) {
    case "tm-svetlo":   theme = <TomasMisaSvetlo chapters={chaptersT176} />; break;
    case "tm-zlato":    theme = <TomasMisaZlato  chapters={chaptersT100} />; break;
    case "tm-louka":    theme = <TomasMisaLouka  chapters={chaptersT50}  />; break;
    case "klasicky":    theme = <ClassicTheme    chapters={chapters} />; break;
    case "moderni":     theme = <ModernTheme     chapters={chapters} />; break;
    case "romanticke":  theme = <RomanticTheme   chapters={chapters} />; break;
    case "kniha":       theme = <BookTheme       chapters={chapters} />; break;
    case "kniha-2":     theme = <BookTheme2      chapters={chapters} />; break;
    case "kniha-3":     theme = <BookTheme3      chapters={chapters} />; break;
    case "casova-osa":  theme = <TimelineTheme   chapters={timelineChapters} />; break;
    case "casova-osa-2": theme = <TimelineTheme2 chapters={timelineChapters} />; break;
    case "casova-osa-3": theme = <TimelineTheme3 chapters={timelineChapters} />; break;
    case "editorial":   theme = <EditorialTheme  chapters={editorialChapters} />; break;
    case "prani":       theme = <WishesTheme     chapters={wishesChapters} />; break;
    case "hostovnicek": theme = <WishCardsTheme  chapters={wishesChapters} />; break;
    default:            theme = <TomasMisaSvetlo chapters={chaptersT176} />;
  }

  return (
    <>
      {theme}
      <DemoOrderCta templateId={isTemplateId(t) ? t : DEFAULT_TEMPLATE} />
    </>
  );
}
