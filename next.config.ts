import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      // Album se servíruje i přes hlavní doménu (multi-zone rewrite /{slug}),
      // server action (odemčení hesla) tedy přichází s Origin hlavního webu.
      allowedOrigins: ["dneszitranavzdy.cz", "www.dneszitranavzdy.cz", "album.dneszitranavzdy.cz"],
    },
  },
};

export default nextConfig;
