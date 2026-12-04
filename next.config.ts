import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  turbopack: {
    root: path.resolve(__dirname),
  },
  async headers() {
    // Pages negotiate HTML vs Markdown on Accept (src/proxy.ts), so caches must key on it.
    // Next.js's own app-router Vary list is repeated so this can only ever widen it.
    return [
      {
        source: "/:path((?!api/|_next/|_vercel/|og/).*)",
        headers: [
          {
            key: "Vary",
            value:
              "rsc, next-router-state-tree, next-router-prefetch, next-router-segment-prefetch, Accept",
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/",
        has: [{ type: "query", key: "domain", value: "(?<domain>.+)" }],
        destination: "/:domain",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
