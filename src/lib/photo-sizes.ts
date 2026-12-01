/**
 * Photographs are never resized by Vercel's image optimiser, whose free
 * allowance (5,000 resizes a month) is shared by every site on the account.
 *
 * - The site's own photographs (public/images) are sized before the build by
 *   scripts/size-images.mjs; src/lib/sized-images.json lists their widths.
 * - An upload from the site manager is sized in the browser that uploads it
 *   (src/components/admin/image-input.tsx): the photograph itself plus
 *   smaller copies, whose ids ride on its address after a "#", which browsers
 *   and servers ignore when fetching:
 *
 *     https://x.convex.cloud/api/storage/<id>#sizes=480.<id>,1200.<id>
 *
 *   An address without copies (an older upload, a pasted link) still works.
 */

/** Copies made of each upload; keep in step with images.deviceSizes in next.config.ts. */
export const UPLOAD_COPIES = [480, 1200] as const;

export type PhotoCopy = { width: number; url: string };

const MARK = "#sizes=";
const STORAGE_PATH = "/api/storage/";

/** The photograph's address and its smaller copies, smallest first. */
export function sizesOf(src: string): { main: string; copies: PhotoCopy[] } {
  const at = src.indexOf(MARK);
  if (at === -1) return { main: src, copies: [] };
  const main = src.slice(0, at);
  let origin = "";
  try {
    origin = new URL(main).origin;
  } catch {
    return { main, copies: [] };
  }
  const copies = src
    .slice(at + MARK.length)
    .split(",")
    .map((part) => {
      const [width, id = ""] = part.split(".");
      return { width: Number(width), id };
    })
    .filter((copy) => copy.width > 0 && /^[\w-]+$/.test(copy.id))
    .map((copy) => ({ width: copy.width, url: `${origin}${STORAGE_PATH}${copy.id}` }))
    .sort((a, b) => a.width - b.width);
  return { main, copies };
}

/** The address that carries its copies. */
export function addCopies(main: string, copies: PhotoCopy[]): string {
  const base = sizesOf(main).main;
  if (copies.length === 0) return base;
  const parts = [...copies]
    .sort((a, b) => a.width - b.width)
    .map((copy) => `${copy.width}.${copy.url.slice(copy.url.lastIndexOf("/") + 1)}`);
  return `${base}${MARK}${parts.join(",")}`;
}

/** The smallest stored file at least `width` wide, else the photograph itself. */
export function fileFor(src: string, width: number): string {
  const { main, copies } = sizesOf(src);
  return copies.find((copy) => copy.width >= width)?.url ?? main;
}
