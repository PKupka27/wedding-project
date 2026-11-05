/** Pozvánky a přípravný web – typy a server-side volání BE (wedding-be invitation/*). */
import { API_BASE } from "@/lib/albumAccess";

export type ProgramItem = { time?: string | null; title: string; place?: string | null; address?: string | null; mapUrl?: string | null; note?: string | null };
export type InfoBlock = { type: string; title?: string | null; text?: string | null; url?: string | null };
export type Contact = { name: string; role?: string | null; phone?: string | null };
export type MealOption = { id: string; label: string; description?: string | null };
export type Person = { name?: string | null; mealId?: string | null; diet?: string | null };

export type SiteView = {
  slug: string; partner1Name: string; partner2Name: string; weddingDate?: string | null;
  published: boolean; headline?: string | null; intro?: string | null; invitationText?: string | null;
  invitationTemplateId?: string | null; rsvpDeadline?: string | null;
  program: ProgramItem[]; infoBlocks: InfoBlock[]; contacts: Contact[]; weddingId: string; siteUrl: string;
  mealOptions?: MealOption[]; coverUrl?: string | null;
  /** host potvrdil účast dřív, než pár přidal jídla – chybí mu výběr */
  needsMealChoice?: boolean;
};

export type RsvpResponse = { attending: boolean; peopleCount: number; guestNames?: string | null; message?: string | null; updatedAt?: string | null; people?: Person[] };

export type InvitationView = {
  slug: string; partner1Name: string; partner2Name: string; weddingDate?: string | null;
  addressee: string; maxPeople: number; templateId?: string | null; invitationText?: string | null;
  rsvpDeadline?: string | null; rsvpOpen: boolean; siteAvailable: boolean;
  firstTime?: string | null; firstPlace?: string | null; firstAddress?: string | null; firstMapUrl?: string | null;
  response?: RsvpResponse | null; weddingStatus: string;
  mealOptions?: MealOption[]; coverUrl?: string | null;
  /** host potvrdil účast dřív, než pár přidal jídla – chybí mu výběr */
  needsMealChoice?: boolean;
};

export type AdminInvitation = {
  id: string; addressee: string; maxPeople: number; email?: string | null; note?: string | null; templateId?: string | null;
  url: string; invitedAt?: string | null; createdAt?: string | null; response?: RsvpResponse | null;
  needsMealChoice?: boolean;
};

export type InvitationSummary = {
  invitations: number; attending: number; declined: number; pending: number;
  attendingPeople: number; invitedPeople: number; notSent: number;
  meals?: { id: string; label: string; count: number }[]; withDiet?: number; withoutMeal?: number;
};

export const INFO_TYPES: { id: string; label: string; icon: string }[] = [
  { id: "ACCOMMODATION", label: "Ubytování", icon: "🛏" },
  { id: "TRANSPORT", label: "Doprava", icon: "🚗" },
  { id: "PARKING", label: "Parkování", icon: "🅿" },
  { id: "DRESSCODE", label: "Dress code", icon: "👗" },
  { id: "GIFTS", label: "Dary", icon: "🎁" },
  { id: "OTHER", label: "Další informace", icon: "✦" },
];

/** Veřejný web svatby (jen publikovaný). guestToken = odkaz z pozvánky obejde heslo alba. */
export async function fetchSite(slug: string, opts: { albumToken?: string; guestToken?: string; fwd?: string } = {}): Promise<SiteView | null> {
  try {
    const headers: Record<string, string> = {};
    if (opts.albumToken) headers["X-Album-Token"] = opts.albumToken;
    if (opts.guestToken) headers["X-Guest-Token"] = opts.guestToken;
    if (opts.fwd) headers["X-Forwarded-For"] = opts.fwd;
    const res = await fetch(`${API_BASE}/weddings/${encodeURIComponent(slug)}/site`, { cache: "no-store", headers });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export async function fetchInvitation(slug: string, token: string, fwd?: string): Promise<InvitationView | null | "limited"> {
  try {
    const res = await fetch(`${API_BASE}/weddings/${encodeURIComponent(slug)}/invitations/${encodeURIComponent(token)}`, {
      cache: "no-store", headers: fwd ? { "X-Forwarded-For": fwd } : undefined,
    });
    if (res.status === 429) return "limited";
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

/** „4 osoby“, „1 osoba“, „5 osob“ */
export function osob(n: number) {
  return `${n} ${n === 1 ? "osoba" : n >= 2 && n <= 4 ? "osoby" : "osob"}`;
}

/** Stejná logika jako BE MealFollowUp: přijdou, jídla existují a některé osobě chybí platné jídlo. */
export function missingMeal(r: RsvpResponse | null | undefined, meals: { id: string }[]): boolean {
  if (!r?.attending || meals.length === 0 || r.peopleCount < 1) return false;
  const ids = new Set(meals.map((m) => m.id));
  const chosen = (r.people ?? []).filter((p) => p.mealId && ids.has(p.mealId)).length;
  return chosen < r.peopleCount;
}
