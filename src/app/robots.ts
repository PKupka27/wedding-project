import type { MetadataRoute } from "next";

/**
 * Záměrně NEblokujeme crawl (Disallow: /). Kdyby robot stránku nesměl stáhnout,
 * neuvidí X-Robots-Tag/meta noindex a už zaindexované URL by ve výsledcích
 * zůstaly. Neindexování zajišťuje hlavička v next.config.ts + meta robots.
 * Bonus: /robots.txt už nepadá do [slug] (dřív 404 „Album nenalezeno").
 */
export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: "*", allow: "/" }] };
}
