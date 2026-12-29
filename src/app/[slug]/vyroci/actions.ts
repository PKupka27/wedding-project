"use server";

import { cookies, headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { API_BASE, albumCookieName } from "@/lib/albumAccess";
import { ANNIVERSARY_ENABLED } from "@/lib/anniversary";

export type PostState = { ok: boolean; error?: string; pending?: boolean; unlocksOn?: string };

async function call(slug: string, path: string, body: unknown): Promise<Response> {
  const token = (await cookies()).get(albumCookieName(slug))?.value;
  const h = await headers();
  const fwd = h.get("x-forwarded-for") ?? h.get("x-real-ip") ?? "";
  return fetch(`${API_BASE}/weddings/${encodeURIComponent(slug)}/anniversary${path}`, {
    method: "POST",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { "X-Album-Token": token } : {}),
      ...(fwd ? { "X-Forwarded-For": fwd } : {}),
    },
    body: JSON.stringify(body),
  });
}

function errorFor(status: number): string {
  if (status === 429) return "Příliš mnoho pokusů. Zkuste to prosím za pár minut.";
  if (status === 409) return "Příspěvky se teď nepřijímají.";
  if (status === 401) return "Album je chráněné heslem, otevřete ho prosím znovu.";
  if (status === 404) return "Stránka výročí není k dispozici.";
  if (status === 413) return "Fotka je příliš velká.";
  return "Něco se pokazilo. Zkuste to prosím znovu.";
}

/** Presigned PUT URL pro jednu fotku (server action kvůli httpOnly cookie s tokenem alba). */
export async function presignAnniversaryPhoto(slug: string, contentType: string, size: number)
  : Promise<{ ok: true; uploadUrl: string; publicUrl: string } | { ok: false; error: string }> {
  if (!ANNIVERSARY_ENABLED) return { ok: false, error: errorFor(404) };
  try {
    const res = await call(slug, "/photo-upload-url", { contentType, size });
    if (!res.ok) return { ok: false, error: errorFor(res.status) };
    const d = (await res.json()) as { uploadUrl: string; publicUrl: string };
    return { ok: true, uploadUrl: d.uploadUrl, publicUrl: d.publicUrl };
  } catch {
    return { ok: false, error: "Nepodařilo se spojit se serverem." };
  }
}

/** Presigned PUT URL pro fotku ke skrytému vzkazu (před 1. výročím). */
export async function presignSecretMessagePhoto(slug: string, contentType: string, size: number)
  : Promise<{ ok: true; uploadUrl: string; publicUrl: string } | { ok: false; error: string }> {
  if (!ANNIVERSARY_ENABLED) return { ok: false, error: errorFor(404) };
  try {
    const res = await call(slug, "/secret-messages/photo-upload-url", { contentType, size });
    if (!res.ok) return { ok: false, error: errorFor(res.status) };
    const d = (await res.json()) as { uploadUrl: string; publicUrl: string };
    return { ok: true, uploadUrl: d.uploadUrl, publicUrl: d.publicUrl };
  } catch {
    return { ok: false, error: "Nepodařilo se spojit se serverem." };
  }
}

export async function submitSecretMessage(slug: string, input: {
  guestName: string; text: string; photoUrls: string[]; website: string;
}): Promise<PostState> {
  if (!ANNIVERSARY_ENABLED) return { ok: false, error: errorFor(404) };
  const guestName = input.guestName.trim();
  const text = input.text.trim();
  if (!guestName) return { ok: false, error: "Zadejte prosím své jméno." };
  if (!text) return { ok: false, error: "Napište prosím vzkaz." };
  try {
    const res = await call(slug, "/secret-messages", { ...input, guestName, text });
    if (res.status === 409) return { ok: false, error: "Skryté vzkazy k 1. výročí se už nepřijímají." };
    if (!res.ok) return { ok: false, error: errorFor(res.status) };
    const d = (await res.json()) as { unlocksOn?: string };
    revalidatePath(`/${slug}/vyroci`);
    return { ok: true, unlocksOn: d.unlocksOn };
  } catch {
    return { ok: false, error: "Nepodařilo se spojit se serverem." };
  }
}

export async function submitAnniversaryPost(slug: string, input: {
  guestName: string; text: string; showToGuests: boolean; photoUrls: string[]; website: string;
}): Promise<PostState> {
  if (!ANNIVERSARY_ENABLED) return { ok: false, error: errorFor(404) };
  const guestName = input.guestName.trim();
  const text = input.text.trim();
  if (!guestName) return { ok: false, error: "Zadejte prosím své jméno." };
  if (!text) return { ok: false, error: "Napište prosím vzkaz." };
  try {
    const res = await call(slug, "/posts", { ...input, guestName, text });
    if (!res.ok) return { ok: false, error: errorFor(res.status) };
    const d = (await res.json()) as { pending?: boolean };
    revalidatePath(`/${slug}/vyroci`);
    return { ok: true, pending: !!d.pending };
  } catch {
    return { ok: false, error: "Nepodařilo se spojit se serverem." };
  }
}

export async function subscribeAnniversary(slug: string, input: { email: string; consent: boolean; website: string }): Promise<PostState> {
  if (!ANNIVERSARY_ENABLED) return { ok: false, error: errorFor(404) };
  if (!input.consent) return { ok: false, error: "Pro odběr je potřeba souhlas." };
  try {
    const res = await call(slug, "/subscribe", input);
    if (res.status === 400) return { ok: false, error: "Zadejte prosím platný e-mail a potvrďte souhlas." };
    if (res.status === 409) return { ok: false, error: "Připomenutí už nelze nastavit nebo je seznam plný." };
    if (!res.ok) return { ok: false, error: errorFor(res.status) };
    return { ok: true };
  } catch {
    return { ok: false, error: "Nepodařilo se spojit se serverem." };
  }
}

export type AnniversaryOffer = {
  available: boolean;
  consentText?: string;
  secretMessagesAccepting: boolean;
  opensOn?: string;
  photosEnabled?: boolean;
  maxPhotos?: number;
  maxBytes?: number;
};

/** Je pro tuto svatbu k dispozici připomenutí výročí e-mailem nebo skrytý vzkaz? (pro vzkazník) */
export async function anniversaryOfferFor(slug: string): Promise<AnniversaryOffer> {
  if (!ANNIVERSARY_ENABLED) return { available: false, secretMessagesAccepting: false };
  try {
    const token = (await cookies()).get(albumCookieName(slug))?.value;
    const res = await fetch(`${API_BASE}/weddings/${encodeURIComponent(slug)}/anniversary`, {
      cache: "no-store",
      headers: token ? { "X-Album-Token": token } : undefined,
    });
    if (!res.ok) return { available: false, secretMessagesAccepting: false };
    const d = (await res.json()) as {
      consentText?: string;
      phase?: string;
      canSubscribe?: boolean;
      secretMessagesAccepting?: boolean;
      opensOn?: string;
      photosEnabled?: boolean;
      maxPhotos?: number;
      maxBytes?: number;
    };
    const canSub = d.canSubscribe ?? d.phase === "NOT_YET";
    return {
      available: !!canSub,
      consentText: d.consentText,
      secretMessagesAccepting: !!d.secretMessagesAccepting,
      opensOn: d.opensOn,
      photosEnabled: d.photosEnabled,
      maxPhotos: d.maxPhotos,
      maxBytes: d.maxBytes,
    };
  } catch {
    return { available: false, secretMessagesAccepting: false };
  }
}
