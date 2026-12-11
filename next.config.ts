import type { NextConfig } from "next";

// El front habla con adminback a través de un rewrite (mismo origen, sin CORS):
// /api/* → ADMIN_API_URL/api/*. Se resuelve en `next build`: define la variable antes de compilar.
const ADMIN_API_URL = process.env.ADMIN_API_URL ?? "http://localhost:8082";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${ADMIN_API_URL}/api/:path*` }];
  },
};

export default nextConfig;
