"use server";

import { cookies, headers } from "next/headers";
import { revalidatePath } from "next/cache";

const API = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5002/api";

export type FormState = { ok: boolean; error?: string; message?: string };

export async function editCookieName(slug: string) {
  return `dztn_edit_${slug.replace(/[^a-z0-9]/gi, "")}`;
}

async function token(slug: string) {
  return (await cookies()).get(await editCookieName(slug))?.value;
}

/** Volání admin API s edit tokenem z httpOnly cookie. */
export async function adminFetch(slug: string, path: string, init?: RequestInit) {
  const t = await token(slug);
  return fetch(`${API}/weddings/${encodeURIComponent(slug)}/admin${path}`, {
    ...init,
    cache: "no-store",
    headers: { "Content-Type": "application/json", ...(t ? { "X-Edit-Token": t } : {}), ...(init?.headers ?? {}) },
  });
}

export async function login(slug: string, _p: FormState, fd: FormData): Promise<FormState> {
  const pin = String(fd.get("pin") ?? "").trim();
  if (!pin) return { ok: false, error: "Zadejte PIN." };
  const fwd = (await headers()).get("x-forwarded-for") ?? "";
  let res: Response;
  try {
    res = await fetch(`${API}/weddings/${encodeURIComponent(slug)}/admin/session`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(fwd ? { "X-Forwarded-For": fwd } : {}) },
      body: JSON.stringify({ pin }),
      cache: "no-store",
    });
  } catch {
    return { ok: false, error: "Server je nedostupný." };
  }
  if (res.status === 401) return { ok: false, error: "Nesprávný PIN." };
  if (res.status === 429) return { ok: false, error: "Příliš mnoho pokusů. Zkuste to za pár minut." };
  if (!res.ok) return { ok: false, error: "Přihlášení se nezdařilo." };
  const { token: t, expiresAt } = await res.json();
  (await cookies()).set(await editCookieName(slug), t, {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/",
    expires: expiresAt ? new Date(expiresAt) : undefined,
  });
  revalidatePath(`/${slug}/sprava`);
  return { ok: true };
}

export async function logout(slug: string) {
  (await cookies()).delete(await editCookieName(slug));
  revalidatePath(`/${slug}/sprava`);
}

export async function saveSettings(slug: string, _p: FormState, fd: FormData): Promise<FormState> {
  const body: Record<string, unknown> = {
    audioBackgroundUrl: String(fd.get("audioBackgroundUrl") ?? ""),
    closingQuote: String(fd.get("closingQuote") ?? ""),
  };
  const mode = String(fd.get("passwordMode") ?? "keep");
  const pw = String(fd.get("albumPassword") ?? "").trim();
  if (mode === "set") {
    if (pw.length < 4) return { ok: false, error: "Heslo musí mít aspoň 4 znaky." };
    body.albumPassword = pw;
  } else if (mode === "remove") {
    body.removeAlbumPassword = true;
  }
  const res = await adminFetch(slug, "/settings", { method: "PATCH", body: JSON.stringify(body) });
  if (res.status === 401) return { ok: false, error: "Přihlášení vypršelo, přihlaste se znovu." };
  if (!res.ok) {
    const e = await res.json().catch(() => null);
    return { ok: false, error: e?.message ?? "Uložení se nezdařilo." };
  }
  revalidatePath(`/${slug}/sprava`);
  return { ok: true, message: "Uloženo ✓" };
}

export async function setMessageApproved(slug: string, messageId: string, approved: boolean) {
  await adminFetch(slug, `/messages/${encodeURIComponent(messageId)}`, {
    method: "PATCH",
    body: JSON.stringify({ approved }),
  });
  revalidatePath(`/${slug}/sprava`);
}

// ── Fotky alba (privátní S3) ─────────────────────────────────────────────────

export type UploadTicket = { key: string; thumbKey: string; uploadUrl: string; thumbUploadUrl: string };

export async function photoUploadUrl(slug: string, contentType: string, size: number, thumbSize: number)
  : Promise<{ ok: true; ticket: UploadTicket } | { ok: false; error: string }> {
  const r = await adminFetch(slug, "/photos/upload-url", { method: "POST", body: JSON.stringify({ contentType, size, thumbSize }) });
  if (r.status === 401) return { ok: false, error: "Přihlášení vypršelo, zadejte PIN znovu." };
  if (r.status === 503) return { ok: false, error: "Nahrávání fotek zatím není zapnuté." };
  if (!r.ok) return { ok: false, error: "Fotku nelze nahrát (typ nebo velikost)." };
  return { ok: true, ticket: await r.json() };
}

export async function registerPhoto(slug: string, body: {
  key: string; thumbKey: string; chapter: string; width: number; height: number;
}): Promise<FormState> {
  const r = await adminFetch(slug, "/photos", { method: "POST", body: JSON.stringify(body) });
  if (!r.ok) return { ok: false, error: "Fotku se nepodařilo uložit." };
  revalidatePath(`/${slug}`);
  return { ok: true };
}

export async function deletePhoto(slug: string, photoId: string) {
  await adminFetch(slug, `/photos/${encodeURIComponent(photoId)}`, { method: "DELETE" });
  revalidatePath(`/${slug}/sprava`);
  revalidatePath(`/${slug}`);
}
