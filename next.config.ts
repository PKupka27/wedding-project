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
    remotePatterns: [{ protocol: "https", hostname: "*.s3.*.amazonaws.com" }],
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