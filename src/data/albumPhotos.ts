import { Photo } from "@/data/photos";
export { weddingInfo } from "@/data/photos";

// ── Comment & WishPhoto ──────────────────────────────────────────────────────
export interface Comment {
  id: string;
  author: string;
  text: string;
}

export interface WishPhoto extends Photo {
  comments?: Comment[];
}

export interface AlbumChapter<T extends Photo = Photo> {
  id: string;
  title: string;
  subtitle?: string;
  photos: T[];
}

export const albumThemeOptions = [
  { id: "casova-osa",  label: "Časová osa",  photoCount: 30 },
  { id: "editorial",   label: "Editorial",   photoCount: 40 },
  { id: "prani",       label: "Přání",        photoCount: 50 },
  { id: "prani-karty", label: "Hostovníček", photoCount: 50 },
] as const;

export type AlbumThemeId = typeof albumThemeOptions[number]["id"];

// ── Timeline theme — 30 photos ───────────────────────────────────────────────
export const timelineChapters: AlbumChapter[] = [
  {
    id: "rano",
    title: "Ráno před obřadem",
    subtitle: "Každý detail se počítá",
    photos: [
      { id: "t1",  src: "/weddings/wedding-9.jpg",  caption: "Malé posílení před velkým dnem",        portrait: true,  objectPosition: "top" },
      { id: "t2",  src: "/weddings/wedding-11.jpg", caption: "Poslední detaily fraku",                portrait: true,  objectPosition: "top" },
      { id: "t3",  src: "/weddings/wedding-16.jpg", caption: "Závojem zahalená — a svět se rozzářil", portrait: true,  objectPosition: "top" },
      { id: "t4",  src: "/weddings/wedding-20.jpg", caption: "Šampaňské ráno nevěsty",               portrait: true,  objectPosition: "top" },
      { id: "t5",  src: "/weddings/wedding-22.jpg", caption: "Holky věděly, co přijde",                               objectPosition: "top" },
      { id: "t6",  src: "/weddings/wedding-15.jpg", caption: "Kvítek na srdci",                                        objectPosition: "center" },
      { id: "t7",  src: "/weddings/wedding-13.jpg", caption: "Na zdraví — a ať to vyjde!",                             objectPosition: "center" },
    ],
  },
  {
    id: "prsteny",
    title: "Symboly věčné lásky",
    subtitle: "Dva prsteny, jeden příběh",
    photos: [
      { id: "t8",  src: "/weddings/wedding-6.jpg",  caption: "Bezpečně uloženy, než zazní to slovo",                  objectPosition: "center" },
      { id: "t9",  src: "/weddings/wedding-7.jpg",  caption: "Jedno listí, dva prsteny",              portrait: true,  objectPosition: "center" },
      { id: "t10", src: "/weddings/wedding-8.jpg",  caption: "18. října 2025 — navždy",                                objectPosition: "center" },
      { id: "t11", src: "/weddings/wedding-5.jpg",  caption: "Podzimní příroda jako kulisa",                           objectPosition: "center" },
      { id: "t12", src: "/weddings/wedding-14.jpg", caption: "Příprava na velký okamžik",                              objectPosition: "center" },
    ],
  },
  {
    id: "obrad",
    title: "Oddáni",
    subtitle: "Ano — a vše se změnilo",
    photos: [
      { id: "t13", src: "/weddings/wedding-24.jpg", caption: "Tatínek přivádí nevěstu",               portrait: true,  objectPosition: "top" },
      { id: "t14", src: "/weddings/wedding-3.jpg",  caption: "Výbuch radosti — novomanželé Adamovi!",                 objectPosition: "center" },
      { id: "t15", src: "/weddings/wedding-25.jpg", caption: "Na nás a na vše krásné, co nás čeká",   portrait: true,  objectPosition: "top" },
      { id: "t16", src: "/weddings/wedding-17.jpg", caption: "Slzy štěstí — ty nejkrásnější",                         objectPosition: "center" },
    ],
  },
  {
    id: "zlata",
    title: "Zlatá hodinka",
    subtitle: "Čas patřil jen nám dvěma",
    photos: [
      { id: "t17", src: "/weddings/wedding-2.jpg",  caption: "Tichá chvíle jen pro nás",              portrait: true,  objectPosition: "top" },
      { id: "t18", src: "/weddings/wedding-4.jpg",  caption: "Vstříc celému světu — spolu",                            objectPosition: "center" },
      { id: "t19", src: "/weddings/wedding-28.jpg", caption: "Ten pohled říká víc než tisíc slov",                     objectPosition: "top" },
      { id: "t20", src: "/weddings/wedding-30.jpg", caption: "Dvě stíny, jedna láska",                                 objectPosition: "center" },
      { id: "t21", src: "/weddings/wedding-33.jpg", caption: "Kouzelný podvečer v zahradě",                            objectPosition: "center" },
      { id: "t22", src: "/weddings/wedding-35.jpg", caption: "Zlatá hodinka v zlaté trávě",                            objectPosition: "center" },
      { id: "t23", src: "/weddings/wedding-1.jpg",  caption: "Tenhle západ slunce patřil jen nám",                    objectPosition: "center" },
      { id: "t24", src: "/weddings/wedding-38.jpg", caption: "Naše cesta — společně do neznáma",                      objectPosition: "center" },
      { id: "t25", src: "/weddings/wedding-40.jpg", caption: "Do konce světa a zase zpátky",                           objectPosition: "center" },
    ],
  },
  {
    id: "vecer",
    title: "Večer plný tance",
    subtitle: "Jen my dva a hudba",
    photos: [
      { id: "t26", src: "/weddings/wedding-42.jpg", caption: "První tanec — a nezapomenout dýchat",                   objectPosition: "center" },
      { id: "t27", src: "/weddings/wedding-44.jpg", caption: "Pod světýlky, spolu navždy",            portrait: true,  objectPosition: "top" },
      { id: "t28", src: "/weddings/wedding-43.jpg", caption: "Prskavky a úsměvy — na věky",                           objectPosition: "center" },
      { id: "t29", src: "/weddings/wedding-41.jpg", caption: "Tanec, co nikdy neskončí",                               objectPosition: "center" },
      { id: "t30", src: "/weddings/wedding-18.jpg", caption: "Přátelé a láska — k tomu víc nepotřebuješ",             objectPosition: "center" },
    ],
  },
];

