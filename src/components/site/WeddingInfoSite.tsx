import type { ReactNode } from "react";
import { INFO_TYPES, type SiteView } from "@/lib/invitations";
import { resolveInvitationTemplate } from "@/components/invitation/templates";
import { formatWeddingDate } from "@/types/wedding";

/**
 * Přípravný web pro hosty: program s časy a místy, ubytování, doprava, parkování, dress code, kontakty.
 * Barvy a písmo bere ze šablony pozvánek, aby pozvánka a web k sobě ladily.
 * after = vzkazník (GuestBook), back = odkaz zpět na osobní pozvánku.
 */
export function WeddingInfoSite({ site, after, back }: { site: SiteView; after?: ReactNode; back?: ReactNode }) {
  const t = resolveInvitationTemplate(site.invitationTemplateId);
  // tmavé šablony mají světlý text; sekce kreslíme na kartě šablony
  const date = formatWeddingDate(site.weddingDate ?? undefined);
  const heading = { fontFamily: t.heading, fontStyle: t.italic ? "italic" : "normal" } as const;
  const info = site.infoBlocks ?? [];
  const nav = [
    site.program?.length ? { id: "program", label: "Program" } : null,
    info.length ? { id: "informace", label: "Informace" } : null,
    site.contacts?.length ? { id: "kontakty", label: "Kontakty" } : null,
    after ? { id: "vzkazy", label: "Přání" } : null,
  ].filter(Boolean) as { id: string; label: string }[];

  return (
    <main className="min-h-[100svh]" style={{ background: t.bg, color: t.text, fontFamily: t.body }}>
      <header className="px-6 pb-10 pt-16 text-center sm:pt-24">
        {back && <div className="mb-8 text-sm">{back}</div>}
        <p className="text-[11px] uppercase tracking-[0.35em]" style={{ color: t.muted }}>Informace pro hosty</p>
        <h1 className="mt-4 text-4xl sm:text-6xl" style={{ ...heading, fontWeight: 400 }}>
          {site.partner1Name} <span style={{ color: t.accent }}>&amp;</span> {site.partner2Name}
        </h1>
        {date && <p className="mt-4 text-sm tracking-[0.2em]">{date}</p>}
        {site.headline && <p className="mx-auto mt-8 max-w-xl text-2xl" style={heading}>{site.headline}</p>}
        {site.intro && <p className="mx-auto mt-4 max-w-xl whitespace-pre-line leading-relaxed" style={{ color: t.text }}>{site.intro}</p>}
        {nav.length > 1 && (
          <nav aria-label="Sekce" className="mt-10 flex flex-wrap justify-center gap-2 text-sm">
            {nav.map((n) => (
              <a key={n.id} href={`#${n.id}`} className="rounded-full border px-4 py-1.5" style={{ borderColor: `${t.accent}88` }}>{n.label}</a>
            ))}
          </nav>
        )}
      </header>

      <div className="mx-auto max-w-2xl space-y-8 px-4 pb-16">
        {site.program?.length > 0 && (
          <section id="program" className="rounded-3xl p-6 sm:p-10" style={{ background: t.card }}>
            <h2 className="mb-8 text-center text-3xl" style={heading}>Program</h2>
            <ol className="relative space-y-8 border-l pl-6" style={{ borderColor: `${t.accent}66` }}>
              {site.program.map((p, i) => (
                <li key={i} className="relative">
                  <span className="absolute -left-[1.95rem] top-1.5 h-3 w-3 rounded-full" style={{ background: t.accent }} aria-hidden />
                  {p.time && <p className="text-sm font-semibold tracking-wider" style={{ color: t.accent }}>{p.time}</p>}
                  <p className="text-lg" style={heading}>{p.title}</p>
                  {(p.place || p.address) && (
                    <p className="mt-1 text-sm" style={{ color: t.muted }}>
                      {p.place}{p.place && p.address && ", "}{p.address}
                    </p>
                  )}
                  {p.note && <p className="mt-1 whitespace-pre-line text-sm">{p.note}</p>}
                  {p.mapUrl && (
                    <a href={p.mapUrl} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-sm underline underline-offset-4" style={{ color: t.accent }}>
                      Mapa a navigace
                    </a>
                  )}
                </li>
              ))}
            </ol>
          </section>
        )}

        {info.length > 0 && (
          <section id="informace" className="space-y-4">
            <h2 className="text-center text-3xl" style={heading}>Praktické informace</h2>
            {info.map((b, i) => {
              const type = INFO_TYPES.find((x) => x.id === b.type) ?? INFO_TYPES[INFO_TYPES.length - 1];
              return (
                <article key={i} className="rounded-3xl p-6" style={{ background: t.card }}>
                  <h3 className="flex items-center gap-2 text-xl" style={heading}>
                    <span aria-hidden className="text-base">{type.icon}</span>{b.title || type.label}
                  </h3>
                  {b.text && <p className="mt-2 whitespace-pre-line leading-relaxed">{b.text}</p>}
                  {b.url && (
                    <a href={b.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-sm underline underline-offset-4" style={{ color: t.accent }}>
                      Více informací
                    </a>
                  )}
                </article>
              );
            })}
          </section>
        )}

        {site.contacts?.length > 0 && (
          <section id="kontakty" className="rounded-3xl p-6 text-center" style={{ background: t.card }}>
            <h2 className="mb-4 text-3xl" style={heading}>Kdyby něco</h2>
            <ul className="space-y-3">
              {site.contacts.map((c, i) => (
                <li key={i}>
                  <span className="font-medium">{c.name}</span>
                  {c.role && <span style={{ color: t.muted }}> · {c.role}</span>}
                  {c.phone && (
                    <> · <a href={`tel:${c.phone.replace(/\s+/g, "")}`} className="underline underline-offset-4" style={{ color: t.accent }}>{c.phone}</a></>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      {after && <div id="vzkazy">{after}</div>}
    </main>
  );
}
