import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // Browsers/crawlers request /favicon.ico by default; serve the
      // existing PNG icon instead of returning a 404.
      { source: "/favicon.ico", destination: "/icon.png", permanent: true },
    ];
  },
  async rewrites() {
    // The box template generator is a set of static pages in
    // public/box-template-generator. These give them clean addresses.
    return [
      { source: "/box-template-generator", destination: "/box-template-generator/index.html" },
      { source: "/box-template-generator/:page([a-z0-9-]+)", destination: "/box-template-generator/:page.html" },
    ];
  },
  images: {
    // Allows cache-busting query strings (?v=<mtime>) on local /public/images
    // assets — see src/lib/cacheBust.ts.
    localPatterns: [{ pathname: "/images/**" }],
  },
};

export default nextConfig;
