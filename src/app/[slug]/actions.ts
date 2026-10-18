"use server";

import { cookies, headers } from "next/headers";
import { API_BASE, albumCookieName } from "@/lib/albumAccess";

export type UnlockState = { ok: boolean; error?: string };

/**
 * Server action: ověří heslo na BE a uloží token do httpOnly cookie.
 * Token se nikdy nedostane do JS v prohlížeči.
 */
export async function unlockAlbum(slug: string, _prev: UnlockState, formData: FormData): Promise<UnlockState> {
  const password = String(formData.get("password") ?? "").trim();
  if (!password) return { ok: false, error: "Zadejte heslo." };

  const h = await headers();
  const fwd = h.get("x-forwarded-for") ?? h.get("x-real-ip") ?? "";

  let res: Response;
  try {
    res = await fetch(`${API_BASE}/weddings/${encodeURIComponent(slug)}/unlock`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(fwd ? { "X-Forwarded-For": fwd } : {}) },
      body: JSON.stringify({ password }),
      cache: "no-store",
    });
  } catch {
    return { ok: false, error: "Nepodařilo se spojit se serverem. Zkuste to prosím znovu." };
  }

  if (res.status === 401) return { ok: false, error: "Nesprávné heslo." };
  if (res.status === 429) return { ok: false, error: "Příliš mnoho pokusů. Zkuste to za pár minut." };
  if (!res.ok) return { ok: false, error: "Něco se pokazilo. Zkuste to prosím znovu." };

  const data = (await res.json()) as { token: string | null; expiresAt: string | null };
  if (data.token) {
    const jar = await cookies();
    jar.set(albumCookieName(slug), data.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      expires: data.expiresAt ? new Date(data.expiresAt) : undefined,
    });
  }
  return { ok: true };
}
