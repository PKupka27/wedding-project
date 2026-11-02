import type { Metadata } from "next";
import QRCode from "qrcode";
import { adminFetch } from "../actions";
import type { AdminInvitation } from "@/lib/invitations";
import { PrintButton } from "@/components/sprava/PrintButton";

export const metadata: Metadata = { title: "QR kódy pozvánek", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

/** Tisková stránka: QR kód + oslovení pro každou pozvánku, A4 po 8 kusech (2 × 4), k rozstříhání. */
export default async function QrPrintPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const r = await adminFetch(slug, "/invitations").catch(() => null);
  if (!r || !r.ok) {
    return <p className="p-10 text-center text-stone-600">Přihlaste se prosím nejdřív ve <a className="underline" href={`/${slug}/sprava`}>správě</a>.</p>;
  }
  const items: AdminInvitation[] = await r.json();
  const codes = await Promise.all(items.map(async (i) => ({
    i, svg: await QRCode.toString(i.url, { type: "svg", margin: 1, errorCorrectionLevel: "M" }),
  })));
  return (
    <main className="bg-white p-6 print:p-0">
      <style>{"@page { size: A4; margin: 10mm } @media print { .no-print { display: none } }"}</style>
      <div className="no-print mb-6 flex flex-wrap items-center gap-4">
        <a href={`/${slug}/sprava?tab=pozvanky`} className="text-sm underline">← Zpět do správy</a>
        <PrintButton />
        <p className="text-sm text-stone-500">{items.length} pozvánek. Na jednu stránku A4 se vejde 8.</p>
      </div>
      {items.length === 0 && <p className="text-stone-500">Zatím žádné pozvánky.</p>}
      <div className="grid grid-cols-2 gap-0">
        {codes.map(({ i, svg }) => (
          <div key={i.id} className="flex break-inside-avoid flex-col items-center justify-center border border-dashed border-stone-300 p-4 text-center" style={{ height: "68mm" }}>
            <div className="h-[40mm] w-[40mm]" dangerouslySetInnerHTML={{ __html: svg }} />
            <p className="mt-2 text-base text-stone-800" style={{ fontFamily: "'Cormorant Garamond', serif", fontStyle: "italic" }}>{i.addressee}</p>
            <p className="text-[10px] text-stone-500">Naskenujte a potvrďte účast</p>
          </div>
        ))}
      </div>
    </main>
  );
}
