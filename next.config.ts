import type { NextConfig } from "next";

// Site 100% estático, publicado no GitHub Pages.
// NEXT_PUBLIC_BASE_PATH vem do workflow de deploy (ex.: "/hoster-web"); vazio em dev.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
