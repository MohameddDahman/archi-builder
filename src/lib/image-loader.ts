/**
 * next/image loader: picks a size that already exists instead of asking
 * Vercel's optimiser to make one (see src/lib/photo-sizes.ts).
 *
 * - The site's own photographs: the smallest pre-sized WebP at least as wide
 *   as asked, a static file (scripts/size-images.mjs).
 * - Uploads: the smallest stored copy at least as wide as asked, through
 *   /files/ - a rewrite to Convex storage that Vercel's CDN caches
 *   (next.config.ts), so visitors cost no Convex bandwidth.
 * - Anything else as it is.
 */
import sized from "./sized-images.json";
import { fileFor } from "./photo-sizes";

const widthsOf = sized as Record<string, number[]>;
const STORAGE = `${process.env.NEXT_PUBLIC_CONVEX_URL ?? "-"}/api/storage/`;

export default function imageLoader({ src, width }: { src: string; width: number; quality?: number }) {
  const widths = widthsOf[src];
  if (widths) {
    const pick = widths.find((w) => w >= width) ?? widths[widths.length - 1];
    return `/images/_sized/${src.slice("/images/".length).replace(/\.[^.]+$/, "")}-${pick}.webp`;
  }

  const file = fileFor(src, width);
  return file.startsWith(STORAGE) ? `/files/${file.slice(STORAGE.length)}` : file;
}
