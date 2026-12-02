// Makes the share image (og:image) for every project page: a 1200×630 JPEG cut
// from the project's cover, at public/og/portfolio/<slug>.jpg. The covers are
// WebP, which LinkedIn does not preview and WhatsApp handles unreliably.
// Run after adding a project or changing its cover:
//   bun scripts/project-share-images.mjs
// A project without a share image falls back to the site's default one.
import sharp from "sharp";
import { existsSync, mkdirSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const projects = join(root, "src", "content", "projects");
const out = join(root, "public", "og", "portfolio");
mkdirSync(out, { recursive: true });

let written = 0;
for (const file of readdirSync(projects).filter((f) => f.endsWith(".en.json")).sort()) {
  const slug = file.replace(/\.en\.json$/, "");
  const { cover } = JSON.parse(readFileSync(join(projects, file), "utf8"));
  const source = cover ? join(root, "public", cover) : "";
  if (!cover || !existsSync(source)) {
    console.warn(`${slug}: no cover image, skipped`);
    continue;
  }
  await sharp(source)
    .resize({ width: 1200, height: 630, fit: "cover", position: "centre" })
    .flatten({ background: "#0a0a0a" })
    .jpeg({ quality: 84, mozjpeg: true })
    .toFile(join(out, `${slug}.jpg`));
  written++;
}
console.log(`project share images: ${written} written to public/og/portfolio`);
