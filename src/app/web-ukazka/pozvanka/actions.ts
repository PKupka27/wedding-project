"use server";

import type { RsvpState } from "@/app/[slug]/pozvanka/actions";
import type { Person } from "@/lib/invitations";

/** Ukázková odpověď: nic se neukládá ani neposílá, jen se vrátí, co host vyplnil. */
export async function demoRsvp(_p: RsvpState, fd: FormData): Promise<RsvpState> {
  const a = String(fd.get("attending") ?? "");
  if (a !== "yes" && a !== "no") return { ok: false, error: "Vyberte prosím, jestli přijdete." };
  const attending = a === "yes";
  let people: Person[] = [];
  try {
    const raw = JSON.parse(String(fd.get("people") ?? "[]"));
    if (Array.isArray(raw)) people = raw.slice(0, 3).map((p) => ({ name: String(p?.name ?? "").slice(0, 80), mealId: p?.mealId ? String(p.mealId).slice(0, 40) : null, diet: p?.diet ? String(p.diet).slice(0, 120) : null }));
  } catch { people = []; }
  return {
    ok: true,
    response: {
      attending,
      peopleCount: attending ? Math.max(1, Math.min(3, Number(fd.get("peopleCount") ?? 1) || 1)) : 0,
      guestNames: String(fd.get("guestNames") ?? "").slice(0, 300) || null,
      message: String(fd.get("message") ?? "").slice(0, 1000) || null,
      people: attending ? people : [],
    },
  };
}
