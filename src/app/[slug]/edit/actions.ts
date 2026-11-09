"use server";

import { revalidatePath } from "next/cache";
import { login, type FormState } from "../sprava/actions";

/** PIN přihlášení z /[slug]/edit – stejná session (cookie) jako správa alba. */
export async function loginForEdit(slug: string, prev: FormState, fd: FormData): Promise<FormState> {
  const r = await login(slug, prev, fd);
  if (r.ok) revalidatePath(`/${slug}/edit`);
  return r;
}
