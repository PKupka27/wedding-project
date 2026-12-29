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

/** Poděkování za dary (dřív editovatelné přímo v albu). Prázdný text = smazat. */
export async function saveGiftThanks(slug: string, _p: FormState, fd: FormData): Promise<FormState> {
  const giftThanks = String(fd.get("giftThanks") ?? "").trim();
  if (giftThanks.length > 800) return { ok: false, error: "Poděkování může mít nejvýš 800 znaků." };
  const res = await adminFetch(slug, "/settings", { method: "PATCH", body: JSON.stringify({ giftThanks }) });
  if (res.status === 401) return { ok: false, error: "Přihlášení vypršelo, přihlaste se znovu." };
  if (!res.ok) {
    const e = await res.json().catch(() => null);
    return { ok: false, error: e?.message ?? "Uložení se nezdařilo." };
  }
  revalidatePath(`/${slug}/sprava`);
  revalidatePath(`/${slug}`);
  return { ok: true, message: giftThanks ? "Uloženo ✓ – hosté ho uvidí v albu u fotky darů." : "Poděkování smazáno ✓" };
}

export async function setMessageApproved(slug: string, messageId: string, approved: boolean) {
  await adminFetch(slug, `/messages/${encodeURIComponent(messageId)}`, {
    method: "PATCH",
    body: JSON.stringify({ approved }),
  });
  revalidatePath(`/${slug}/sprava`);
}

// ── Výročí svatby: moderace příspěvků (BE /admin/anniversary, za feature flagem) ──

