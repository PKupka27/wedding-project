/** Sdílené konstanty pro přístup do zaheslovaného alba. */

export const API_BASE =
  process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5002/api";

/** httpOnly cookie s podepsaným tokenem z BE (POST /weddings/{slug}/unlock). */
export function albumCookieName(slug: string) {
  return `dztn_album_${slug.replace(/[^a-z0-9]/gi, "")}`;
}
