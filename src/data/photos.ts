export interface Photo {
  id: string;
  src: string;
  caption?: string;
  portrait?: boolean;       // true = tall 2:3, false/undefined = wide 3:2
  objectPosition?: string;  // focus point when cropped ("top", "center", "bottom")
}

export interface Chapter {
  id: string;
  title: string;
  subtitle?: string;
  photos: Photo[];
}

export const weddingInfo = {
  coupleNames: "Adam & Eva",
  bride: "Eva",
  groom: "Adam",
  date: "18. října 2025",
  siteTitle: "Naše svatba",
  tagline: "Náš nejkrásnější den",
  closingQuote: "Dnes, zítra a navždy.",
  photographer: "Tomáš Husák Photography",
} as const;

export const themeOptions = [
  { id: "klasicky",   label: "Klasický" },
  { id: "moderni",    label: "Moderní" },
  { id: "romanticke", label: "Romantické" },
  { id: "kniha",      label: "Kniha" },
] as const;

export type ThemeId = typeof themeOptions[number]["id"];

export const chapters: Chapter[] = [
  {
    id: "rano",
    title: "Ráno před obřadem",
    subtitle: "Každý detail se počítá",
    // 9 photos → 3 rows of 3
    photos: [
      { id: "9",  src: "/weddings/wedding-9.jpg",  caption: "Malé posílení před velkým dnem",        portrait: true,  objectPosition: "top" },
      { id: "10", src: "/weddings/wedding-10.jpg", caption: "Kamarád, který přijde uvázat motýlek",                   objectPosition: "center" },
      { id: "12", src: "/weddings/wedding-12.jpg", caption: "Poslední detail před oltářem",                           objectPosition: "center" },
      { id: "11", src: "/weddings/wedding-11.jpg",                                                    portrait: true,  objectPosition: "top" },
      { id: "16", src: "/weddings/wedding-16.jpg", caption: "Závojem zahalená — a svět se rozzářil", portrait: true,  objectPosition: "top" },
      { id: "22", src: "/weddings/wedding-22.jpg", caption: "Holky věděly, co přijde",                               objectPosition: "top" },
      { id: "20", src: "/weddings/wedding-20.jpg", caption: "Šampaňské ráno nevěsty",                 portrait: true,  objectPosition: "top" },
      { id: "15", src: "/weddings/wedding-15.jpg", caption: "Kvítek na srdci",                                        objectPosition: "center" },
      { id: "13", src: "/weddings/wedding-13.jpg", caption: "Na zdraví — a ať to vyjde!",                             objectPosition: "center" },
    ],
  },
  {
    id: "prsteny",
    title: "Symboly věčné lásky",
    subtitle: "Dva prsteny, jeden příběh",
    // 4 photos → row of 3 (land|portrait|land) + 1 full-width
    photos: [
      { id: "6", src: "/weddings/wedding-6.jpg", caption: "Bezpečně uloženy, než zazní to slovo",                   objectPosition: "center" },
      { id: "7", src: "/weddings/wedding-7.jpg", caption: "Jedno listí, dva prsteny",               portrait: true,  objectPosition: "center" },
      { id: "8", src: "/weddings/wedding-8.jpg", caption: "18. října 2025 — navždy",                                objectPosition: "center" },
      { id: "5", src: "/weddings/wedding-5.jpg", caption: "Podzimní příroda jako kulisa",                            objectPosition: "center" },
    ],
  },
  {
    id: "obrad",
    title: "Oddáni",
    subtitle: "Ano — a vše se změnilo",
    // 3 photos → 1 row: land | portrait | land
    photos: [
      { id: "3",  src: "/weddings/wedding-3.jpg",  caption: "Výbuch radosti — novomanželé Adamovi!",                objectPosition: "center" },
      { id: "25", src: "/weddings/wedding-25.jpg", caption: "Na nás a na vše krásné, co nás čeká",   portrait: true, objectPosition: "top" },
      { id: "24", src: "/weddings/wedding-24.jpg", caption: "Tatínek přivádí nevěstu",                portrait: true, objectPosition: "top" },
    ],
  },
  {
    id: "portrets",
    title: "Zlatá hodinka",
    subtitle: "Čas patřil jen nám dvěma",
    // 9 photos → 3 rows of 3; row 1 has portrait-2 on left
    photos: [
      { id: "2",  src: "/weddings/wedding-2.jpg",  caption: "Tichá chvíle jen pro nás",              portrait: true, objectPosition: "top" },
      { id: "4",  src: "/weddings/wedding-4.jpg",  caption: "Vstříc celému světu — spolu",                           objectPosition: "center" },
      { id: "28", src: "/weddings/wedding-28.jpg", caption: "Ten pohled říká víc než tisíc slov",                    objectPosition: "top" },
      { id: "30", src: "/weddings/wedding-30.jpg", caption: "Dvě stíny, jedna láska",                                objectPosition: "center" },
      { id: "33", src: "/weddings/wedding-33.jpg", caption: "Kouzelný podvečer v zahradě",                           objectPosition: "center" },
      { id: "35", src: "/weddings/wedding-35.jpg", caption: "Zlatá hodinka v zlaté trávě",                           objectPosition: "center" },
      { id: "1",  src: "/weddings/wedding-1.jpg",  caption: "Tenhle západ slunce patřil jen nám",                   objectPosition: "center" },
      { id: "38", src: "/weddings/wedding-38.jpg", caption: "Naše cesta — společně do neznáma",                     objectPosition: "center" },
      { id: "40", src: "/weddings/wedding-40.jpg", caption: "Do konce světa a zase zpátky",                          objectPosition: "center" },
    ],
  },
  {
    id: "vecer",
    title: "Večer plný tance",
    subtitle: "Jen my dva a hudba",
    // 3 photos → 1 row: land | portrait | land
    photos: [
      { id: "42", src: "/weddings/wedding-42.jpg", caption: "První tanec — a nezapomenout dýchat",                  objectPosition: "center" },
      { id: "44", src: "/weddings/wedding-44.jpg", caption: "Pod světýlky, spolu navždy",             portrait: true, objectPosition: "top" },
      { id: "43", src: "/weddings/wedding-43.jpg", caption: "Prskavky a úsměvy — na věky",                           objectPosition: "center" },
    ],
  },
];
