/* eslint-disable @next/next/no-img-element */
import type { ReactNode } from "react";
import type { InvitationTemplate } from "./templates";

export type InvitationCardData = {
  addressee: string;
  partner1Name: string;
  partner2Name: string;
  /** naformátované datum, např. „2. října 2027“ */
  date: string;
  invitationText?: string | null;
  time?: string | null;
  place?: string | null;
  address?: string | null;
  mapUrl?: string | null;
};

const DEFAULT_TEXT = "Budeme moc rádi, když tenhle den strávíte s námi.";

/**
 * Pozvánka v jedné z šablon. Mobil první: jeden sloupec, max. šířka ~34 rem.
 * children = místo pro odpověď (RSVP formulář), footer = odkaz na informace pro hosty.
 */
export function InvitationCard({ t: base, d, children, footer, compact = false, photoUrl }: {
  t: InvitationTemplate; d: InvitationCardData; children?: ReactNode; footer?: ReactNode; compact?: boolean;
  /** vlastní titulní fotka páru; null = ukázková fotka šablony */
  photoUrl?: string | null;
}) {
  const t = photoUrl && base.photo ? { ...base, photo: photoUrl } : base;
  const names = (
    <h1 className={`leading-[1.05] ${compact ? "text-3xl" : "text-[2.6rem] sm:text-6xl"} ${t.uppercaseNames ? "uppercase tracking-[0.12em]" : ""}`}
      style={{ fontFamily: t.heading, fontStyle: t.italic ? "italic" : "normal", fontWeight: t.uppercaseNames ? 500 : 400, color: t.text }}>
      {d.partner1Name}
      <span className="mx-2 inline-block align-middle text-[0.6em]" style={{ color: t.accent }}>&amp;</span>
      {d.partner2Name}
    </h1>
  );

  const body = (
    <div className={`text-center ${compact ? "px-5 py-7" : "px-6 py-10 sm:px-10 sm:py-12"}`} style={{ fontFamily: t.body, color: t.text }}>
      <p className="text-[11px] uppercase tracking-[0.32em]" style={{ color: t.muted }}>Pozvánka pro</p>
      <p className={`mt-2 ${compact ? "text-lg" : "text-2xl"}`} style={{ fontFamily: t.heading, fontStyle: t.italic ? "italic" : "normal" }}>
        {d.addressee}
      </p>
      <Divider color={t.accent} />
      <p className="mb-4 text-sm" style={{ color: t.muted }}>Bereme se a chceme vás u toho mít</p>
      {t.layout !== "fullbleed" && names}
      {d.date && (
        <p className={`mt-5 ${compact ? "text-sm" : "text-base"} tracking-[0.18em]`} style={{ color: t.text }}>{d.date}</p>
      )}
      {(d.time || d.place) && (
        <p className="mt-2 text-sm leading-relaxed" style={{ color: t.muted }}>
          {d.time && <>v {d.time}</>}{d.time && d.place && " · "}{d.place}
          {d.address && <><br />{d.address}</>}
        </p>
      )}
      {d.mapUrl && !compact && (
        <a href={d.mapUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-sm underline underline-offset-4" style={{ color: t.accent }}>
          Ukázat na mapě
        </a>
      )}
      <p className={`mx-auto mt-6 max-w-md whitespace-pre-line leading-relaxed ${compact ? "text-sm" : "text-[1.05rem]"}`} style={{ color: t.text }}>
        {d.invitationText || DEFAULT_TEXT}
      </p>
      {children && <div className="mt-8 text-left">{children}</div>}
      {footer && <div className="mt-8">{footer}</div>}
    </div>
  );

  const photo = (cls: string, style?: React.CSSProperties) =>
    t.photo ? <img src={t.photo} alt="" className={cls} style={{ objectFit: "cover", ...style }} loading="eager" /> : null;

  const cardStyle = { background: t.card };
  const wrap = (inner: ReactNode, extra = "") => (
    <div className={`min-h-[100svh] w-full ${compact ? "p-3" : "px-3 py-6 sm:py-12"}`} style={{ background: t.bg }}>
      <article className={`mx-auto w-full max-w-[34rem] overflow-hidden ${extra}`} style={cardStyle}>{inner}</article>
    </div>
  );

  switch (t.layout) {
    case "fullbleed":
      return (
        <div className="min-h-[100svh] w-full" style={{ background: t.bg }}>
          <div className={`relative w-full overflow-hidden ${compact ? "h-56" : "h-[72svh]"}`}>
            {photo("absolute inset-0 h-full w-full")}
            <div className="absolute inset-0" style={{ background: `linear-gradient(to bottom, transparent 35%, ${t.bg} 100%)` }} />
            <div className="absolute inset-x-0 bottom-0 px-6 pb-6 text-center">{names}</div>
          </div>
          <article className="mx-auto w-full max-w-[34rem]">{body}</article>
        </div>
      );
    case "arch":
      return wrap(<>
        <div className={`mx-auto ${compact ? "mt-5 w-32" : "mt-8 w-56 sm:w-64"} overflow-hidden rounded-t-full`} style={{ aspectRatio: "3 / 4" }}>
          {photo("h-full w-full", { objectPosition: "top" })}
        </div>
        {body}
      </>, "rounded-3xl shadow-sm");
    case "framed":
      return wrap(<>
        <div className={compact ? "p-3" : "p-4 sm:p-5"}>
          <div className="overflow-hidden border-[6px]" style={{ borderColor: t.bg, aspectRatio: "3 / 2" }}>{photo("h-full w-full")}</div>
        </div>
        {body}
      </>, "rounded-md shadow-sm");
    case "round":
      return wrap(<>
        <div className={`mx-auto ${compact ? "mt-5 h-28 w-28" : "mt-10 h-48 w-48"} overflow-hidden rounded-full border-4`} style={{ borderColor: t.accent }}>
          {photo("h-full w-full", { objectPosition: "top" })}
        </div>
        {body}
      </>, "rounded-[2rem] shadow-sm");
    case "split":
      return wrap(<>
        <div className="overflow-hidden" style={{ aspectRatio: compact ? "2 / 1" : "4 / 3" }}>{photo("h-full w-full")}</div>
        <div className="h-1.5" style={{ background: t.accent }} />
        {body}
      </>, "shadow-sm");
    case "polaroid":
      return wrap(<>
        <div className={compact ? "px-6 pt-6" : "px-8 pt-10"}>
          <figure className="mx-auto -rotate-2 bg-white p-3 pb-10 shadow-md" style={{ maxWidth: compact ? 200 : 340 }}>
            <div className="overflow-hidden" style={{ aspectRatio: "3 / 2" }}>{photo("h-full w-full")}</div>
            <figcaption className="mt-3 text-center text-lg" style={{ fontFamily: "'Cormorant Garamond', serif", fontStyle: "italic", color: t.muted }}>
              {d.date}
            </figcaption>
          </figure>
        </div>
        {body}
      </>, "rounded-sm shadow");
    case "monogram":
      return wrap(
        <div className={compact ? "m-2 border p-1" : "m-3 border p-1.5"} style={{ borderColor: t.accent }}>
          <div className="border" style={{ borderColor: t.accent }}>
            <div className={`mx-auto ${compact ? "mt-6 h-14 w-14 text-xl" : "mt-10 h-20 w-20 text-3xl"} flex items-center justify-center rounded-full border`}
              style={{ borderColor: t.accent, color: t.accent, fontFamily: t.heading }}>
              {d.partner1Name.charAt(0)}<span className="mx-0.5 text-[0.6em]">&amp;</span>{d.partner2Name.charAt(0)}
            </div>
            {body}
          </div>
        </div>, "shadow-sm");
    case "bottom":
      return wrap(<>
        {body}
        <div className="overflow-hidden" style={{ aspectRatio: "3 / 2" }}>{photo("h-full w-full")}</div>
      </>, "rounded-2xl shadow-sm");
    case "type":
    default:
      return wrap(<div className={compact ? "pt-4" : "pt-10"}>
        <div className="mx-auto h-px w-16" style={{ background: t.accent }} />
        {body}
      </div>);
  }
}

function Divider({ color }: { color: string }) {
  return (
    <div className="my-6 flex items-center justify-center gap-3" aria-hidden>
      <span className="h-px w-10" style={{ background: color, opacity: 0.6 }} />
      <span className="h-1.5 w-1.5 rotate-45" style={{ background: color }} />
      <span className="h-px w-10" style={{ background: color, opacity: 0.6 }} />
    </div>
  );
}