export async function setAnniversaryStatus(slug: string, postId: string, status: "APPROVED" | "HIDDEN") {
  await adminFetch(slug, `/anniversary/posts/${encodeURIComponent(postId)}`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
  revalidatePath(`/${slug}/sprava`);
  revalidatePath(`/${slug}/vyroci`);
}

export async function deleteAnniversaryPost(slug: string, postId: string) {
  await adminFetch(slug, `/anniversary/posts/${encodeURIComponent(postId)}`, { method: "DELETE" });
  revalidatePath(`/${slug}/sprava`);
  revalidatePath(`/${slug}/vyroci`);
}

export async function deleteSecretMessage(slug: string, secretId: string) {
  await adminFetch(slug, `/anniversary/secret-messages/${encodeURIComponent(secretId)}`, { method: "DELETE" });
  revalidatePath(`/${slug}/sprava`);
}

export async function presignMilestonePhoto(slug: string, contentType: string, size: number)
  : Promise<{ ok: true; uploadUrl: string; publicUrl: string } | { ok: false; error: string }> {
  try {
    const r = await adminFetch(slug, "/anniversary/milestones/photo-upload-url", {
      method: "POST",
      body: JSON.stringify({ contentType, size }),
    });
    if (r.status === 401) return { ok: false, error: "Přihlášení vypršelo, zadejte PIN znovu." };
    if (r.status === 413) return { ok: false, error: "Fotka je příliš velká." };
    if (!r.ok) return { ok: false, error: "Fotku se nepodařilo nahrát." };
    const d = (await r.json()) as { uploadUrl: string; publicUrl: string };
    return { ok: true, uploadUrl: d.uploadUrl, publicUrl: d.publicUrl };
  } catch {
    return { ok: false, error: "Nepodařilo se spojit se serverem." };
  }
}

export async function createMilestone(slug: string, input: {
  year: number; type?: string; title: string; description: string; photoUrls: string[];
}): Promise<FormState> {
  const title = input.title.trim();
  const description = input.description.trim();
  if (!title) return { ok: false, error: "Vyplňte prosím nadpis novinky." };
  try {
    const r = await adminFetch(slug, "/anniversary/milestones", {
      method: "POST",
      body: JSON.stringify({
        year: input.year,
        type: input.type || "anniversary",
        title,
        description,
        photoUrls: input.photoUrls,
      }),
    });
    if (r.status === 401) return { ok: false, error: "Přihlášení vypršelo, zadejte PIN znovu." };
    if (!r.ok) return { ok: false, error: "Novinku se nepodařilo uložit." };
    revalidatePath(`/${slug}/sprava`);
    revalidatePath(`/${slug}/vyroci`);
    return { ok: true, message: "Novinka uložena ✓" };
  } catch {
    return { ok: false, error: "Nepodařilo se spojit se serverem." };
  }
}

export async function deleteMilestone(slug: string, milestoneId: string) {
  await adminFetch(slug, `/anniversary/milestones/${encodeURIComponent(milestoneId)}`, { method: "DELETE" });
  revalidatePath(`/${slug}/sprava`);
  revalidatePath(`/${slug}/vyroci`);
}

// ── Fotky alba (privátní S3) ─────────────────────────────────────────────────

export type UploadTicket = { key: string; thumbKey: string; uploadUrl: string; thumbUploadUrl: string };

export async function photoUploadUrl(slug: string, contentType: string, size: number, thumbSize: number)
  : Promise<{ ok: true; ticket: UploadTicket } | { ok: false; error: string; limit?: boolean }> {
  const r = await adminFetch(slug, "/photos/upload-url", { method: "POST", body: JSON.stringify({ contentType, size, thumbSize }) });
  if (r.status === 401) return { ok: false, error: "Přihlášení vypršelo, zadejte PIN znovu." };
  if (r.status === 409) return { ok: false, limit: true, error: "Album má maximální počet fotek pro váš balíček." };
  if (r.status === 503) return { ok: false, error: "Nahrávání fotek zatím není zapnuté." };
  if (!r.ok) return { ok: false, error: "Fotku nelze nahrát (typ nebo velikost)." };
  return { ok: true, ticket: await r.json() };
}

export async function registerPhoto(slug: string, body: {
  key: string; thumbKey: string; chapter: string; width: number; height: number;
}): Promise<FormState> {
  const r = await adminFetch(slug, "/photos", { method: "POST", body: JSON.stringify(body) });
  if (r.status === 409) return { ok: false, error: "Album má maximální počet fotek pro váš balíček." };
  if (!r.ok) return { ok: false, error: "Fotku se nepodařilo uložit." };
  revalidatePath(`/${slug}`);
  return { ok: true };
}

export async function deletePhoto(slug: string, photoId: string) {
  await adminFetch(slug, `/photos/${encodeURIComponent(photoId)}`, { method: "DELETE" });
  revalidatePath(`/${slug}/sprava`);
  revalidatePath(`/${slug}`);
}

// ── Uspořádání alba (Arrange) – autosave z klienta, BE wedding-be !13 ────────

export type ArrangeResult<T = unknown> = { ok: true; data: T } | { ok: false; error: string };

async function arrangeCall<T>(slug: string, path: string, method: string, body: unknown): Promise<ArrangeResult<T>> {
  let r: Response;
  try {
    r = await adminFetch(slug, path, { method, body: JSON.stringify(body) });
  } catch {
    return { ok: false, error: "Server je nedostupný." };
  }
  if (r.status === 401) return { ok: false, error: "Přihlášení vypršelo, zadejte PIN znovu." };
  if (!r.ok) {
    const b = await r.json().catch(() => null);
    return { ok: false, error: b?.message ?? b?.detail ?? `Uložení se nezdařilo (${r.status}).` };
  }
  // Bez revalidatePath: /[slug] se renderuje dynamicky (no-store), a revalidace by
  // přerenderovala i /sprava → remount boardu uprostřed úprav.
  return { ok: true, data: (await r.json().catch(() => null)) as T };
}

export type ChapterInput = { id?: string; title: string; subtitle?: string };
export type SavedChapter = { id: string; title: string; subtitle?: string | null };

export async function arrangeChapters(slug: string, chapters: ChapterInput[]) {
  return arrangeCall<SavedChapter[]>(slug, "/chapters", "PUT", chapters);
}

export async function arrangeOrder(slug: string, items: { id: string; chapter: string }[]) {
  return arrangeCall(slug, "/photos/order", "PUT", items);
}

export async function arrangePhoto(slug: string, photoId: string, patch: { caption?: string; chapter?: string; objectPosition?: string; gift?: boolean }) {
  return arrangeCall(slug, `/photos/${encodeURIComponent(photoId)}`, "PATCH", patch);
}

export async function arrangeAlbum(slug: string, patch: { templateId?: string; heroPhotoId?: string }) {
  return arrangeCall<{ templateId: string; heroPhotoId: string | null }>(slug, "/album", "PATCH", patch);
}

export async function arrangeDeletePhoto(slug: string, photoId: string): Promise<ArrangeResult<null>> {
  let r: Response;
  try {
    r = await adminFetch(slug, `/photos/${encodeURIComponent(photoId)}`, { method: "DELETE" });
  } catch {
    return { ok: false, error: "Server je nedostupný." };
  }
  if (!r.ok && r.status !== 404) return { ok: false, error: "Fotku se nepodařilo smazat." };
  return { ok: true, data: null };
}

// ── Pozvánky a web pro hosty (BE invitation/SiteAdminController) ─────────────

async function jsonCall<T>(slug: string, path: string, method: string, body?: unknown): Promise<ArrangeResult<T>> {
  let r: Response;
  try {
    r = await adminFetch(slug, path, { method, body: body === undefined ? undefined : JSON.stringify(body) });
  } catch {
    return { ok: false, error: "Server je nedostupný." };
  }
  if (r.status === 401) return { ok: false, error: "Přihlášení vypršelo, zadejte PIN znovu." };
  if (!r.ok) {
    const b = await r.json().catch(() => null);
    return { ok: false, error: b?.message ?? b?.detail ?? `Uložení se nezdařilo (${r.status}).` };
  }
  return { ok: true, data: (await r.json().catch(() => null)) as T };
}

export type SiteInput = {
  headline?: string; intro?: string; invitationText?: string; invitationTemplateId?: string;
  rsvpDeadline?: string | null; published?: boolean;
  program: { time?: string; title: string; place?: string; address?: string; mapUrl?: string; note?: string }[];
  infoBlocks: { type: string; title?: string; text?: string; url?: string }[];
  contacts: { name: string; role?: string; phone?: string }[];
  mealOptions?: { id?: string; label: string; description?: string }[];
};

export async function saveSite(slug: string, input: SiteInput) {
  const res = await jsonCall(slug, "/site", "PUT", { ...input, rsvpDeadline: input.rsvpDeadline || null });
  if (res.ok) revalidatePath(`/${slug}`);
  return res;
}

export type InvitationInput = { addressee: string; maxPeople: number; email?: string; note?: string; templateId?: string };

export async function createInvitation(slug: string, input: InvitationInput) {
  const r = await jsonCall(slug, "/invitations", "POST", input);
  revalidatePath(`/${slug}/sprava`);
  return r;
}

export async function bulkInvitations(slug: string, text: string) {
  const r = await jsonCall<unknown[]>(slug, "/invitations/bulk", "POST", { text });
  revalidatePath(`/${slug}/sprava`);
  return r;
}

export async function updateInvitation(slug: string, id: string, input: InvitationInput) {
  const r = await jsonCall(slug, `/invitations/${encodeURIComponent(id)}`, "PUT", input);
  revalidatePath(`/${slug}/sprava`);
  return r;
}

export async function deleteInvitation(slug: string, id: string) {
  const r = await jsonCall(slug, `/invitations/${encodeURIComponent(id)}`, "DELETE");
  revalidatePath(`/${slug}/sprava`);
  return r;
}

export async function regenerateInvitationLink(slug: string, id: string) {
  const r = await jsonCall(slug, `/invitations/${encodeURIComponent(id)}/regenerate-token`, "POST");
  revalidatePath(`/${slug}/sprava`);
  return r;
}

export async function markInvitationSent(slug: string, id: string, invited: boolean) {
  const r = await jsonCall(slug, `/invitations/${encodeURIComponent(id)}/invited?invited=${invited}`, "POST");
  revalidatePath(`/${slug}/sprava`);
  return r;
}

export async function clearInvitationResponse(slug: string, id: string) {
  const r = await jsonCall(slug, `/invitations/${encodeURIComponent(id)}/response`, "DELETE");
  revalidatePath(`/${slug}/sprava`);
  return r;
}

// ── Titulní fotka pozvánek (S3, BE /admin/site/cover) ─────────────────────────

export async function coverUploadUrl(slug: string, contentType: string, size: number): Promise<ArrangeResult<{ key: string; uploadUrl: string }>> {
  const r = await jsonCall<{ key: string; uploadUrl: string }>(slug, "/site/cover/upload-url", "POST", { contentType, size });
  if (!r.ok && r.error.includes("503")) return { ok: false, error: "Nahrávání fotek zatím není zapnuté." };
  return r;
}

export async function setCover(slug: string, key: string) {
  const r = await jsonCall<{ coverUrl?: string | null }>(slug, "/site/cover", "PUT", { key });
  revalidatePath(`/${slug}/sprava`);
  return r;
}

export async function deleteCover(slug: string) {
  const r = await jsonCall<{ coverUrl?: string | null }>(slug, "/site/cover", "DELETE");
  revalidatePath(`/${slug}/sprava`);
  return r;
}

/** Jednorázový ticket ke stažení ZIPu fotek (5 min). Vyžaduje platný edit token v cookie. */
export async function requestZipTicket(slug: string): Promise<
  | { ok: true; url: string; filename: string }
  | { ok: false; error: string; status?: number }
> {
  let r: Response;
  try {
    r = await adminFetch(slug, "/photos/download-ticket", { method: "POST" });
  } catch {
    return { ok: false, error: "Server je nedostupný." };
  }
  if (r.status === 401) return { ok: false, error: "Přihlášení vypršelo. Odhlaste se a znovu zadejte PIN.", status: 401 };
  if (r.status === 404) return { ok: false, error: "Album neobsahuje žádné fotografie ke stažení, nebo neexistuje.", status: 404 };
  if (r.status === 503) return { ok: false, error: "Úložiště fotek momentálně není dostupné. Zkuste to později.", status: 503 };
  if (!r.ok) return { ok: false, error: "Ticket ke stažení se nepodařilo získat.", status: r.status };
  const data = await r.json() as { ticket?: string; url?: string; expiresAt?: string };
  if (!data.url) return { ok: false, error: "Server nevrátil odkaz ke stažení." };
  const safe = slug.replace(/[^A-Za-z0-9_-]/g, "") || "album";
  return { ok: true, url: data.url, filename: `${safe}-fotky.zip` };
}

/** Pár sám zveřejní / skryje album (BE povolí jen PRE_EVENT ↔ PUBLISHED, uzamčené album nezmění). */
export async function setAlbumStatus(slug: string, status: "PUBLISHED" | "PRE_EVENT"): Promise<ArrangeResult<{ status: string }>> {
  const r = await arrangeCall<{ status: string }>(slug, "/status", "PUT", { status });
  if (r.ok) revalidatePath(`/${slug}/sprava`);
  return r;
}
