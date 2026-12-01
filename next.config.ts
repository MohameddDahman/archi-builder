import type { NextConfig } from "next";

const CONVEX_URL = process.env.NEXT_PUBLIC_CONVEX_URL;

const nextConfig: NextConfig = {
  images: {
    // Photographs are sized ahead of time, never by Vercel's image optimiser:
    // the loader picks a stored size (src/lib/image-loader.ts). Keep the widths
    // in step with scripts/size-images.mjs and src/lib/photo-sizes.ts.
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
    deviceSizes: [480, 828, 1200, 1920],
    imageSizes: [240],
  },
  async rewrites() {
    if (!CONVEX_URL) return [];
    return {
      // Before the pages and the language redirect.
      beforeFiles: [{ source: "/files/:id([\\w-]+)", destination: `${CONVEX_URL}/api/storage/:id` }],
      afterFiles: [],
      fallback: [],
    };
  },
  async redirects() {
    // The bare domain, sent to a language by Vercel's routing instead of the
    // proxy - a server function on every first visit. Same rule as the proxy:
    // Arabic when it is the browser's first language, else English.
    return [
      { source: "/", has: [{ type: "header", key: "accept-language", value: "ar(?:[-;,].*)?" }], destination: "/ar", permanent: false },
      { source: "/", destination: "/en", permanent: false },
    ];
  },
  async headers() {
    return [
      {
        // A stored file never changes - a new upload gets a new id - so
        // Vercel's CDN keeps it for a year and Convex serves it about once.
        source: "/files/:path*",
        headers: [
          { key: "x-vercel-enable-rewrite-caching", value: "1" },
          { key: "Vercel-CDN-Cache-Control", value: "public, max-age=31536000, immutable" },
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
    ];
  },
};

export default nextConfig;
