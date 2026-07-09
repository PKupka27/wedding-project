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
  { id: "casova-osa",  label: "Časová osa",  photoCount: 40 },
  { id: "editorial",   label: "Editorial",   photoCount: 50 },
  { id: "prani",       label: "Přání",        photoCount: 60 },
  { id: "prani-karty", label: "Hostovníček", photoCount: 60 },
] as const;

export type AlbumThemeId = typeof albumThemeOptions[number]["id"];

// ── Timeline theme — 40 photos ───────────────────────────────────────────────
export const timelineChapters: AlbumChapter[] = [
  {
    id: "rano",
    title: "Ráno před obřadem",
    subtitle: "Každý detail se počítá",
    photos: [
      { id: "t1",  src: "/redlichovi/Redlichovi-01689.jpg", portrait: true,  objectPosition: "top",    caption: "Ranní přípravy ženicha" },
      { id: "t2",  src: "/redlichovi/Redlichovi-01746.jpg", portrait: true,  objectPosition: "top",    caption: "Kamarád, který přijde uvázat motýlek" },
      { id: "t3",  src: "/redlichovi/Redlichovi-01717.jpg", portrait: true,  objectPosition: "top",    caption: "Závojem zahalená — a svět se rozzářil" },
      { id: "t4",  src: "/redlichovi/Redlichovi-01853.jpg", portrait: true,  objectPosition: "top",    caption: "Šampaňské ráno nevěsty" },
      { id: "t5",  src: "/redlichovi/Redlichovi-01898.jpg",                  objectPosition: "top",    caption: "Holky věděly, co přijde" },
      { id: "t6",  src: "/redlichovi/Redlichovi-02034.jpg",                  objectPosition: "center", caption: "Kvítek na srdci" },
      { id: "t7",  src: "/redlichovi/Redlichovi-02148.jpg",                  objectPosition: "center", caption: "Na zdraví — a ať to vyjde!" },
      { id: "t8",  src: "/redlichovi/Redlichovi-01917.jpg", portrait: true,  objectPosition: "top",    caption: "Přípravy v plném proudu" },
      { id: "t9",  src: "/redlichovi/Redlichovi-02418.jpg",                  objectPosition: "center", caption: "Poslední závan svobody" },
      { id: "t10", src: "/redlichovi/Redlichovi-01997.jpg", portrait: true,  objectPosition: "top",    caption: "Přátelé jsou rodina, kterou si vybereme" },
    ],
  },
  {
    id: "prsteny",
    title: "Symboly věčné lásky",
    subtitle: "Dva prsteny, jeden příběh",
    photos: [
      { id: "t11", src: "/redlichovi/Redlichovi-02526.jpg",                  objectPosition: "center", caption: "Bezpečně uloženy, než zazní to slovo" },
      { id: "t12", src: "/redlichovi/Redlichovi-02484.jpg", portrait: true,  objectPosition: "top",    caption: "Okamžik věčného slibu" },
      { id: "t13", src: "/redlichovi/Redlichovi-02567.jpg",                  objectPosition: "center", caption: "18. října 2025 — navždy" },
      { id: "t14", src: "/redlichovi/Redlichovi-02461.jpg",                  objectPosition: "center", caption: "Podzimní příroda jako kulisa" },
      { id: "t15", src: "/redlichovi/Redlichovi-02418.jpg",                  objectPosition: "center", caption: "Příprava na velký okamžik" },
      { id: "t16", src: "/redlichovi/Redlichovi-02543.jpg",                  objectPosition: "center", caption: "Detail, který vypráví příběh" },
    ],
  },
  {
    id: "obrad",
    title: "Oddáni",
    subtitle: "Ano — a vše se změnilo",
    photos: [
      { id: "t17", src: "/redlichovi/Redlichovi-02707.jpg", portrait: true,  objectPosition: "top",    caption: "Tatínek přivádí nevěstu" },
      { id: "t18", src: "/redlichovi/Redlichovi-02603.jpg",                  objectPosition: "center", caption: "Výbuch radosti — novomanželé Adamovi!" },
      { id: "t19", src: "/redlichovi/Redlichovi-02760.jpg", portrait: true,  objectPosition: "top",    caption: "Na nás a na vše krásné, co nás čeká" },
      { id: "t20", src: "/redlichovi/Redlichovi-02780.jpg",                  objectPosition: "center", caption: "Slzy štěstí — ty nejkrásnější" },
      { id: "t21", src: "/redlichovi/Redlichovi-02637.jpg", portrait: true,  objectPosition: "top",    caption: "Ruce, které se nikdy nepustí" },
      { id: "t22", src: "/redlichovi/Redlichovi-02832.jpg",                  objectPosition: "center", caption: "Polibek, co zastavil čas" },
    ],
  },
  {
    id: "zlata",
    title: "Zlatá hodinka",
    subtitle: "Čas patřil jen nám dvěma",
    photos: [
      { id: "t23", src: "/redlichovi/Redlichovi-03159.jpg", portrait: true,  objectPosition: "top",    caption: "Tichá chvíle jen pro nás" },
      { id: "t24", src: "/redlichovi/Redlichovi-03193.jpg",                  objectPosition: "center", caption: "Vstříc celému světu — spolu" },
      { id: "t25", src: "/redlichovi/Redlichovi-03282.jpg",                  objectPosition: "top",    caption: "Ten pohled říká víc než tisíc slov" },
      { id: "t26", src: "/redlichovi/Redlichovi-03295.jpg",                  objectPosition: "center", caption: "Dvě srdce, jedna láska" },
      { id: "t27", src: "/redlichovi/Redlichovi-03308.jpg",                  objectPosition: "center", caption: "Kouzelný podvečer v zeleni" },
      { id: "t28", src: "/redlichovi/Redlichovi-03557.jpg",                  objectPosition: "center", caption: "Zlatá hodinka v podzimním světle" },
      { id: "t29", src: "/redlichovi/Redlichovi-03692.jpg",                  objectPosition: "center", caption: "Tenhle západ slunce patřil jen nám" },
      { id: "t30", src: "/redlichovi/Redlichovi-03428.jpg",                  objectPosition: "center", caption: "Naše cesta — společně do neznáma" },
      { id: "t31", src: "/redlichovi/Redlichovi-03409.jpg",                  objectPosition: "center", caption: "Do konce světa a zase zpátky" },
      { id: "t32", src: "/redlichovi/Redlichovi-03354.jpg", portrait: true,  objectPosition: "top",    caption: "Jen vy dva a podzimní světlo" },
    ],
  },
  {
    id: "vecer",
    title: "Večer plný tance",
    subtitle: "Jen my dva a hudba",
    photos: [
      { id: "t33", src: "/redlichovi/Redlichovi-04666.jpg",                  objectPosition: "center", caption: "První tanec — a nezapomenout dýchat" },
      { id: "t34", src: "/redlichovi/Redlichovi-04529.jpg", portrait: true,  objectPosition: "top",    caption: "Pod světýlky, spolu navždy" },
      { id: "t35", src: "/redlichovi/Redlichovi-04823.jpg",                  objectPosition: "center", caption: "Prskavky a úsměvy — na věky" },
      { id: "t36", src: "/redlichovi/Redlichovi-04759.jpg",                  objectPosition: "center", caption: "Tanec, co nikdy neskončí" },
      { id: "t37", src: "/redlichovi/Redlichovi-04851.jpg",                  objectPosition: "center", caption: "Noční chvíle, nezapomenutelné" },
      { id: "t38", src: "/redlichovi/Redlichovi-04547.jpg", portrait: true,  objectPosition: "top",    caption: "Pohled do davu přátel" },
      { id: "t39", src: "/redlichovi/Redlichovi-04873.jpg",                  objectPosition: "center", caption: "Přátelé a láska — k tomu víc nepotřebuješ" },
      { id: "t40", src: "/redlichovi/Redlichovi-04632.jpg", portrait: true,  objectPosition: "top",    caption: "Dobrá noc — a na věky ano" },
    ],
  },
];

