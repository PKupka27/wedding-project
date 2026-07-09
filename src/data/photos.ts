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
  photographer: "Redlich Photography",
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
    photos: [
      { id: "r1",  src: "/redlichovi/Redlichovi-01689.jpg", portrait: true,  objectPosition: "top",    caption: "Ranní přípravy ženicha" },
      { id: "r2",  src: "/redlichovi/Redlichovi-01823.jpg",                  objectPosition: "center", caption: "Malé posílení před velkým dnem" },
      { id: "r3",  src: "/redlichovi/Redlichovi-01886.jpg",                  objectPosition: "center", caption: "Poslední úpravy před obřadem" },
      { id: "r4",  src: "/redlichovi/Redlichovi-01696.jpg", portrait: true,  objectPosition: "top",    caption: "Soustředění před velkým okamžikem" },
      { id: "r5",  src: "/redlichovi/Redlichovi-01717.jpg", portrait: true,  objectPosition: "top",    caption: "Závojem zahalená — a svět se rozzářil" },
      { id: "r6",  src: "/redlichovi/Redlichovi-01898.jpg",                  objectPosition: "top",    caption: "Holky věděly, co přijde" },
      { id: "r7",  src: "/redlichovi/Redlichovi-01726.jpg", portrait: true,  objectPosition: "top",    caption: "Elegance před oltářem" },
      { id: "r8",  src: "/redlichovi/Redlichovi-02034.jpg",                  objectPosition: "center", caption: "Kvítek na srdci" },
      { id: "r9",  src: "/redlichovi/Redlichovi-01746.jpg", portrait: true,  objectPosition: "top",    caption: "Kamarád, který přijde uvázat motýlek" },
      { id: "r10", src: "/redlichovi/Redlichovi-02148.jpg",                  objectPosition: "center", caption: "Na zdraví — a ať to vyjde!" },
      { id: "r11", src: "/redlichovi/Redlichovi-01771.jpg", portrait: true,  objectPosition: "top",    caption: "Šampaňské ráno nevěsty" },
      { id: "r12", src: "/redlichovi/Redlichovi-02418.jpg",                  objectPosition: "center", caption: "Poslední závan svobody" },
      { id: "r13", src: "/redlichovi/Redlichovi-01853.jpg", portrait: true,  objectPosition: "top",    caption: "V záři ranního světla" },
      { id: "r14", src: "/redlichovi/Redlichovi-01917.jpg", portrait: true,  objectPosition: "top",    caption: "Příprava na velký okamžik" },
      { id: "r15", src: "/redlichovi/Redlichovi-01997.jpg", portrait: true,  objectPosition: "top",    caption: "Přátelé jsou rodina, kterou si vybereme" },
      { id: "r16", src: "/redlichovi/Redlichovi-02068.jpg", portrait: true,  objectPosition: "top",    caption: "Úsměv, co říká vše" },
      { id: "r17", src: "/redlichovi/Redlichovi-02098.jpg", portrait: true,  objectPosition: "top",    caption: "V tichu před bouří" },
      { id: "r18", src: "/redlichovi/Redlichovi-02461.jpg",                  objectPosition: "center", caption: "Podzimní příroda jako kulisa" },
    ],
  },
  {
    id: "prsteny",
    title: "Symboly věčné lásky",
    subtitle: "Dva prsteny, jeden příběh",
    photos: [
      { id: "p1",  src: "/redlichovi/Redlichovi-02484.jpg", portrait: true,  objectPosition: "top",    caption: "Bezpečně uloženy, než zazní to slovo" },
      { id: "p2",  src: "/redlichovi/Redlichovi-02526.jpg",                  objectPosition: "center", caption: "Prsteny — symbol věčné lásky" },
      { id: "p3",  src: "/redlichovi/Redlichovi-02489.jpg", portrait: true,  objectPosition: "top",    caption: "Okamžik věčného slibu" },
      { id: "p4",  src: "/redlichovi/Redlichovi-02543.jpg",                  objectPosition: "center", caption: "18. října 2025 — navždy" },
      { id: "p5",  src: "/redlichovi/Redlichovi-02505.jpg", portrait: true,  objectPosition: "top",    caption: "Jedno srdce, dva prsteny" },
      { id: "p6",  src: "/redlichovi/Redlichovi-02567.jpg",                  objectPosition: "center", caption: "Příroda jako svědek" },
      { id: "p7",  src: "/redlichovi/Redlichovi-02520.jpg", portrait: true,  objectPosition: "top",    caption: "Krok ke spojenému životu" },
      { id: "p8",  src: "/redlichovi/Redlichovi-02578.jpg",                  objectPosition: "center", caption: "Detail, který vypráví příběh" },
    ],
  },
  {
    id: "obrad",
    title: "Oddáni",
    subtitle: "Ano — a vše se změnilo",
    photos: [
      { id: "o1",  src: "/redlichovi/Redlichovi-02603.jpg",                  objectPosition: "center", caption: "Výbuch radosti — novomanželé Adamovi!" },
      { id: "o2",  src: "/redlichovi/Redlichovi-02760.jpg", portrait: true,  objectPosition: "top",    caption: "Na nás a na vše krásné, co nás čeká" },
      { id: "o3",  src: "/redlichovi/Redlichovi-02707.jpg", portrait: true,  objectPosition: "top",    caption: "Tatínek přivádí nevěstu" },
      { id: "o4",  src: "/redlichovi/Redlichovi-02780.jpg",                  objectPosition: "center", caption: "Slzy štěstí — ty nejkrásnější" },
      { id: "o5",  src: "/redlichovi/Redlichovi-02637.jpg", portrait: true,  objectPosition: "top",    caption: "Ruce, které se nikdy nepustí" },
      { id: "o6",  src: "/redlichovi/Redlichovi-02832.jpg",                  objectPosition: "center", caption: "Polibek, co zastavil čas" },
      { id: "o7",  src: "/redlichovi/Redlichovi-02711.jpg", portrait: true,  objectPosition: "top",    caption: "Gratulace od nejbližších" },
      { id: "o8",  src: "/redlichovi/Redlichovi-02803.jpg",                  objectPosition: "center", caption: "Smích a slzy — to je láska" },
      { id: "o9",  src: "/redlichovi/Redlichovi-02733.jpg", portrait: true,  objectPosition: "top",    caption: "Novomanželé — poprvé" },
    ],
  },
  {
    id: "portrets",
    title: "Zlatá hodinka",
    subtitle: "Čas patřil jen nám dvěma",
    photos: [
      { id: "g1",  src: "/redlichovi/Redlichovi-03159.jpg", portrait: true,  objectPosition: "top",    caption: "Tichá chvíle jen pro nás" },
      { id: "g2",  src: "/redlichovi/Redlichovi-03193.jpg",                  objectPosition: "center", caption: "Vstříc celému světu — spolu" },
      { id: "g3",  src: "/redlichovi/Redlichovi-03282.jpg",                  objectPosition: "top",    caption: "Ten pohled říká víc než tisíc slov" },
      { id: "g4",  src: "/redlichovi/Redlichovi-03219.jpg", portrait: true,  objectPosition: "top",    caption: "Dvě srdce, jedna láska" },
      { id: "g5",  src: "/redlichovi/Redlichovi-03295.jpg",                  objectPosition: "center", caption: "Kouzelný podvečer v zeleni" },
      { id: "g6",  src: "/redlichovi/Redlichovi-03262.jpg", portrait: true,  objectPosition: "top",    caption: "Zlatá hodinka v podzimním světle" },
      { id: "g7",  src: "/redlichovi/Redlichovi-03308.jpg",                  objectPosition: "center", caption: "Tenhle západ slunce patřil jen nám" },
      { id: "g8",  src: "/redlichovi/Redlichovi-03327.jpg", portrait: true,  objectPosition: "top",    caption: "Naše cesta — společně do neznáma" },
      { id: "g9",  src: "/redlichovi/Redlichovi-03409.jpg",                  objectPosition: "center", caption: "Do konce světa a zase zpátky" },
      { id: "g10", src: "/redlichovi/Redlichovi-03354.jpg", portrait: true,  objectPosition: "top",    caption: "Jen vy dva a podzimní světlo" },
      { id: "g11", src: "/redlichovi/Redlichovi-03428.jpg",                  objectPosition: "center", caption: "Objetí pod večerní oblohou" },
      { id: "g12", src: "/redlichovi/Redlichovi-03384.jpg", portrait: true,  objectPosition: "top",    caption: "Promenáda šťastných" },
      { id: "g13", src: "/redlichovi/Redlichovi-03557.jpg",                  objectPosition: "center", caption: "Mezi stromy a láskou" },
      { id: "g14", src: "/redlichovi/Redlichovi-03443.jpg", portrait: true,  objectPosition: "top",    caption: "Tiché objetí uprostřed přírody" },
      { id: "g15", src: "/redlichovi/Redlichovi-03692.jpg",                  objectPosition: "center", caption: "Spolu navždy — to říkají jejich oči" },
      { id: "g16", src: "/redlichovi/Redlichovi-03466.jpg", portrait: true,  objectPosition: "top",    caption: "Pohled, co zastaví čas" },
      { id: "g17", src: "/redlichovi/Redlichovi-03528.jpg", portrait: true,  objectPosition: "top",    caption: "V záři zlaté hodinky" },
      { id: "g18", src: "/redlichovi/Redlichovi-03586.jpg", portrait: true,  objectPosition: "top",    caption: "Šťastné mlčení" },
    ],
  },
  {
    id: "vecer",
    title: "Večer plný tance",
    subtitle: "Jen my dva a hudba",
    photos: [
      { id: "v1",  src: "/redlichovi/Redlichovi-04666.jpg",                  objectPosition: "center", caption: "První tanec — a nezapomenout dýchat" },
      { id: "v2",  src: "/redlichovi/Redlichovi-04529.jpg", portrait: true,  objectPosition: "top",    caption: "Pod světýlky, spolu navždy" },
      { id: "v3",  src: "/redlichovi/Redlichovi-04823.jpg",                  objectPosition: "center", caption: "Prskavky a úsměvy — na věky" },
      { id: "v4",  src: "/redlichovi/Redlichovi-04547.jpg", portrait: true,  objectPosition: "top",    caption: "Tanec, co nikdy neskončí" },
      { id: "v5",  src: "/redlichovi/Redlichovi-04759.jpg",                  objectPosition: "center", caption: "Čas pro přípitky a přání" },
      { id: "v6",  src: "/redlichovi/Redlichovi-04591.jpg", portrait: true,  objectPosition: "top",    caption: "Přátelé a láska — k tomu víc nepotřebuješ" },
      { id: "v7",  src: "/redlichovi/Redlichovi-04851.jpg",                  objectPosition: "center", caption: "Noční chvíle, nezapomenutelné" },
      { id: "v8",  src: "/redlichovi/Redlichovi-04632.jpg", portrait: true,  objectPosition: "top",    caption: "Pohled do davu přátel" },
      { id: "v9",  src: "/redlichovi/Redlichovi-04873.jpg",                  objectPosition: "center", caption: "Dobrá noc — a na věky ano" },
    ],
  },
];
