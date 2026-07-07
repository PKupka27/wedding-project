import type { NextConfig } from "next";

/**
 * Multi-zone setup: wedding-project běží jako "child zone".
 * assetPrefix → JS/CSS bundly + next/image URL-y jdou přímo z tohoto hosta,
 * ne přes hlavní dneszitranavzdy appku. Bez toho by se statické soubory
 * tahaly ze špatné domény.
 *
 * Local dev:  NEXT_PUBLIC_ASSET_PREFIX=http://localhost:3333
 * Production: NEXT_PUBLIC_ASSET_PREFIX=https://album.dneszitranavzdy.cz
 *             (nebo kde bude wedding-project nasazený)
 */
const nextConfig: NextConfig = {
  assetPrefix: process.env.NEXT_PUBLIC_ASSET_PREFIX,
};

export default nextConfig;
