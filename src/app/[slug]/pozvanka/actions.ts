"use server";

import { headers } from "next/headers";
import { API_BASE } from "@/lib/albumAccess";
import type { RsvpResponse } from "@/lib/invitations";

export type RsvpState = { ok: boolean; error?: string; response?: RsvpResponse | null };

export async function submitRsvp(slug: string, token: string, _p: RsvpState, fd: FormData): Promise<RsvpState> {
  const attendingRaw = String(fd.get("attending") ?? "");
  if (attendingRaw !== "yes" && attendingRaw !== "no") return { ok: false, error: "Vyberte prosím, jestli přijdete." };
  const attending = attendingRaw === "yes";
  const body = {
    attending,
    peopleCount: attending ? Number(fd.get("peopleCount") ?? 1) : 0,
    guestNames: String(fd.get("guestNames") ?? "").slice(0, 300),
    message: String(fd.get("message") ?? "").slice(0, 1000),
    website: String(fd.get("website") ?? ""),
    people: attending ? parsePeople(String(fd.get("people") ?? "[]")) : [],
  };
  const h = await headers();
  const fwd = h.get("x-forwarded-for") ?? h.get("x-real-ip") ?? "";
  let res: Response;
  try {
    res = await fetch(`${API_BASE}/weddings/${encodeURIComponent(slug)}/invitations/${encodeURIComponent(token)}/rsvp`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", ...(fwd ? { "X-Forwarded-For": fwd } : {}) },
      body: JSON.stringify(body),
      cache: "no-store",
    });
  } catch {
    return { ok: false, error: "Nepodařilo se spojit se serverem. Zkuste to prosím za chvíli." };
  }
  if (res.status === 429) return { ok: false, error: "Moc pokusů za sebou. Zkuste to prosím za pár minut." };
  if (res.status === 404) return { ok: false, error: "Pozvánku jsme nenašli. Odkaz možná už neplatí." };
  if (!res.ok) {
    const e = await res.json().catch(() => null);
    return { ok: false, error: e?.message ?? e?.detail ?? "Odpověď se nepodařilo uložit." };
  }
  const v = await res.json();
  return { ok: true, response: v.response };
}

function parsePeople(raw: string) {
  try {
    const v = JSON.parse(raw);
    if (!Array.isArray(v)) return [];
    return v.slice(0, 20).map((p) => ({
      name: String(p?.name ?? "").slice(0, 80), mealId: p?.mealId ? String(p.mealId).slice(0, 40) : null, diet: String(p?.diet ?? "").slice(0, 200),
    }));
  } catch {
    return [];
  }
}
