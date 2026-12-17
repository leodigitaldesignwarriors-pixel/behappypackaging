import type { NextConfig } from "next";

// The site must exist at exactly one address. The apex already 308s to www at the
// DNS/platform level; the .vercel.app alias did not, so the whole site was
// crawlable twice. This redirects it host-and-path intact. Preview deployment URLs
// (behappypackaging-<hash>-*.vercel.app) are deliberately left alone.
const CANONICAL_HOST = "www.behappypackaging.com";
const DUPLICATE_HOSTS = ["behappypackaging.vercel.app"];

const nextConfig: NextConfig = {
  images: {
    // Allows cache-busting query strings (?v=<mtime>) on local /public/images
    // assets — see src/lib/cacheBust.ts.
    localPatterns: [{ pathname: "/images/**" }],
  },
  async redirects() {
    return DUPLICATE_HOSTS.map((host) => ({
      source: "/:path*",
      has: [{ type: "host" as const, value: host }],
      destination: `https://${CANONICAL_HOST}/:path*`,
      permanent: true,
    }));
  },
};

export default nextConfig;
