import { redirect } from "next/navigation";

/** Starý prototyp editoru (demo data, ukládal do /config, které album nečte) nahradil editor rámečků v /sprava. */
export default async function EditRedirect({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  redirect(`/${encodeURIComponent(slug)}/sprava?tab=ramecky`);
}