// ── Editorial theme — 40 photos ──────────────────────────────────────────────
export const editorialChapters: AlbumChapter[] = [
  {
    id: "rano-e",
    title: "Ráno",
    subtitle: "Přípravy a očekávání",
    photos: [
      { id: "e1",  src: "/weddings/wedding-9.jpg",  caption: "Malé posílení před velkým dnem",        portrait: true,  objectPosition: "top" },
      { id: "e2",  src: "/weddings/wedding-10.jpg", caption: "Kamarád, který přijde uvázat motýlek",                  objectPosition: "center" },
      { id: "e3",  src: "/weddings/wedding-11.jpg",                                                    portrait: true,  objectPosition: "top" },
      { id: "e4",  src: "/weddings/wedding-12.jpg", caption: "Poslední detail před oltářem",                           objectPosition: "center" },
      { id: "e5",  src: "/weddings/wedding-13.jpg", caption: "Na zdraví — a ať to vyjde!",                             objectPosition: "center" },
      { id: "e6",  src: "/weddings/wedding-15.jpg", caption: "Kvítek na srdci",                                        objectPosition: "center" },
      { id: "e7",  src: "/weddings/wedding-16.jpg", caption: "Závojem zahalená — a svět se rozzářil", portrait: true,  objectPosition: "top" },
      { id: "e8",  src: "/weddings/wedding-19.jpg", caption: "Poslední závan svobody",                                 objectPosition: "center" },
      { id: "e9",  src: "/weddings/wedding-20.jpg", caption: "Šampaňské ráno nevěsty",                portrait: true,  objectPosition: "top" },
      { id: "e10", src: "/weddings/wedding-22.jpg", caption: "Holky věděly, co přijde",                               objectPosition: "top" },
    ],
  },
  {
    id: "detaily-e",
    title: "Detaily",
    subtitle: "Každý detail vypráví příběh",
    photos: [
      { id: "e11", src: "/weddings/wedding-5.jpg",  caption: "Podzimní příroda jako kulisa",                           objectPosition: "center" },
      { id: "e12", src: "/weddings/wedding-6.jpg",  caption: "Bezpečně uloženy, než zazní to slovo",                  objectPosition: "center" },
      { id: "e13", src: "/weddings/wedding-7.jpg",  caption: "Jedno listí, dva prsteny",              portrait: true,  objectPosition: "center" },
      { id: "e14", src: "/weddings/wedding-8.jpg",  caption: "18. října 2025 — navždy",                                objectPosition: "center" },
      { id: "e15", src: "/weddings/wedding-14.jpg", caption: "V tichu před bouří",                                     objectPosition: "center" },
    ],
  },
  {
    id: "obrad-e",
    title: "Obřad",
    subtitle: "Ano — navždy",
    photos: [
      { id: "e16", src: "/weddings/wedding-3.jpg",  caption: "Výbuch radosti — novomanželé Adamovi!",                 objectPosition: "center" },
      { id: "e17", src: "/weddings/wedding-17.jpg", caption: "Slzy štěstí — ty nejkrásnější",                         objectPosition: "center" },
      { id: "e18", src: "/weddings/wedding-21.jpg", caption: "Ruce, které spolu kráčí světem",                        objectPosition: "center" },
      { id: "e19", src: "/weddings/wedding-23.jpg", caption: "Polibek, co zastavil čas",                              objectPosition: "center" },
      { id: "e20", src: "/weddings/wedding-24.jpg", caption: "Tatínek přivádí nevěstu",               portrait: true,  objectPosition: "top" },
      { id: "e21", src: "/weddings/wedding-25.jpg", caption: "Na nás a na vše krásné, co nás čeká",   portrait: true,  objectPosition: "top" },
      { id: "e22", src: "/weddings/wedding-26.jpg", caption: "Gratulace od nejbližších",                               objectPosition: "center" },
      { id: "e23", src: "/weddings/wedding-27.jpg", caption: "Smích a slzy — to je láska",                            objectPosition: "center" },
    ],
  },
  {
    id: "zlata-e",
    title: "Zlatá hodinka",
    subtitle: "Světlo, které nikdy nezhasne",
    photos: [
      { id: "e24", src: "/weddings/wedding-1.jpg",  caption: "Tenhle západ slunce patřil jen nám",                    objectPosition: "center" },
      { id: "e25", src: "/weddings/wedding-2.jpg",  caption: "Tichá chvíle jen pro nás",              portrait: true,  objectPosition: "top" },
      { id: "e26", src: "/weddings/wedding-4.jpg",  caption: "Vstříc celému světu — spolu",                            objectPosition: "center" },
      { id: "e27", src: "/weddings/wedding-28.jpg", caption: "Ten pohled říká víc než tisíc slov",                     objectPosition: "top" },
      { id: "e28", src: "/weddings/wedding-29.jpg", caption: "Objetí pod podzimní oblohou",                            objectPosition: "center" },
      { id: "e29", src: "/weddings/wedding-30.jpg", caption: "Dvě stíny, jedna láska",                                 objectPosition: "center" },
      { id: "e30", src: "/weddings/wedding-31.jpg", caption: "Promenáda šťastných",                                    objectPosition: "center" },
      { id: "e31", src: "/weddings/wedding-33.jpg", caption: "Kouzelný podvečer v zahradě",                            objectPosition: "center" },
      { id: "e32", src: "/weddings/wedding-34.jpg", caption: "Mezi stromy a láskou",                                   objectPosition: "center" },
      { id: "e33", src: "/weddings/wedding-35.jpg", caption: "Zlatá hodinka v zlaté trávě",                            objectPosition: "center" },
      { id: "e34", src: "/weddings/wedding-38.jpg", caption: "Naše cesta — společně do neznáma",                      objectPosition: "center" },
      { id: "e35", src: "/weddings/wedding-40.jpg", caption: "Do konce světa a zase zpátky",                           objectPosition: "center" },
    ],
  },
  {
    id: "vecer-e",
    title: "Oslava",
    subtitle: "Noc, na kterou se nezapomíná",
    photos: [
      { id: "e36", src: "/weddings/wedding-39.jpg", caption: "Čas pro přípitky",                                       objectPosition: "center" },
      { id: "e37", src: "/weddings/wedding-41.jpg", caption: "Tanec, co nikdy neskončí",                               objectPosition: "center" },
      { id: "e38", src: "/weddings/wedding-42.jpg", caption: "První tanec — a nezapomenout dýchat",                   objectPosition: "center" },
      { id: "e39", src: "/weddings/wedding-43.jpg", caption: "Prskavky a úsměvy — na věky",                           objectPosition: "center" },
      { id: "e40", src: "/weddings/wedding-44.jpg", caption: "Pod světýlky, spolu navždy",            portrait: true,  objectPosition: "top" },
    ],
  },
];

