import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // Browsers/crawlers request /favicon.ico by default; serve the
      // existing PNG icon instead of returning a 404.
      { source: "/favicon.ico", destination: "/icon.png", permanent: true },
    ];
  },
  images: {
    // Allows cache-busting query strings (?v=<mtime>) on local /public/images
    // assets — see src/lib/cacheBust.ts.
    localPatterns: [{ pathname: "/images/**" }],
  },
};

export default nextConfig;
