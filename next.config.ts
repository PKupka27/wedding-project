import type { NextConfig } from "next";


/**
 * album.dneszitranavzdy.cz obsahuje soukromá svatební alba a demo šablony.
 * Nic z toho nemá být ve vyhledávačích → X-Robots-Tag na všech odpovědích
 * (HTML, obrázky z /public i /_next/image). Meta tag v HTML nestačí,
 * protože se nevztahuje na samotné fotky.
 */
const NOINDEX = [{ key: "X-Robots-Tag", value: "noindex, nofollow, noimageindex, noarchive" }];

const nextConfig: NextConfig = {
  images: {
    // Album se servíruje i přes hlavní doménu (multi-zone). Tamní /_next/image patří
    // hlavnímu webu a fotky z /public alba nezná (404), proto optimalizace vždy běží tady.
    ...(process.env.NEXT_PUBLIC_IMAGE_PATH ?? (process.env.NODE_ENV === "production" ? "https://album.dneszitranavzdy.cz/_next/image" : "")
      ? { path: process.env.NEXT_PUBLIC_IMAGE_PATH ?? "https://album.dneszitranavzdy.cz/_next/image" }
      : {}),
    // jen lokálně s IMAGE_DEV_HOSTS (MinIO/moto na localhostu); v produkci vypnuto
    ...(process.env.IMAGE_DEV_HOSTS ? { dangerouslyAllowLocalIP: true } : {}),
    remotePatterns: [
      { protocol: "https", hostname: "*.s3.*.amazonaws.com" },
      // Lokální vývoj proti MinIO/moto: IMAGE_DEV_HOSTS="http://localhost:9000"
      ...(process.env.IMAGE_DEV_HOSTS ?? "").split(",").filter(Boolean).map((u) => {
        const url = new URL(u.trim());
        return { protocol: url.protocol.replace(":", "") as "http" | "https", hostname: url.hostname, port: url.port };
      }),
    ],
  },
  async headers() {
    return [{ source: "/:path*", headers: NOINDEX }];
  },
  experimental: {
    serverActions: {
      // Album se servíruje i přes hlavní doménu (multi-zone rewrite /{slug}),
      // server action (odemčení hesla) tedy přichází s Origin hlavního webu.
      allowedOrigins: ["dneszitranavzdy.cz", "www.dneszitranavzdy.cz", "album.dneszitranavzdy.cz"],
    },
  },
};

export default nextConfig;