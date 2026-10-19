import type { NextConfig } from "next";

/**
 * album.dneszitranavzdy.cz obsahuje soukromá svatební alba a demo šablony.
 * Nic z toho nemá být ve vyhledávačích → X-Robots-Tag na všech odpovědích
 * (HTML, obrázky z /public i /_next/image). Meta tag v HTML nestačí,
 * protože se nevztahuje na samotné fotky.
 */
const NOINDEX = [{ key: "X-Robots-Tag", value: "noindex, nofollow, noimageindex, noarchive" }];

const nextConfig: NextConfig = {
  // Fotky alb z privátního S3 (presigned URL z BE).
  images: {
    remotePatterns: [{ protocol: "https", hostname: "*.s3.*.amazonaws.com" }],
  },
  async headers() {
    return [{ source: "/:path*", headers: NOINDEX }];
  },
};

export default nextConfig;
