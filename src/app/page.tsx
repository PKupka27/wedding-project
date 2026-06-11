import { chapters } from "@/data/photos";
import { ClassicTheme } from "@/components/themes/ClassicTheme";
import { ModernTheme } from "@/components/themes/ModernTheme";
import { RomanticTheme } from "@/components/themes/RomanticTheme";

type Props = {
  searchParams: Promise<{ theme?: string }>;
};

export default async function Home({ searchParams }: Props) {
  const params = await searchParams;
  const theme = params.theme ?? "klasicky";

  if (theme === "moderni") return <ModernTheme chapters={chapters} />;
  if (theme === "romanticke") return <RomanticTheme chapters={chapters} />;
  return <ClassicTheme chapters={chapters} />;
}
