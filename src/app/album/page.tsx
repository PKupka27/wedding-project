import { timelineChapters, editorialChapters, wishesChapters } from "@/data/albumPhotos";
import { TimelineTheme }    from "@/components/themes/TimelineTheme";
import { EditorialTheme }   from "@/components/themes/EditorialTheme";
import { WishesTheme }      from "@/components/themes/WishesTheme";
import { WishCardsTheme }   from "@/components/themes/WishCardsTheme";

type Props = {
  searchParams: Promise<{ styl?: string }>;
};

export default async function Album({ searchParams }: Props) {
  const params = await searchParams;
  const styl = params.styl ?? "casova-osa";

  if (styl === "editorial")   return <EditorialTheme   chapters={editorialChapters} />;
  if (styl === "prani")       return <WishesTheme      chapters={wishesChapters} />;
  if (styl === "prani-karty") return <WishCardsTheme   chapters={wishesChapters} />;
  return <TimelineTheme chapters={timelineChapters} />;
}
