/**
 * Sizes the site's own photographs before `next build`, so no visitor's
 * request is ever resized by Vercel's image optimiser (whose free allowance
 * is 5,000 resizes a month for the whole account).
 *
 * Every JPEG/PNG/WebP under public/images/ becomes WebP files at the widths
 * below that are narrower than the photograph, plus one at its own width:
 *
 *   public/images/projects/kabana-0.jpg
 *     → public/images/_sized/projects/kabana-0-480.webp, …-828.webp, …
 *
 * and src/lib/sized-images.json records which widths each one has, for the
 * image loader (src/lib/image-loader.ts). A file already made and newer than
 * its photograph is kept, so a second run is quick.
 */
import { mkdir, readdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

/** Keep in step with images.deviceSizes / imageSizes in next.config.ts. */
const WIDTHS = [240, 480, 828, 1200, 1920];
const LARGEST = 2560;
const QUALITY = 80;

const root = path.resolve(import.meta.dirname, "..");
const source = path.join(root, "public", "images");
const target = path.join(source, "_sized");
const manifestFile = path.join(root, "src", "lib", "sized-images.json");

async function photographs(dir) {
  const found = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (full !== target) found.push(...(await photographs(full)));
    } else if (/\.(jpe?g|png|webp)$/i.test(entry.name)) {
      found.push(full);
    }
  }
  return found;
}

async function isFresh(file, than) {
  try {
    return (await stat(file)).mtimeMs >= than;
  } catch {
    return false;
  }
}

const started = Date.now();
const manifest = {};
let made = 0;

for (const file of (await photographs(source)).sort()) {
  const rel = path.relative(source, file).split(path.sep).join("/");
  const stem = rel.replace(/\.[^.]+$/, "");
  const { width: own = 0 } = await sharp(file).metadata();
  const top = Math.min(own, LARGEST);
  const widths = [...WIDTHS.filter((w) => w < top), top];
  const changed = (await stat(file)).mtimeMs;

  for (const width of widths) {
    const out = path.join(target, `${stem}-${width}.webp`);
    if (await isFresh(out, changed)) continue;
    await mkdir(path.dirname(out), { recursive: true });
    await sharp(file)
      .rotate()
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: QUALITY, effort: 5, smartSubsample: true })
      .toFile(out);
    made += 1;
  }
  manifest[`/images/${rel}`] = widths;
}

await writeFile(manifestFile, JSON.stringify(manifest, null, 2) + "\n");
console.log(
  `size-images: ${Object.keys(manifest).length} photographs, ${made} files made in ${((Date.now() - started) / 1000).toFixed(1)}s`,
);
