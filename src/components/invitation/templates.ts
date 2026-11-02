/**
 * Katalog šablon pozvánek. Id se ukládá na BE (WeddingSite.invitationTemplateId / GuestInvitation.templateId),
 * proto id neměnit. Fotky jsou zatím ukázkové (public/redlichovi-tm); vlastní fotka páru přijde později.
 */
export type InvitationLayout = "arch" | "fullbleed" | "framed" | "round" | "type" | "split" | "polaroid" | "monogram" | "bottom";

export type InvitationTemplate = {
  id: string;
  name: string;
  description: string;
  layout: InvitationLayout;
  photo?: string;
  /** pozadí stránky */
  bg: string;
  /** pozadí karty */
  card: string;
  text: string;
  muted: string;
  accent: string;
  /** tlačítko */
  button: string;
  buttonText: string;
  heading: string;
  body: string;
  italic?: boolean;
  uppercaseNames?: boolean;
};

const P = (f: string) => `/redlichovi-tm/Redlichovi-${f}.jpg`;
const CORMORANT = "'Cormorant Garamond', serif";
const PLAYFAIR = "'Playfair Display', serif";
const LATO = "'Lato', sans-serif";
const DM = "'DM Sans', sans-serif";
const RALEWAY = "'Raleway', sans-serif";

export const INVITATION_TEMPLATES: InvitationTemplate[] = [
  { id: "svetlo", name: "Světlo", description: "Krémová, oblouk s fotkou, jemné písmo", layout: "arch", photo: P("02791"),
    bg: "#f6f1e8", card: "#fffdf8", text: "#3f3a33", muted: "#857b6d", accent: "#b59a6a", button: "#3f3a33", buttonText: "#fff",
    heading: CORMORANT, body: LATO, italic: true },
  { id: "zlato", name: "Zlato", description: "Tmavá s fotkou přes celou plochu a zlatými detaily", layout: "fullbleed", photo: P("02739"),
    bg: "#14110d", card: "#1d1914", text: "#f3e9d6", muted: "#c9b894", accent: "#d4af6a", button: "#d4af6a", buttonText: "#14110d",
    heading: PLAYFAIR, body: LATO },
  { id: "louka", name: "Louka", description: "Šalvějově zelená, fotka v rámečku", layout: "framed", photo: P("02681"),
    bg: "#e6ebe0", card: "#f7f8f3", text: "#33402f", muted: "#6f7d68", accent: "#7d9270", button: "#4b5e45", buttonText: "#fff",
    heading: CORMORANT, body: LATO, italic: true },
  { id: "romance", name: "Romance", description: "Pudrově růžová s kulatou fotkou", layout: "round", photo: P("02484"),
    bg: "#f7e9e6", card: "#fff8f6", text: "#5b3a3a", muted: "#9b7470", accent: "#c98f8a", button: "#8f5551", buttonText: "#fff",
    heading: CORMORANT, body: RALEWAY, italic: true },
  { id: "cista", name: "Čistá", description: "Bílá, jen typografie, nic navíc", layout: "type",
    bg: "#ffffff", card: "#ffffff", text: "#111111", muted: "#6b6b6b", accent: "#111111", button: "#111111", buttonText: "#fff",
    heading: DM, body: DM, uppercaseNames: true },
  { id: "noc", name: "Letní noc", description: "Hluboká modrá, večerní fotka", layout: "fullbleed", photo: P("04397-2"),
    bg: "#101a2b", card: "#16233a", text: "#eef2f8", muted: "#a9b6cc", accent: "#c6d3e8", button: "#eef2f8", buttonText: "#101a2b",
    heading: PLAYFAIR, body: DM, italic: true },
  { id: "terakota", name: "Terakota", description: "Teplé zemité barvy, fotka vedle textu", layout: "split", photo: P("01898"),
    bg: "#f3e6da", card: "#fbf4ee", text: "#4a2c1e", muted: "#8a6553", accent: "#b8643f", button: "#b8643f", buttonText: "#fff",
    heading: CORMORANT, body: RALEWAY, uppercaseNames: true },
  { id: "polaroid", name: "Polaroid", description: "Papírová textura a fotka jako z alba", layout: "polaroid", photo: P("04220-2"),
    bg: "#e9dfcf", card: "#f5efe4", text: "#3b342b", muted: "#7a6e5e", accent: "#a2876a", button: "#3b342b", buttonText: "#fff",
    heading: PLAYFAIR, body: LATO, italic: true },
  { id: "klasika", name: "Klasika", description: "Slonová kost, dvojitý rámeček a monogram", layout: "monogram",
    bg: "#efe8da", card: "#fbf8f1", text: "#2f2a24", muted: "#7b7266", accent: "#9c8456", button: "#2f2a24", buttonText: "#fff",
    heading: PLAYFAIR, body: CORMORANT },
  { id: "olivy", name: "Olivový háj", description: "Olivová zelená, fotka na konci", layout: "bottom", photo: P("02576"),
    bg: "#dfe0cd", card: "#f4f4ea", text: "#3a3d27", muted: "#6f7352", accent: "#7c8040", button: "#5b5e2f", buttonText: "#fff",
    heading: CORMORANT, body: DM, italic: true },
  { id: "levandule", name: "Levandule", description: "Jemná fialová a oblouk", layout: "arch", photo: P("04318-2"),
    bg: "#ece8f3", card: "#faf8fd", text: "#3c3550", muted: "#7c7393", accent: "#9a8bc0", button: "#5c4f80", buttonText: "#fff",
    heading: CORMORANT, body: RALEWAY, italic: true },
  { id: "dort", name: "Sladká", description: "Broskvová, hravá, s kulatou fotkou", layout: "round", photo: P("03665"),
    bg: "#fbe9dc", card: "#fff7f1", text: "#5a3b2a", muted: "#9a7663", accent: "#e09b6f", button: "#c9774a", buttonText: "#fff",
    heading: PLAYFAIR, body: LATO },
];

export const DEFAULT_TEMPLATE_ID = "svetlo";

export function resolveInvitationTemplate(id?: string | null): InvitationTemplate {
  return INVITATION_TEMPLATES.find((t) => t.id === id) ?? INVITATION_TEMPLATES[0];
}
