// Generates the share image and app icons from the Vellox logos in public/logos.
// Run with: bun scripts/generate-og.mjs
import sharp from "sharp";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { getArticles } from "../src/content/articles.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const logo = (file) => join(root, "public", "logos", file);
const INK = "#0a0a0a";
const BRAND = "#3730e8";

// Share image: white lockup on ink, brand-blue glow and rule.
const background = (extra = "") => Buffer.from(`
<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="g" cx="50%" cy="115%" r="75%">
      <stop offset="0%" stop-color="${BRAND}" stop-opacity="0.55"/>
      <stop offset="100%" stop-color="${BRAND}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="${INK}"/>
  <rect width="1200" height="630" fill="url(#g)"/>
  ${extra}
</svg>`);
const glow = background(`<rect x="560" y="430" width="80" height="6" rx="3" fill="${BRAND}"/>`);
const lockup = await sharp(logo("logo-06.png")).resize({ width: 760 }).toBuffer();
const lockupMeta = await sharp(lockup).metadata();
await sharp(glow)
  .composite([{ input: lockup, left: Math.round((1200 - 760) / 2), top: Math.round(330 - lockupMeta.height / 2 - 30) }])
  .png()
  .toFile(join(root, "public", "og-default.png"));

// Square icon: white mark centred on ink.
async function icon(size, pad = 0.18) {
  const inner = Math.round(size * (1 - pad * 2));
  const mark = await sharp(logo("logo-12.png")).resize({ width: inner, height: inner, fit: "inside" }).toBuffer();
  const m = await sharp(mark).metadata();
  return sharp({ create: { width: size, height: size, channels: 4, background: INK } })
    .composite([{ input: mark, left: Math.round((size - m.width) / 2), top: Math.round((size - m.height) / 2) }])
    .png()
    .toBuffer();
}

writeFileSync(join(root, "src", "app", "icon.png"), await icon(512));
writeFileSync(join(root, "src", "app", "apple-icon.png"), await icon(180, 0.16));
writeFileSync(join(root, "public", "icon-512.png"), await icon(512));

// favicon.ico holding a single 32px PNG (valid ICO since Windows Vista).
const png32 = await icon(32, 0.12);
const header = Buffer.alloc(22);
header.writeUInt16LE(0, 0); // reserved
header.writeUInt16LE(1, 2); // type: icon
header.writeUInt16LE(1, 4); // count
header.writeUInt8(32, 6); // width
header.writeUInt8(32, 7); // height
header.writeUInt8(0, 8); // palette
header.writeUInt8(0, 9); // reserved
header.writeUInt16LE(1, 10); // planes
header.writeUInt16LE(32, 12); // bpp
header.writeUInt32LE(png32.length, 14); // size
header.writeUInt32LE(22, 18); // offset
writeFileSync(join(root, "src", "app", "favicon.ico"), Buffer.concat([header, png32]));

// One share image per guide and language, read from the guide sources so a new
// guide gets its image the next time this runs: public/og/insights/{slug}.png
// (English) and {slug}.ar.png (Arabic). Titles are set with Inter (English) and
// DejaVu Sans (Arabic) from the system fonts.
const escapeMarkup = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const TITLE_BOX = { width: 1040, height: 300 };
async function titleImage(title, locale) {
  const ar = locale === "ar";
  // Largest size at which the title fits the box.
  for (let size = 64; size >= 36; size -= 2) {
    const buf = await sharp({
      text: {
        // A leading right-to-left mark makes Pango treat an Arabic title that starts
        // with a Latin word (ERPNext) as a right-to-left paragraph.
        text: `<span foreground="#ffffff">${ar ? "\u200F" : ""}${escapeMarkup(title)}</span>`,
        font: `${ar ? "DejaVu Sans" : "Inter Display"} ${ar ? "" : "Medium "}${size}px`,
        width: TITLE_BOX.width,
        wrap: "word",
        // Pango mirrors alignment for right-to-left text, so "left" lands on the right.
        align: "left",
        rtl: ar,
        spacing: Math.round(size * 0.16),
        rgba: true,
      },
    })
      .png()
      .toBuffer();
    const meta = await sharp(buf).metadata();
    if (meta.height <= TITLE_BOX.height || size === 36) return { buf, meta };
  }
}

const guideLogo = await sharp(logo("logo-06.png")).resize({ width: 220 }).toBuffer();
const guideLogoMeta = await sharp(guideLogo).metadata();
mkdirSync(join(root, "public", "og", "insights"), { recursive: true });
let guideCount = 0;
for (const locale of ["en", "ar"]) {
  for (const article of getArticles(locale)) {
    const ar = locale === "ar";
    const { buf, meta } = await titleImage(article.title, locale);
    const guideBackground = background(`<rect x="${ar ? 1200 - 80 - 80 : 80}" y="190" width="80" height="6" rx="3" fill="${BRAND}"/>`);
    await sharp(guideBackground)
      .composite([
        { input: guideLogo, left: ar ? 1200 - 80 - guideLogoMeta.width : 80, top: 70 },
        { input: buf, left: ar ? 80 + TITLE_BOX.width - meta.width : 80, top: 230 },
      ])
      .png({ palette: true, quality: 90, compressionLevel: 9 })
      .toFile(join(root, "public", "og", "insights", `${article.slug}${ar ? ".ar" : ""}.png`));
    guideCount++;
  }
}

console.log(`Wrote ${guideCount} guide share images, og-default.png, icon.png, apple-icon.png, icon-512.png, favicon.ico`);