// ── Editorial theme — 50 photos ──────────────────────────────────────────────
export const editorialChapters: AlbumChapter[] = [
  {
    id: "rano-e",
    title: "Ráno",
    subtitle: "Přípravy a očekávání",
    photos: [
      { id: "e1",  src: "/redlichovi/Redlichovi-01689.jpg", portrait: true,  objectPosition: "top",    caption: "Ranní přípravy ženicha" },
      { id: "e2",  src: "/redlichovi/Redlichovi-01823.jpg",                  objectPosition: "center", caption: "Malé posílení před velkým dnem" },
      { id: "e3",  src: "/redlichovi/Redlichovi-01746.jpg", portrait: true,  objectPosition: "top",    caption: "Kamarád, který přijde uvázat motýlek" },
      { id: "e4",  src: "/redlichovi/Redlichovi-01886.jpg",                  objectPosition: "center", caption: "Poslední detail před oltářem" },
      { id: "e5",  src: "/redlichovi/Redlichovi-02148.jpg",                  objectPosition: "center", caption: "Na zdraví — a ať to vyjde!" },
      { id: "e6",  src: "/redlichovi/Redlichovi-02034.jpg",                  objectPosition: "center", caption: "Kvítek na srdci" },
      { id: "e7",  src: "/redlichovi/Redlichovi-01717.jpg", portrait: true,  objectPosition: "top",    caption: "Závojem zahalená — a svět se rozzářil" },
      { id: "e8",  src: "/redlichovi/Redlichovi-02405.jpg", portrait: true,  objectPosition: "top",    caption: "Poslední závan svobody" },
      { id: "e9",  src: "/redlichovi/Redlichovi-01853.jpg", portrait: true,  objectPosition: "top",    caption: "Šampaňské ráno nevěsty" },
      { id: "e10", src: "/redlichovi/Redlichovi-01898.jpg",                  objectPosition: "top",    caption: "Holky věděly, co přijde" },
      { id: "e11", src: "/redlichovi/Redlichovi-01917.jpg", portrait: true,  objectPosition: "top",    caption: "Přípravy v plném proudu" },
      { id: "e12", src: "/redlichovi/Redlichovi-02418.jpg",                  objectPosition: "center", caption: "V tichu před bouří" },
    ],
  },
  {
    id: "detaily-e",
    title: "Detaily",
    subtitle: "Každý detail vypráví příběh",
    photos: [
      { id: "e13", src: "/redlichovi/Redlichovi-02461.jpg",                  objectPosition: "center", caption: "Podzimní příroda jako kulisa" },
      { id: "e14", src: "/redlichovi/Redlichovi-02526.jpg",                  objectPosition: "center", caption: "Bezpečně uloženy, než zazní to slovo" },
      { id: "e15", src: "/redlichovi/Redlichovi-02484.jpg", portrait: true,  objectPosition: "top",    caption: "Okamžik věčného slibu" },
      { id: "e16", src: "/redlichovi/Redlichovi-02567.jpg",                  objectPosition: "center", caption: "18. října 2025 — navždy" },
      { id: "e17", src: "/redlichovi/Redlichovi-02543.jpg",                  objectPosition: "center", caption: "Příprava na velký okamžik" },
      { id: "e18", src: "/redlichovi/Redlichovi-02578.jpg",                  objectPosition: "center", caption: "Detail, který vypráví příběh" },
    ],
  },
  {
    id: "obrad-e",
    title: "Obřad",
    subtitle: "Ano — navždy",
    photos: [
      { id: "e19", src: "/redlichovi/Redlichovi-02603.jpg",                  objectPosition: "center", caption: "Výbuch radosti — novomanželé Adamovi!" },
      { id: "e20", src: "/redlichovi/Redlichovi-02780.jpg",                  objectPosition: "center", caption: "Slzy štěstí — ty nejkrásnější" },
      { id: "e21", src: "/redlichovi/Redlichovi-02803.jpg",                  objectPosition: "center", caption: "Ruce, které spolu kráčí světem" },
      { id: "e22", src: "/redlichovi/Redlichovi-02823.jpg",                  objectPosition: "center", caption: "Polibek, co zastavil čas" },
      { id: "e23", src: "/redlichovi/Redlichovi-02707.jpg", portrait: true,  objectPosition: "top",    caption: "Tatínek přivádí nevěstu" },
      { id: "e24", src: "/redlichovi/Redlichovi-02760.jpg", portrait: true,  objectPosition: "top",    caption: "Na nás a na vše krásné, co nás čeká" },
      { id: "e25", src: "/redlichovi/Redlichovi-02733.jpg", portrait: true,  objectPosition: "top",    caption: "Gratulace od nejbližších" },
      { id: "e26", src: "/redlichovi/Redlichovi-02791.jpg", portrait: true,  objectPosition: "top",    caption: "Smích a slzy — to je láska" },
      { id: "e27", src: "/redlichovi/Redlichovi-02660.jpg",                  objectPosition: "center", caption: "Gratulace prší ze všech stran" },
      { id: "e28", src: "/redlichovi/Redlichovi-02637.jpg", portrait: true,  objectPosition: "top",    caption: "Skupinová radost" },
    ],
  },
  {
    id: "zlata-e",
    title: "Zlatá hodinka",
    subtitle: "Světlo, které nikdy nezhasne",
    photos: [
      { id: "e29", src: "/redlichovi/Redlichovi-03692.jpg",                  objectPosition: "center", caption: "Tenhle západ slunce patřil jen nám" },
      { id: "e30", src: "/redlichovi/Redlichovi-03159.jpg", portrait: true,  objectPosition: "top",    caption: "Tichá chvíle jen pro nás" },
      { id: "e31", src: "/redlichovi/Redlichovi-03193.jpg",                  objectPosition: "center", caption: "Vstříc celému světu — spolu" },
      { id: "e32", src: "/redlichovi/Redlichovi-03282.jpg",                  objectPosition: "top",    caption: "Ten pohled říká víc než tisíc slov" },
      { id: "e33", src: "/redlichovi/Redlichovi-03295.jpg",                  objectPosition: "center", caption: "Objetí v podzimním světle" },
      { id: "e34", src: "/redlichovi/Redlichovi-03308.jpg",                  objectPosition: "center", caption: "Dvě srdce, jedna láska" },
      { id: "e35", src: "/redlichovi/Redlichovi-03327.jpg", portrait: true,  objectPosition: "top",    caption: "Promenáda šťastných" },
      { id: "e36", src: "/redlichovi/Redlichovi-03557.jpg",                  objectPosition: "center", caption: "Kouzelný podvečer v zeleni" },
      { id: "e37", src: "/redlichovi/Redlichovi-03354.jpg", portrait: true,  objectPosition: "top",    caption: "Mezi stromy a láskou" },
      { id: "e38", src: "/redlichovi/Redlichovi-03409.jpg",                  objectPosition: "center", caption: "Zlatá hodinka v podzimním světle" },
      { id: "e39", src: "/redlichovi/Redlichovi-03428.jpg",                  objectPosition: "center", caption: "Naše cesta — společně do neznáma" },
      { id: "e40", src: "/redlichovi/Redlichovi-03443.jpg", portrait: true,  objectPosition: "top",    caption: "Do konce světa a zase zpátky" },
    ],
  },
  {
    id: "vecer-e",
    title: "Oslava",
    subtitle: "Noc, na kterou se nezapomíná",
    photos: [
      { id: "e41", src: "/redlichovi/Redlichovi-04666.jpg",                  objectPosition: "center", caption: "Čas pro přípitky" },
      { id: "e42", src: "/redlichovi/Redlichovi-04759.jpg",                  objectPosition: "center", caption: "Tanec, co nikdy neskončí" },
      { id: "e43", src: "/redlichovi/Redlichovi-04823.jpg",                  objectPosition: "center", caption: "První tanec — a nezapomenout dýchat" },
      { id: "e44", src: "/redlichovi/Redlichovi-04851.jpg",                  objectPosition: "center", caption: "Prskavky a úsměvy — na věky" },
      { id: "e45", src: "/redlichovi/Redlichovi-04529.jpg", portrait: true,  objectPosition: "top",    caption: "Pod světýlky, spolu navždy" },
      { id: "e46", src: "/redlichovi/Redlichovi-04547.jpg", portrait: true,  objectPosition: "top",    caption: "Pohled do davu přátel" },
      { id: "e47", src: "/redlichovi/Redlichovi-04873.jpg",                  objectPosition: "center", caption: "Noční chvíle, nezapomenutelné" },
      { id: "e48", src: "/redlichovi/Redlichovi-04632.jpg", portrait: true,  objectPosition: "top",    caption: "Dobrá noc — a na věky ano" },
    ],
  },
];

