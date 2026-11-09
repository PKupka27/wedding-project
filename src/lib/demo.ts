/**
 * Ukázková (smyšlená) data pro veřejné ukázky webu pro hosty a pozvánky.
 * Nic se neukládá do databáze ani neposílá na BE – stránky /web-ukazka a /web-ukazka/pozvanka jsou čistě statické.
 */
import type { MealOption, SiteView } from "@/lib/invitations";

export const DEMO_MEALS: MealOption[] = [
  { id: "svickova", label: "Svíčková na smetaně", description: "s houskovým knedlíkem a brusinkami" },
  { id: "losos", label: "Pečený losos", description: "s bylinkovým bramborem a zeleninou" },
  { id: "veg", label: "Rizoto s hříbky", description: "vegetariánská varianta" },
];

export const DEMO_SITE: SiteView = {
  slug: "web-ukazka",
  partner1Name: "Klára",
  partner2Name: "Ondřej",
  weddingDate: "2027-09-18",
  published: true,
  headline: "Bereme se a slavíme s vámi",
  intro: "Tady najdete všechno, co budete potřebovat: kdy a kam přijet, kde se vyspat a co si vzít na sebe. Těšíme se na vás!",
  invitationText: "Budeme moc rádi, když tenhle den strávíte s námi. Odpovězte nám prosím do konce července.",
  invitationTemplateId: "svetlo",
  rsvpDeadline: "2027-07-31",
  program: [
    { time: "13:30", title: "Příjezd hostů a welcome drink", place: "Statek Pod Lipami", address: "Lipová 12, Malá Lhota (smyšlená adresa)", note: "Parkování přímo u statku." },
    { time: "14:00", title: "Obřad", place: "Zahrada statku", note: "Za deště se obřad přesune do stodoly." },
    { time: "15:00", title: "Focení a gratulace" },
    { time: "16:00", title: "Svatební hostina", place: "Stodola" },
    { time: "20:00", title: "První tanec a večerní zábava", note: "Hraje kapela, pak DJ do rána." },
  ],
  infoBlocks: [
    { type: "ACCOMMODATION", title: "Ubytování", text: "Pro hosty máme zamluvené pokoje přímo na statku (40 lůžek). Stačí nám napsat, kolik vás bude. Snídaně je v ceně." },
    { type: "TRANSPORT", title: "Doprava", text: "Z Prahy je to zhruba hodina autem. Ve 12:30 jede od nádraží v Malé Lhotě svatební autobus, ve 2:00 a v 6:00 zase zpět." },
    { type: "DRESSCODE", title: "Dress code", text: "Letní elegance. Obřad je na trávě, takže dámy ocení nižší podpatky." },
    { type: "GIFTS", title: "Dary", text: "Největší dar je, že přijedete. Pokud nás přesto chcete potěšit, budeme rádi za příspěvek na svatební cestu." },
  ],
  contacts: [
    { name: "Jana", role: "svědkyně", phone: "+420 600 000 001" },
    { name: "Martin", role: "svědek", phone: "+420 600 000 002" },
  ],
  weddingId: "demo",
  siteUrl: "https://dneszitranavzdy.cz/web-ukazka",
  mealOptions: DEMO_MEALS,
  coverUrl: null,
};

export const DEMO_INVITATION = {
  addressee: "Honza s rodinou",
  maxPeople: 3,
};

/** Smyšlená přání hostů pro ukázku sekce „Přání“. */
export const DEMO_WISHES = [
  { author: "Babička Věra", text: "Ať vám to spolu klape jako doteď. Moc se těším!" },
  { author: "Honza s rodinou", text: "Přijedeme všichni tři, děti už vybírají šaty a motýlka." },
];
