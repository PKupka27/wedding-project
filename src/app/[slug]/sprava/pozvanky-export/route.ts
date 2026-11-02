import { adminFetch } from "../actions";

/** CSV s pozvánkami a odpověďmi (edit token z httpOnly cookie, BE /admin/invitations/export.csv). */
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const res = await adminFetch(slug, "/invitations/export.csv", { headers: { Accept: "text/csv" } });
  if (!res.ok) return new Response("Přihlaste se prosím znovu PINem.", { status: res.status === 401 ? 401 : 502 });
  return new Response(await res.arrayBuffer(), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="pozvanky-${slug.replace(/[^a-z0-9-]/gi, "")}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
