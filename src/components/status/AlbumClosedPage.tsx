interface Props { coupleNames: string; date: string }

/** Album po skončení hostingu (LOCKED). Obsah ani fotky se nevydávají. */
export function AlbumClosedPage({ coupleNames, date }: Props) {
  return (
    <main className="flex min-h-[100svh] items-center justify-center px-6 py-16 text-center"
      style={{ background: "radial-gradient(ellipse at top, #fbf7f0 0%, #f1e9dc 60%, #e9dfcf 100%)" }}>
      <div className="max-w-md">
        <p className="mb-6 text-[11px] uppercase tracking-[0.35em] text-stone-500">Svatební album</p>
        <h1 className="text-4xl text-stone-800" style={{ fontFamily: "'Cormorant Garamond', serif", fontStyle: "italic", fontWeight: 300 }}>
          {coupleNames}
        </h1>
        {date && <p className="mt-3 text-sm tracking-[0.2em] text-stone-600">{date}</p>}
        <div className="mx-auto my-8 h-px w-12 bg-stone-400/60" aria-hidden />
        <p className="leading-relaxed text-stone-700">Toto album je momentálně uzamčené.</p>
        <p className="mt-2 text-sm text-stone-500">
          Jste novomanželé? Napište nám na{" "}
          <a className="underline" href="mailto:info@dneszitranavzdy.cz">info@dneszitranavzdy.cz</a> a album rádi obnovíme.
        </p>
      </div>
    </main>
  );
}
