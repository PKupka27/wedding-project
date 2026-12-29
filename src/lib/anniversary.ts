import { cookies } from "next/headers";
import { API_BASE, albumCookieName } from "@/lib/albumAccess";
import type { WeddingApiResponse } from "@/types/wedding";

/**
 * Stránka výročí je za feature flagem. Bez NEXT_PUBLIC_ANNIVERSARY_ENABLED=true se v UI nic nemění
 * (route /{slug}/vyroci vrací 404, nezobrazí se záložka ve správě ani volba e-mailu ve vzkazníku).
 * BE má vlastní vypínače (ANNIVERSARY_ENABLED + přepínače jednotlivých rozšíření).
 */
export const ANNIVERSARY_ENABLED = process.env.NEXT_PUBLIC_ANNIVERSARY_ENABLED === "true";

export type AnniversaryPost = { id: string; author: string; text: string; createdAt: string; photos: string[] };

export type AnniversaryMilestone = {
  id: string;
  year: number;
  type: string;
  title: string;
  description: string;
  photos: string[];
  createdAt: string;
};

export type AnniversaryView = {
  slug: string;
  partner1Name: string;
  partner2Name: string;
  weddingDate: string;
  year: number;
  phase: "NOT_YET" | "OPEN" | "CLOSED";
  opensOn: string;
  closesOn: string;
  photosEnabled: boolean;
  maxPhotos: number;
  maxBytes: number;
  allowedTypes: string[];
  consentText: string;
  posts: AnniversaryPost[];
  secretMessagesEnabled?: boolean;
  secretMessagesAccepting?: boolean;
  sealedSecretCount?: number;
  coupleUpdatesEnabled?: boolean;
  coupleUpdates?: AnniversaryMilestone[];
  canSubscribe?: boolean;
};

export type AnniversaryFetch =
  | { status: "ok"; data: AnniversaryView }
  | { status: "unauthorized" | "locked" | "notfound" | "error" };

export async function fetchWeddingForAnniversary(slug: string): Promise<WeddingApiResponse | null> {
  const token = (await cookies()).get(albumCookieName(slug))?.value;
  try {
    const res = await fetch(`${API_BASE}/weddings/${encodeURIComponent(slug)}`, {
      cache: "no-store",
      headers: token ? { "X-Album-Token": token } : undefined,
    });
    return res.ok ? res.json() : null;
  } catch {
    return null;
  }
}

export async function fetchAnniversary(slug: string): Promise<AnniversaryFetch> {
  const token = (await cookies()).get(albumCookieName(slug))?.value;
  try {
    const res = await fetch(`${API_BASE}/weddings/${encodeURIComponent(slug)}/anniversary`, {
      cache: "no-store",
      headers: token ? { "X-Album-Token": token } : undefined,
    });
    if (res.ok) return { status: "ok", data: await res.json() };
    if (res.status === 401) return { status: "unauthorized" };
    if (res.status === 403) return { status: "locked" };
    if (res.status === 404) return { status: "notfound" };
    return { status: "error" };
  } catch {
    return { status: "error" };
  }
}

const MONTHS_CS = ["ledna", "února", "března", "dubna", "května", "června", "července", "srpna", "září", "října", "listopadu", "prosince"];

/** „2026-06-13“ → „13. června 2026“ (bez posunů časových pásem). */
export function czDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return y && m && d ? `${d}. ${MONTHS_CS[m - 1]} ${y}` : iso;
}

/** 1 rok, 2 roky, 5 let */
export function czYears(n: number): string {
  return n === 1 ? "1 rok" : n >= 2 && n <= 4 ? `${n} roky` : `${n} let`;
}
