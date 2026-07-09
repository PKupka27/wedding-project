import { chapters } from "@/data/photos";
import { timelineChapters, editorialChapters, wishesChapters } from "@/data/albumPhotos";
import { ClassicTheme } from "@/components/themes/ClassicTheme";
import { ModernTheme } from "@/components/themes/ModernTheme";
import { RomanticTheme } from "@/components/themes/RomanticTheme";
import { BookTheme } from "@/components/themes/BookTheme";
import { TimelineTheme } from "@/components/themes/TimelineTheme";
import { EditorialTheme } from "@/components/themes/EditorialTheme";
import { WishesTheme } from "@/components/themes/WishesTheme";
import { WishCardsTheme } from "@/components/themes/WishCardsTheme";
import { LandingPage } from "@/components/LandingPage";

type Props = {
  searchParams: Promise<{ theme?: string }>;
};

export default async function Home({ searchParams }: Props) {
  const params = await searchParams;
  const theme = params.theme;

  if (theme === "klasicky")    return <ClassicTheme chapters={chapters} />;
  if (theme === "moderni")     return <ModernTheme chapters={chapters} />;
  if (theme === "romanticke")  return <RomanticTheme chapters={chapters} />;
  if (theme === "kniha")       return <BookTheme chapters={chapters} />;
  if (theme === "casova-osa")  return <TimelineTheme chapters={timelineChapters} />;
  if (theme === "editorial")   return <EditorialTheme chapters={editorialChapters} />;
  if (theme === "prani")       return <WishesTheme chapters={wishesChapters} />;
  if (theme === "prani-karty") return <WishCardsTheme chapters={wishesChapters} />;
  return <LandingPage />;
}
