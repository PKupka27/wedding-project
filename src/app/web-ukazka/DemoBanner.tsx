/** Pruh „ukázka“ nad ukázkovými stránkami – aby bylo jasné, že jde o smyšlená data. */
export function DemoBanner({ children }: { children?: React.ReactNode }) {
  return (
    <div className="sticky top-0 z-50 bg-stone-900 px-4 py-2 text-center text-xs text-white sm:text-sm">
      <strong className="font-semibold">Ukázka</strong> se smyšlenými údaji. Takhle může vypadat váš web pro hosty a pozvánky.{" "}
      {children}
      <a href="https://dneszitranavzdy.cz/digitalni-svatebni-pozvanka" className="underline underline-offset-4">Více o službě</a>
      {" · "}
      <a href="https://dneszitranavzdy.cz/navod" className="underline underline-offset-4">Návod</a>
    </div>
  );
}