// ── Wishes theme — 60 photos with comments ───────────────────────────────────
export const wishesChapters: AlbumChapter<WishPhoto>[] = [
  {
    id: "rano-w",
    title: "Ranní přípravy",
    subtitle: "Než se otevřou dveře kostela",
    photos: [
      { id: "w1",  src: "/redlichovi/Redlichovi-01689.jpg", portrait: true,  objectPosition: "top",    caption: "Ranní přípravy ženicha" },
      { id: "w2",  src: "/redlichovi/Redlichovi-01823.jpg",                  objectPosition: "center", caption: "Malé posílení před velkým dnem" },
      {
        id: "w3",  src: "/redlichovi/Redlichovi-01746.jpg", portrait: true,  objectPosition: "top",
        comments: [
          { id: "c1", author: "Honza",         text: "Adame, byl jsi tak krásně nervózní. Nikdo z nás to neřekl, ale všichni jsme to viděli. 😄" },
          { id: "c2", author: "Tereza",        text: "Tenhle záběr budu mít na zdi." },
        ],
      },
      {
        id: "w4",  src: "/redlichovi/Redlichovi-01886.jpg",                  objectPosition: "center", caption: "Poslední detail před oltářem",
        comments: [
          { id: "c3", author: "Radek",         text: "Bral jsem to jako čest, kamaráde. Navždy tvůj svědek." },
        ],
      },
      { id: "w5",  src: "/redlichovi/Redlichovi-02148.jpg",                  objectPosition: "center", caption: "Na zdraví — a ať to vyjde!" },
      { id: "w6",  src: "/redlichovi/Redlichovi-02418.jpg",                  objectPosition: "center", caption: "Poslední závan svobody" },
      {
        id: "w7",  src: "/redlichovi/Redlichovi-01717.jpg", portrait: true,  objectPosition: "top",    caption: "Závojem zahalená — a svět se rozzářil",
        comments: [
          { id: "c4", author: "Babička Eva",   text: "Evičko, vypadala jsi jako z pohádky. Brečela jsem a nelituji." },
          { id: "c5", author: "Markéta",       text: "Ten závoj byl úplně dokonalý." },
          { id: "c6", author: "Lucie & Dan",   text: "Moc vám přejeme! Jste nádherný pár." },
        ],
      },
      { id: "w8",  src: "/redlichovi/Redlichovi-02034.jpg",                  objectPosition: "center", caption: "Přátelé jsou rodina, kterou si vybereme" },
      {
        id: "w9",  src: "/redlichovi/Redlichovi-02405.jpg", portrait: true,  objectPosition: "top",    caption: "Poslední závan svobody",
        comments: [
          { id: "c7", author: "Ondřej",        text: "Byl to nejlepší rozlučkový výlet. A tohle byl důstojný závěr." },
        ],
      },
      {
        id: "w10", src: "/redlichovi/Redlichovi-01853.jpg", portrait: true,  objectPosition: "top",    caption: "Šampaňské ráno nevěsty",
        comments: [
          { id: "c8", author: "Kateřina",      text: "Na tenhle brunch budu vzpomínat celý život. Vy dívky jste úžasné." },
          { id: "c9", author: "Veronika",      text: "Evo, ta radost na tvém obličeji říká vše." },
        ],
      },
      { id: "w11", src: "/redlichovi/Redlichovi-01898.jpg",                  objectPosition: "top",    caption: "Holky věděly, co přijde" },
      { id: "w12", src: "/redlichovi/Redlichovi-01696.jpg", portrait: true,  objectPosition: "top",    caption: "Elegance před oltářem" },
    ],
  },
  {
    id: "detaily-w",
    title: "Láska v detailech",
    subtitle: "Malé věci, velký příběh",
    photos: [
      { id: "w13", src: "/redlichovi/Redlichovi-02461.jpg",                  objectPosition: "center", caption: "Podzimní příroda jako kulisa" },
      {
        id: "w14", src: "/redlichovi/Redlichovi-02526.jpg",                  objectPosition: "center", caption: "Bezpečně uloženy, než zazní to slovo",
        comments: [
          { id: "c10", author: "Fotograf Tomáš", text: "Tenhle záběr se mi podařil snad nejlépe z celého dne." },
        ],
      },
      {
        id: "w15", src: "/redlichovi/Redlichovi-02484.jpg", portrait: true,  objectPosition: "top",    caption: "Okamžik věčného slibu",
        comments: [
          { id: "c11", author: "Silvie",        text: "Tento záběr je absolutně dokonalý. Příroda a láska v jednom." },
          { id: "c12", author: "Marek",         text: "Tohle zrámuju a dám vám jako dárek. Nebo si to nechám. 😄" },
        ],
      },
      {
        id: "w16", src: "/redlichovi/Redlichovi-02567.jpg",                  objectPosition: "center", caption: "18. října 2025 — navždy",
        comments: [
          { id: "c13", author: "Maminka",       text: "Ten datum si pamatuji do konce života. Stejně jako tvůj první krůček." },
          { id: "c14", author: "Petr & Jana",   text: "Přejeme vám, ať tenhle den nikdy nezapomenete. My taky ne." },
          { id: "c15", author: "Babička Eva",   text: "Navždy je dlouhá doba. My věříme, že to zvládnete." },
        ],
      },
      { id: "w17", src: "/redlichovi/Redlichovi-02780.jpg",                  objectPosition: "center", caption: "Slzy štěstí — ty nejkrásnější" },
      {
        id: "w18", src: "/redlichovi/Redlichovi-02803.jpg",                  objectPosition: "center", caption: "Ruce, které spolu kráčí světem",
        comments: [
          { id: "c16", author: "Alena",         text: "Ruce řeknou víc než slova. Tohle je láska." },
        ],
      },
      { id: "w19", src: "/redlichovi/Redlichovi-02733.jpg", portrait: true,  objectPosition: "top",    caption: "Gratulace od nejbližších" },
      { id: "w20", src: "/redlichovi/Redlichovi-02791.jpg", portrait: true,  objectPosition: "top",    caption: "Smích a slzy — to je láska" },
    ],
  },
  {
    id: "obrad-w",
    title: "Okamžik ano",
    subtitle: "Slovo, které mění vše",
    photos: [
      {
        id: "w21", src: "/redlichovi/Redlichovi-02603.jpg",                  objectPosition: "center", caption: "Výbuch radosti — novomanželé Adamovi!",
        comments: [
          { id: "c17", author: "Tomáš & Zuzka", text: "Brečeli jsme oba — a vůbec nám to nebylo líto!" },
          { id: "c18", author: "Kamila",         text: "Ta radost v očích se nedá popsat. Jste kouzelní." },
          { id: "c19", author: "Martin",         text: "Gratulujeme! Jste nádherný pár a zasloužíte si každé štěstí." },
          { id: "c20", author: "Lenka",          text: "Vy dva jste stvořeni jeden pro druhého. Tak to prostě je." },
        ],
      },
      {
        id: "w22", src: "/redlichovi/Redlichovi-02823.jpg",                  objectPosition: "center", caption: "Polibek, co zastavil čas",
        comments: [
          { id: "c21", author: "David",          text: "Celý sál vydechl. Byl to krásný okamžik." },
          { id: "c22", author: "Monika",         text: "Tady jsme všichni potleskem chtěli zastavit čas." },
        ],
      },
      {
        id: "w23", src: "/redlichovi/Redlichovi-02707.jpg", portrait: true,  objectPosition: "top",    caption: "Tatínek přivádí nevěstu",
        comments: [
          { id: "c23", author: "Tatínek Pavel",  text: "Byl to nejkrásnější a nejtěžší krok v mém životě zároveň. Jsem na tebe pyšný, Evo." },
          { id: "c24", author: "Maminka Marie",  text: "Tenhle záběr jsem si vytiskla ještě tu noc." },
          { id: "c25", author: "Ondřej",         text: "Evičce záviděl každý." },
        ],
      },
      {
        id: "w24", src: "/redlichovi/Redlichovi-02760.jpg", portrait: true,  objectPosition: "top",    caption: "Na nás a na vše krásné, co nás čeká",
        comments: [
          { id: "c26", author: "Lucie",          text: "Za vás oba až na kraj světa. ❤️ Přejeme vám jen to nejlepší." },
        ],
      },
      {
        id: "w25", src: "/redlichovi/Redlichovi-02862.jpg", portrait: true,  objectPosition: "top",    caption: "Objetí, co trvá navždy",
        comments: [
          { id: "c27", author: "Karel & Petra",  text: "Přejeme vám spoustu takových tichých chvil — jen pro vás dva." },
          { id: "c28", author: "Michaela",       text: "Tohle objetí říká vše, co slova nedovedou." },
        ],
      },
      {
        id: "w26", src: "/redlichovi/Redlichovi-02906.jpg", portrait: true,  objectPosition: "top",    caption: "Novomanželé — poprvé",
        comments: [
          { id: "c29", author: "Babička Eva",    text: "Poprvé novomanželé — a doufám, že navždy. Mám vás ráda." },
        ],
      },
      { id: "w27", src: "/redlichovi/Redlichovi-02660.jpg",                  objectPosition: "center", caption: "Gratulace prší ze všech stran" },
      { id: "w28", src: "/redlichovi/Redlichovi-02676.jpg",                  objectPosition: "center", caption: "Skupinová radost" },
    ],
  },
  {
    id: "zlata-w",
    title: "Zlatá hodinka",
    subtitle: "Světlo, které patřilo jen vám",
    photos: [
      {
        id: "w29", src: "/redlichovi/Redlichovi-03692.jpg",                  objectPosition: "center", caption: "Tenhle západ slunce patřil jen nám",
        comments: [
          { id: "c30", author: "Fotograf Tomáš", text: "Tohle bylo přesně to světlo, na které jsem celý den čekal." },
          { id: "c31", author: "Jana",           text: "Jakoby příroda věděla, co se ten den děje." },
        ],
      },
      {
        id: "w30", src: "/redlichovi/Redlichovi-03159.jpg", portrait: true,  objectPosition: "top",    caption: "Tichá chvíle jen pro nás",
        comments: [
          { id: "c32", author: "Veronika",       text: "Tahle tichá chvíle v záběru — to je věčnost." },
        ],
      },
      {
        id: "w31", src: "/redlichovi/Redlichovi-03193.jpg",                  objectPosition: "center", caption: "Vstříc celému světu — spolu",
        comments: [
          { id: "c33", author: "Radek & Simona", text: "Spolu vstříc světu — a svět nemá šanci! 😄 Milujeme vás oba." },
          { id: "c34", author: "Tomáš",          text: "Tak se chodí do života. Gratulujeme!" },
        ],
      },
      { id: "w32", src: "/redlichovi/Redlichovi-03282.jpg",                  objectPosition: "top",    caption: "Ten pohled říká víc než tisíc slov" },
      { id: "w33", src: "/redlichovi/Redlichovi-03295.jpg",                  objectPosition: "center", caption: "Dvě srdce, jedna láska" },
      {
        id: "w34", src: "/redlichovi/Redlichovi-03327.jpg", portrait: true,  objectPosition: "top",    caption: "Promenáda šťastných",
        comments: [
          { id: "c35", author: "Lucie",          text: "Takhle vypadá štěstí, když jde ulicí." },
        ],
      },
      {
        id: "w35", src: "/redlichovi/Redlichovi-03557.jpg",                  objectPosition: "center", caption: "Kouzelný podvečer v zeleni",
        comments: [
          { id: "c36", author: "Alena & Mirek",  text: "Ta zahrada vám sedla jako šitá na míru. Krásné." },
          { id: "c37", author: "Petra",          text: "Tenhle záběr mám jako tapetu v telefonu. Snad vám to nevadí. 😊" },
        ],
      },
      { id: "w36", src: "/redlichovi/Redlichovi-03354.jpg", portrait: true,  objectPosition: "top",    caption: "Mezi stromy a láskou" },
      { id: "w37", src: "/redlichovi/Redlichovi-03409.jpg",                  objectPosition: "center", caption: "Zlatá hodinka v podzimním světle" },
      { id: "w38", src: "/redlichovi/Redlichovi-03428.jpg",                  objectPosition: "center", caption: "Naše cesta — společně do neznáma" },
      {
        id: "w39", src: "/redlichovi/Redlichovi-03443.jpg", portrait: true,  objectPosition: "top",    caption: "Do konce světa a zase zpátky",
        comments: [
          { id: "c38", author: "Karel",          text: "Na váš přípitěk jsem si připravoval řeč dva týdny. A stejně jsem plakal." },
        ],
      },
      {
        id: "w40", src: "/redlichovi/Redlichovi-03586.jpg", portrait: true,  objectPosition: "top",    caption: "Jen vy dva a podzimní světlo",
        comments: [
          { id: "c39", author: "Tomáš & Zuzka",  text: "Do konce světa? My půjdeme s vámi klidně i zpátky. Milujeme vás!" },
          { id: "c40", author: "Martina",         text: "Tenhle záběr vystihuje váš vztah dokonale." },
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
        id: "w41", src: "/redlichovi/Redlichovi-04759.jpg",                  objectPosition: "center", caption: "Tanec, co nikdy neskončí",
        comments: [
          { id: "c42", author: "DJ Marek",        text: "Byl to jeden z nejkrásnějších večerů, co jsem hrál. Díky za pozvání." },
          { id: "c43", author: "Lenka",           text: "Tancovali jste tak krásně, jako by tam jiní nebyli." },
        ],
      },
      {
        id: "w42", src: "/redlichovi/Redlichovi-04666.jpg",                  objectPosition: "center", caption: "První tanec — a nezapomenout dýchat",
        comments: [
          { id: "c44", author: "Maminka Marie",   text: "Adame, tenhle tanec byl dokonalý. Cvičení se vyplatilo!" },
          { id: "c45", author: "Tatínek Pavel",   text: "Brečel jsem i při prvním tanci. Takový jsem. 😄" },
          { id: "c46", author: "Kamarádi",        text: "Gratulujeme! Ten první tanec byl jako z filmů. Vážně." },
        ],
      },
      {
        id: "w43", src: "/redlichovi/Redlichovi-04823.jpg",                  objectPosition: "center", caption: "Prskavky a úsměvy — na věky",
        comments: [
          { id: "c47", author: "Simona",          text: "Ta prskavková fotka je naprosto magická. Rámování perfektní." },
        ],
      },
      {
        id: "w44", src: "/redlichovi/Redlichovi-04529.jpg", portrait: true,  objectPosition: "top",    caption: "Pod světýlky, spolu navždy",
        comments: [
          { id: "c48", author: "Celá rodina",     text: "Pod těmi světýlky bylo vidět, jak moc se milujete. Navždy váš tým. ❤️" },
          { id: "c49", author: "Jana & Petr",     text: "Takhle vypadá konec dokonalého dne." },
          { id: "c50", author: "Babička Eva",     text: "Svítíte oba. Světýlka jsou navíc. Mám vás moc ráda." },
        ],
      },
      { id: "w45", src: "/redlichovi/Redlichovi-04547.jpg", portrait: true,  objectPosition: "top",    caption: "Pohled do davu přátel" },
      { id: "w46", src: "/redlichovi/Redlichovi-04851.jpg",                  objectPosition: "center", caption: "Noční chvíle, nezapomenutelné" },
      { id: "w47", src: "/redlichovi/Redlichovi-04632.jpg", portrait: true,  objectPosition: "top",    caption: "Ještě jeden tanec — proč ne?" },
      { id: "w48", src: "/redlichovi/Redlichovi-04873.jpg",                  objectPosition: "center", caption: "Tiché objetí uprostřed večera" },
      { id: "w49", src: "/redlichovi/Redlichovi-04591.jpg", portrait: true,  objectPosition: "top",    caption: "Poslední záběr zlaté hodinky" },
      { id: "w50", src: "/redlichovi/Redlichovi-04759.jpg",                  objectPosition: "center", caption: "Dobrá noc — a na věky ano" },
      { id: "w51", src: "/redlichovi/Redlichovi-04666.jpg",                  objectPosition: "center", caption: "Pohled do davu přátel" },
      { id: "w52", src: "/redlichovi/Redlichovi-04529.jpg", portrait: true,  objectPosition: "top",    caption: "Svítíte oba — světla jsou navíc" },
    ],
  },
];