// ── Wishes theme — 50 photos with comments ──────────────────────────────────
// comments simulate future "guests can wish on a photo" feature
export const wishesChapters: AlbumChapter<WishPhoto>[] = [
  {
    id: "rano-w",
    title: "Ranní přípravy",
    subtitle: "Než se otevřou dveře kostela",
    photos: [
      { id: "w1",  src: "/weddings/wedding-9.jpg",  caption: "Malé posílení před velkým dnem",        portrait: true,  objectPosition: "top" },
      { id: "w2",  src: "/weddings/wedding-10.jpg", caption: "Kamarád, který přijde uvázat motýlek",                  objectPosition: "center" },
      {
        id: "w3",  src: "/weddings/wedding-11.jpg",                                                    portrait: true,  objectPosition: "top",
        comments: [
          { id: "c1", author: "Honza",         text: "Adame, byl jsi tak krásně nervózní. Nikdo z nás to neřekl, ale všichni jsme to viděli. 😄" },
          { id: "c2", author: "Tereza",        text: "Tenhle záběr budu mít na zdi." },
        ],
      },
      {
        id: "w4",  src: "/weddings/wedding-12.jpg", caption: "Poslední detail před oltářem",                          objectPosition: "center",
        comments: [
          { id: "c3", author: "Radek",         text: "Bral jsem to jako čest, kamaráde. Navždy tvůj svědek." },
        ],
      },
      { id: "w5",  src: "/weddings/wedding-13.jpg", caption: "Na zdraví — a ať to vyjde!",                             objectPosition: "center" },
      { id: "w6",  src: "/weddings/wedding-14.jpg", caption: "V tichu před bouří",                                     objectPosition: "center" },
      {
        id: "w7",  src: "/weddings/wedding-16.jpg", caption: "Závojem zahalená — a svět se rozzářil", portrait: true,  objectPosition: "top",
        comments: [
          { id: "c4", author: "Babička Eva",   text: "Evičko, vypadala jsi jako z pohádky. Brečela jsem a nelituji." },
          { id: "c5", author: "Markéta",       text: "Ten závoj byl úplně dokonalý." },
          { id: "c6", author: "Lucie & Dan",   text: "Moc vám přejeme! Jste nádherný pár." },
        ],
      },
      { id: "w8",  src: "/weddings/wedding-18.jpg", caption: "Přátelé jsou rodina, kterou si vybereme",               objectPosition: "center" },
      {
        id: "w9",  src: "/weddings/wedding-19.jpg", caption: "Poslední závan svobody",                                 objectPosition: "center",
        comments: [
          { id: "c7", author: "Ondřej",        text: "Byl to nejlepší rozlučkový výlet. A tohle byl důstojný závěr." },
        ],
      },
      {
        id: "w10", src: "/weddings/wedding-20.jpg", caption: "Šampaňské ráno nevěsty",                portrait: true,  objectPosition: "top",
        comments: [
          { id: "c8", author: "Kateřina",      text: "Na tenhle brunch budu vzpomínat celý život. Vy dívky jste úžasné." },
          { id: "c9", author: "Veronika",      text: "Evičko, ta radost na tvém obličeji říká vše." },
        ],
      },
      { id: "w11", src: "/weddings/wedding-22.jpg", caption: "Holky věděly, co přijde",                               objectPosition: "top" },
      { id: "w12", src: "/weddings/wedding-15.jpg", caption: "Kvítek na srdci",                                        objectPosition: "center" },
    ],
  },
  {
    id: "detaily-w",
    title: "Láska v detailech",
    subtitle: "Malé věci, velký příběh",
    photos: [
      { id: "w13", src: "/weddings/wedding-5.jpg",  caption: "Podzimní příroda jako kulisa",                           objectPosition: "center" },
      {
        id: "w14", src: "/weddings/wedding-6.jpg",  caption: "Bezpečně uloženy, než zazní to slovo",                  objectPosition: "center",
        comments: [
          { id: "c10", author: "Fotograf Tomáš", text: "Tenhle záběr se mi podařil snad nejlépe z celého dne." },
        ],
      },
      {
        id: "w15", src: "/weddings/wedding-7.jpg",  caption: "Jedno listí, dva prsteny",             portrait: true,  objectPosition: "center",
        comments: [
          { id: "c11", author: "Silvie",        text: "Tento záběr je absolutně dokonalý. Příroda a láska v jednom." },
          { id: "c12", author: "Marek",         text: "Tohle zrámuju a dám vám jako dárek. Nebo si to nechám. 😄" },
        ],
      },
      {
        id: "w16", src: "/weddings/wedding-8.jpg",  caption: "18. října 2025 — navždy",                                objectPosition: "center",
        comments: [
          { id: "c13", author: "Maminka",       text: "Ten datum si pamatuji do konce života. Stejně jako tvůj první krůček." },
          { id: "c14", author: "Petr & Jana",   text: "Přejeme vám, ať tenhle den nikdy nezapomenete. My taky ne." },
          { id: "c15", author: "Babička Eva",   text: "Navždy je dlouhá doba. My věříme, že to zvládnete." },
        ],
      },
      { id: "w17", src: "/weddings/wedding-17.jpg", caption: "Slzy štěstí — ty nejkrásnější",                         objectPosition: "center" },
      {
        id: "w18", src: "/weddings/wedding-21.jpg", caption: "Ruce, které spolu kráčí světem",                        objectPosition: "center",
        comments: [
          { id: "c16", author: "Alena",         text: "Ruce řeknou víc než slova. Tohle je láska." },
        ],
      },
      { id: "w19", src: "/weddings/wedding-26.jpg", caption: "Gratulace od nejbližších",                               objectPosition: "center" },
      { id: "w20", src: "/weddings/wedding-27.jpg", caption: "Smích a slzy — to je láska",                            objectPosition: "center" },
    ],
  },
  {
    id: "obrad-w",
    title: "Okamžik ano",
    subtitle: "Slovo, které mění vše",
    photos: [
      {
        id: "w21", src: "/weddings/wedding-3.jpg",  caption: "Výbuch radosti — novomanželé Adamovi!",                 objectPosition: "center",
        comments: [
          { id: "c17", author: "Tomáš & Zuzka", text: "Brečeli jsme oba — a vůbec nám to nebylo líto!" },
          { id: "c18", author: "Kamila",         text: "Ta radost v očích se nedá popsat. Jste kouzelní." },
          { id: "c19", author: "Martin",         text: "Gratulujeme! Jste nádherný pár a zasloužíte si každé štěstí." },
          { id: "c20", author: "Lenka",          text: "Vy dva jste stvořeni jeden pro druhého. Tak to prostě je." },
        ],
      },
      {
        id: "w22", src: "/weddings/wedding-23.jpg", caption: "Polibek, co zastavil čas",                              objectPosition: "center",
        comments: [
          { id: "c21", author: "David",          text: "Celý sál vydechl. Byl to krásný okamžik." },
          { id: "c22", author: "Monika",         text: "Tady jsme všichni potleskem chtěli zastavit čas." },
        ],
      },
      {
        id: "w23", src: "/weddings/wedding-24.jpg", caption: "Tatínek přivádí nevěstu",               portrait: true,  objectPosition: "top",
        comments: [
          { id: "c23", author: "Tatínek Pavel",  text: "Byl to nejkrásnější a nejtěžší krok v mém životě zároveň. Jsem na tebe pyšný, Evo." },
          { id: "c24", author: "Maminka Marie",  text: "Tenhle záběr jsem si vytiskla ještě tu noc." },
          { id: "c25", author: "Ondřej",         text: "Pavel, zvládl jsi to naprosto skvěle. Evičce záviděl každý." },
        ],
      },
      {
        id: "w24", src: "/weddings/wedding-25.jpg", caption: "Na nás a na vše krásné, co nás čeká",   portrait: true,  objectPosition: "top",
        comments: [
          { id: "c26", author: "Lucie",          text: "Za vás oba až na kraj světa. ❤️ Přejeme vám jen to nejlepší." },
        ],
      },
      {
        id: "w25", src: "/weddings/wedding-29.jpg", caption: "Objetí pod podzimní oblohou",                            objectPosition: "center",
        comments: [
          { id: "c27", author: "Karel & Petra",  text: "Přejeme vám spoustu takových tichých chvil — jen pro vás dva." },
          { id: "c28", author: "Michaela",       text: "Tohle objetí říká vše, co slova nedovedou." },
        ],
      },
      {
        id: "w26", src: "/weddings/wedding-32.jpg", caption: "Novomanželé — poprvé",                                   objectPosition: "center",
        comments: [
          { id: "c29", author: "Babička Eva",    text: "Poprvé novomanželé — a doufám, že navždy. Mám vás ráda." },
        ],
      },
      { id: "w27", src: "/weddings/wedding-36.jpg", caption: "Gratulace prší ze všech stran",                          objectPosition: "center" },
      { id: "w28", src: "/weddings/wedding-37.jpg", caption: "Skupinová radost",                                       objectPosition: "center" },
    ],
  },
  {
    id: "zlata-w",
    title: "Zlatá hodinka",
    subtitle: "Světlo, které patřilo jen vám",
    photos: [
      {
        id: "w29", src: "/weddings/wedding-1.jpg",  caption: "Tenhle západ slunce patřil jen nám",                    objectPosition: "center",
        comments: [
          { id: "c30", author: "Fotograf Tomáš", text: "Tohle bylo přesně to světlo, na které jsem celý den čekal." },
          { id: "c31", author: "Jana",            text: "Jakoby příroda věděla, co se ten den děje." },
        ],
      },
      {
        id: "w30", src: "/weddings/wedding-2.jpg",  caption: "Tichá chvíle jen pro nás",              portrait: true,  objectPosition: "top",
        comments: [
          { id: "c32", author: "Veronika",        text: "Tahle tichá chvíle v záběru — to je věčnost." },
        ],
      },
      {
        id: "w31", src: "/weddings/wedding-4.jpg",  caption: "Vstříc celému světu — spolu",                            objectPosition: "center",
        comments: [
          { id: "c33", author: "Radek & Simona",  text: "Spolu vstříc světu — a svět nemá šanci! 😄 Milujeme vás oba." },
          { id: "c34", author: "Tomáš",           text: "Tak se chodí do života. Gratulujeme!" },
        ],
      },
      { id: "w32", src: "/weddings/wedding-28.jpg", caption: "Ten pohled říká víc než tisíc slov",                     objectPosition: "top" },
      { id: "w33", src: "/weddings/wedding-30.jpg", caption: "Dvě stíny, jedna láska",                                 objectPosition: "center" },
      {
        id: "w34", src: "/weddings/wedding-31.jpg", caption: "Promenáda šťastných",                                    objectPosition: "center",
        comments: [
          { id: "c35", author: "Lucie",           text: "Takhle vypadá štěstí, když jde ulicí." },
        ],
      },
      {
        id: "w35", src: "/weddings/wedding-33.jpg", caption: "Kouzelný podvečer v zahradě",                            objectPosition: "center",
        comments: [
          { id: "c36", author: "Alena & Mirek",   text: "Ta zahrada vám sedla jako šitá na míru. Krásné." },
          { id: "c37", author: "Petra",            text: "Tenhle záber mám jako tapetu v telefonu. Snad vám to nevadí. 😊" },
        ],
      },
      { id: "w36", src: "/weddings/wedding-34.jpg", caption: "Mezi stromy a láskou",                                   objectPosition: "center" },
      { id: "w37", src: "/weddings/wedding-35.jpg", caption: "Zlatá hodinka v zlaté trávě",                            objectPosition: "center" },
      { id: "w38", src: "/weddings/wedding-38.jpg", caption: "Naše cesta — společně do neznáma",                      objectPosition: "center" },
      {
        id: "w39", src: "/weddings/wedding-39.jpg", caption: "Čas pro přípitky",                                       objectPosition: "center",
        comments: [
          { id: "c38", author: "Karel",           text: "Na váš přípitěk jsem si připravoval řeč dva týdny. A stejně jsem plakal." },
        ],
      },
      {
        id: "w40", src: "/weddings/wedding-40.jpg", caption: "Do konce světa a zase zpátky",                           objectPosition: "center",
        comments: [
          { id: "c39", author: "Tomáš & Zuzka",  text: "Do konce světa? My půjdeme s vámi klidně i zpátky. Milujeme vás!" },
          { id: "c40", author: "Martina",         text: "Tenhle záber vystihuje váš vztah dokonale." },
          { id: "c41", author: "Ondřej",          text: "Gratulujeme a přejeme tisíc takových krásných dní." },
        ],
      },
    ],
  },
  {
    id: "vecer-w",
    title: "Večer plný lásky",
    subtitle: "Hudba, světla a přátelé",
    photos: [
      {
        id: "w41", src: "/weddings/wedding-41.jpg", caption: "Tanec, co nikdy neskončí",                               objectPosition: "center",
        comments: [
          { id: "c42", author: "DJ Marek",        text: "Byl to jeden z nejkrásnějších večerů, co jsem hrál. Díky za pozvání." },
          { id: "c43", author: "Lenka",           text: "Tancovali jste tak krásně, jako by tam jiní nebyli." },
        ],
      },
      {
        id: "w42", src: "/weddings/wedding-42.jpg", caption: "První tanec — a nezapomenout dýchat",                   objectPosition: "center",
        comments: [
          { id: "c44", author: "Maminka Marie",   text: "Adame, tenhle tanec byl dokonalý. Cvičení se vyplatilo!" },
          { id: "c45", author: "Tatínek Pavel",   text: "Brečel jsem i při prvním tanci. Takový jsem. 😄" },
          { id: "c46", author: "Kamarádi",        text: "Gratulujeme! Ten první tanec byl jako z filmů. Vážně." },
        ],
      },
      {
        id: "w43", src: "/weddings/wedding-43.jpg", caption: "Prskavky a úsměvy — na věky",                           objectPosition: "center",
        comments: [
          { id: "c47", author: "Simona",          text: "Ta prskavková fotka je naprosto magická. Rámování perfektní." },
        ],
      },
      {
        id: "w44", src: "/weddings/wedding-44.jpg", caption: "Pod světýlky, spolu navždy",            portrait: true,  objectPosition: "top",
        comments: [
          { id: "c48", author: "Celá rodina",     text: "Pod těmi světýlky bylo vidět, jak moc se milujete. Navždy váš tým. ❤️" },
          { id: "c49", author: "Jana & Petr",     text: "Takhle vypadá konec dokonalého dne." },
          { id: "c50", author: "Babička Eva",     text: "Svítíte oba. Světýlka jsou navíc. Mám vás moc ráda." },
        ],
      },
      { id: "w45", src: "/weddings/wedding-42.jpg", caption: "Pohled do davu přátel",                                  objectPosition: "center" },
      { id: "w46", src: "/weddings/wedding-41.jpg", caption: "Ještě jeden tanec — proč ne?",                           objectPosition: "center" },
      { id: "w47", src: "/weddings/wedding-2.jpg",  caption: "Tiché objetí uprostřed večera",          portrait: true,  objectPosition: "top" },
      { id: "w48", src: "/weddings/wedding-28.jpg", caption: "Ten pohled zůstane navždy",                              objectPosition: "center" },
      { id: "w49", src: "/weddings/wedding-40.jpg", caption: "Poslední záběr zlaté hodinky",                           objectPosition: "center" },
      { id: "w50", src: "/weddings/wedding-44.jpg", caption: "Dobrá noc — a na věky ano",              portrait: true,  objectPosition: "top" },
    ],
  },
];
