// scripts/verify.mjs — crawl out/, assert routes in both languages, OG tags,
// hreflang pairs, no sourcemaps, and the Formspree endpoint warning.
import { readdirSync, readFileSync, existsSync, statSync } from "node:fs";
import { join } from "node:path";
import { getArticles, isListedArticle } from "../src/content/articles.ts";
import { SERVICES, UNLISTED_SERVICES } from "../src/content/services.ts";
import { MARKET_PAGES, marketPath } from "../src/content/markets.ts";

const OUT = "out";
const BASE = "https://www.velloxstudio.com";
const PROJECTS = readdirSync("src/content/projects")
  .filter((f) => f.endsWith(".en.json"))
  .map((f) => `/portfolio/${f.replace(/\.en\.json$/, "")}`);
const ROUTES = [
  "/", "/about", "/contact", "/portfolio", "/insights", "/services",
  "/services/brand-strategy", "/services/brand-identity",
  "/services/user-experience-design", "/services/visual-content",
  "/services/web-development", "/services/ecommerce",
  "/services/web-mobile-applications", "/services/erp-implementation",
  "/privacy", "/terms",
  ...PROJECTS,
];
// Mirrors ARABIC_LIVE in src/lib/i18n.ts without importing TypeScript.
const ARABIC_LIVE = /export const ARABIC_LIVE = true/.test(readFileSync("src/lib/i18n.ts", "utf8"));
// Pages kept reachable but out of search: noindex, not in the sitemap, and
// not linked from any listed page. Read from the sources (UNLISTED_SERVICES
// in services.ts and the guides that lead to those services).
const GUIDES = getArticles("en").map((a) => `/insights/${a.slug}`);
const UNLISTED = [
  ...[...UNLISTED_SERVICES].map((slug) => `/services/${slug}`),
  ...getArticles("en").filter((a) => !isListedArticle(a)).map((a) => `/insights/${a.slug}`),
];
const isUnlisted = (route) => UNLISTED.includes(route.replace(/^\/ar(?=\/)/, ""));
const NOINDEX = /<meta name="robots" content="noindex/;
const arPath = (r) => (r === "/" ? "/ar" : `/ar${r}`);
const AR_ROUTES = ROUTES.map(arPath);

let failures = [];
const check = (ok, msg) => { if (!ok) failures.push(msg); };
const htmlFor = (route) => {
  const file = join(OUT, route === "/" ? "index.html" : route.replace(/\/$/, "") + ".html");
  const alt = join(OUT, route, "index.html");
  const path = existsSync(file) ? file : alt;
  return existsSync(path) ? readFileSync(path, "utf8") : null;
};
// Next drops the trailing slash from the root URL, so compare without it.
const norm = (u) => (u ? u.replace(/\/$/, "") : u);
const hreflang = (html, lang) => {
  const m = html.match(new RegExp(`<link rel="alternate" hrefLang="${lang}" href="([^"]+)"`));
  return m ? norm(m[1]) : null;
};

for (const route of ROUTES) {
  const html = htmlFor(route);
  check(html !== null, `missing route artifact: ${route}`);
  if (html === null) continue;
  check(html.includes('property="og:image"'), `${route}: missing og:image`);
  check(html.includes('rel="canonical"'), `${route}: missing canonical`);
  check(NOINDEX.test(html) === isUnlisted(route), `${route}: ${isUnlisted(route) ? "should be noindex" : "must not be noindex"}`);
  check(/<title>[^<]{10,}<\/title>/.test(html), `${route}: bad title`);
  check(/<html[^>]*lang="en"/.test(html), `${route}: html lang is not en`);
  // Optika, Geist and Geist Mono only; the Arabic family must not be preloaded here.
  const preloads = (html.match(/<link rel="preload" href="[^"]*\.woff2"/g) ?? []).length;
  check(preloads === 3, `${route}: expected 3 font preloads (Optika, Geist, Geist Mono), found ${preloads}`);
  if (ARABIC_LIVE) {
    check(hreflang(html, "ar") === norm(BASE + arPath(route)), `${route}: hreflang ar should point at ${arPath(route)}`);
    check(hreflang(html, "x-default") === norm(BASE + route), `${route}: hreflang x-default should point at itself`);
    check(html.includes('lang="ar" hrefLang="ar"'), `${route}: language switch missing`);
  } else {
    check(hreflang(html, "ar") === null, `${route}: hreflang present while ARABIC_LIVE is off`);
    check(!html.includes('lang="ar" hrefLang="ar"'), `${route}: language switch present while ARABIC_LIVE is off`);
  }
}

for (const route of AR_ROUTES) {
  const html = htmlFor(route);
  check(html !== null, `missing Arabic route artifact: ${route}`);
  if (html === null) continue;
  check(/<html[^>]*lang="ar"[^>]*dir="rtl"/.test(html), `${route}: html must be lang="ar" dir="rtl"`);
  check(html.includes(`rel="canonical" href="${BASE}${route}"`), `${route}: canonical should be ${route}`);
  check(/<title>[^<]*[؀-ۿ][^<]*<\/title>/.test(html), `${route}: title has no Arabic`);
  const en = route === "/ar" ? "/" : route.slice(3);
  const preloads = (html.match(/<link rel="preload" href="[^"]*\.woff2"/g) ?? []).length;
  check(preloads === 0, `${route}: Arabic pages preload no fonts (swap), found ${preloads}`);
  check(html.includes('lang="en" hrefLang="en"') === ARABIC_LIVE, `${route}: language switch ${ARABIC_LIVE ? "missing" : "present while ARABIC_LIVE is off"}`);
  if (ARABIC_LIVE) {
    check(hreflang(html, "en") === norm(BASE + en), `${route}: hreflang en should point at ${en}`);
    check(NOINDEX.test(html) === isUnlisted(route), `${route}: ${isUnlisted(route) ? "should be noindex" : "noindex while ARABIC_LIVE is on"}`);
  } else {
    check(/<meta name="robots" content="noindex/.test(html), `${route}: should be noindex while ARABIC_LIVE is off`);
  }
}

// Service pages show the date they were last updated, and say the same day
// and the four markets in their structured data.
for (const service of SERVICES) {
  for (const route of [`/services/${service.slug}`, arPath(`/services/${service.slug}`)]) {
    const html = htmlFor(route);
    if (html === null || !service.updated) continue;
    check(html.includes(`<time dateTime="${service.updated}"`) || html.includes(`<time datetime="${service.updated}"`), `${route}: no visible last-updated date`);
    check(html.includes(`"dateModified":"${service.updated}"`), `${route}: dateModified missing or different from the visible date`);
    for (const country of ["Libya", "Saudi Arabia", "United Arab Emirates", "Oman"]) {
      check(html.includes(`"areaServed":[`) && html.includes(`{"@type":"Country","name":"${country}"}`), `${route}: areaServed lacks ${country}`);
    }
  }
}

// The booking link is on the contact page and in every service page's CTA
// block, in both languages, and opens in a new tab.
const BOOKING = 'href="https://cal.com/velloxstudio/intro-call" target="_blank"';
for (const route of ["/contact", ...SERVICES.map((s) => `/services/${s.slug}`)].flatMap((r) => [r, arPath(r)])) {
  const html = htmlFor(route);
  if (html !== null) check(html.split(BOOKING).length === 2, `${route}: expected one booking link, found ${html.split(BOOKING).length - 1}`);
}

// Project pages: the share image is a JPEG or PNG (never WebP) with its size
// declared, and the page links to a service page.
for (const route of PROJECTS.flatMap((r) => [r, arPath(r)])) {
  const html = htmlFor(route);
  if (html === null) continue;
  const image = html.match(/<meta property="og:image" content="([^"]+)"/)?.[1] ?? "";
  check(/\.(jpe?g|png)$/.test(image), `${route}: og:image should be a JPEG or PNG, found ${image}`);
  check(html.includes('property="og:image:width" content="1200"') && html.includes('property="og:image:height" content="630"'), `${route}: og:image size not declared as 1200x630`);
  check(new RegExp(`href="${route.startsWith("/ar/") ? "/ar" : ""}/services/[a-z-]+"`).test(html.split("<footer")[0].split("</header>").pop()), `${route}: no link to a service page in the page body`);
}
// The portfolio index: every image declares its width and height.
for (const route of ["/portfolio", "/ar/portfolio"]) {
  const html = htmlFor(route);
  if (html === null) continue;
  const bare = (html.match(/<img[^>]*>/g) ?? []).filter((tag) => !/ width="\d+"/.test(tag) || !/ height="\d+"/.test(tag));
  check(bare.length === 0, `${route}: ${bare.length} image(s) without width and height`);
}

// Market pages. Live: both languages are built, each its own canonical, each
// naming the other in hreflang, both in the sitemap, and linked from the
// footer of every page. Not live: no page anywhere links to the path.
{
  const everyPage = [];
  (function walk(dir) { for (const e of readdirSync(dir, { withFileTypes: true })) { const p = join(dir, e.name); if (e.isDirectory()) walk(p); else if (p.endsWith(".html")) everyPage.push(p); } })(OUT);
  const sitemapXml = existsSync(join(OUT, "sitemap.xml")) ? readFileSync(join(OUT, "sitemap.xml"), "utf8") : "";
  for (const page of MARKET_PAGES) {
    const en = marketPath(page);
    const ar = arPath(en);
    if (!page.live) {
      for (const file of everyPage) {
        const html = readFileSync(file, "utf8");
        check(!html.includes(`href="${en}"`) && !html.includes(`href="${ar}"`), `${file}: links to ${en}, which is not live`);
      }
      check(!sitemapXml.includes(`${BASE}${en}<`) && !sitemapXml.includes(`${BASE}${ar}<`), `sitemap: ${en} listed before it is live`);
      continue;
    }
    for (const [route, twin, lang] of [[en, ar, "ar"], [ar, en, "en"]]) {
      const html = htmlFor(route);
      check(html !== null, `market page not built: ${route}`);
      if (html === null) continue;
      check(html.includes(`rel="canonical" href="${BASE}${route}"`), `${route}: canonical should be itself`);
      check(hreflang(html, lang) === norm(BASE + twin), `${route}: hreflang ${lang} should point at ${twin}`);
      check(hreflang(html, "x-default") === norm(BASE + en), `${route}: hreflang x-default should point at ${en}`);
      check(!NOINDEX.test(html), `${route}: must not be noindex`);
      check(sitemapXml.includes(`<loc>${BASE}${route}</loc>`), `sitemap: ${route} missing`);
    }
    // The footer carries the link on every page of that language.
    for (const file of everyPage) {
      const html = readFileSync(file, "utf8");
      if (!html.includes("<footer")) continue;
      const route = /<html[^>]*lang="ar"/.test(html) ? ar : en;
      check(html.includes(`href="${route}"`), `${file}: no link to ${route}`);
    }
  }
}

// Guides: every one is built in both languages; only the unlisted are noindex.
for (const route of [...GUIDES, ...GUIDES.map(arPath)]) {
  const html = htmlFor(route);
  check(html !== null, `missing guide artifact: ${route}`);
  if (html === null) continue;
  check(html.includes(`rel="canonical" href="${BASE}${route}"`), `${route}: canonical should be ${route}`);
  check(NOINDEX.test(html) === isUnlisted(route), `${route}: ${isUnlisted(route) ? "should be noindex" : "must not be noindex"}`);
}

check(existsSync(join(OUT, "_next", "static")), "static export missing _next assets");
const maps = [];
(function walk(dir) { for (const e of readdirSync(dir, { withFileTypes: true })) { const p = join(dir, e.name); if (e.isDirectory()) walk(p); else if (p.endsWith(".map")) maps.push(p); } })(OUT);
check(maps.length === 0, `source maps shipped: ${maps.slice(0, 3).join(", ")}`);

check(existsSync(join(OUT, "sitemap.xml")), "missing sitemap.xml");
if (existsSync(join(OUT, "sitemap.xml"))) {
  const sitemap = readFileSync(join(OUT, "sitemap.xml"), "utf8");
  for (const route of AR_ROUTES) {
    const listed = sitemap.includes(`<loc>${BASE}${route}</loc>`);
    const wanted = ARABIC_LIVE && !isUnlisted(route);
    check(listed === wanted, `sitemap: ${route} ${wanted ? "missing" : "listed but should not be"}`);
  }
  for (const route of [...UNLISTED, ...UNLISTED.map(arPath)]) {
    check(!sitemap.includes(`${BASE}${route}<`), `sitemap: ${route} is unlisted but still in the sitemap`);
  }
  for (const route of [...GUIDES, ...GUIDES.map(arPath)].filter((r) => !isUnlisted(r))) {
    check(sitemap.includes(`<loc>${BASE}${route}</loc>`), `sitemap: ${route} missing`);
  }
}

// No listed page may link to an unlisted one (unlisted pages may link to each other).
{
  const all = [...UNLISTED, ...UNLISTED.map(arPath)];
  const own = new Set(all.map((r) => join(OUT, `${r}.html`)));
  const pages = [];
  (function walk(dir) { for (const e of readdirSync(dir, { withFileTypes: true })) { const p = join(dir, e.name); if (e.isDirectory()) walk(p); else if (p.endsWith(".html")) pages.push(p); } })(OUT);
  for (const page of pages.filter((p) => !own.has(p))) {
    const html = readFileSync(page, "utf8");
    for (const route of all) check(!html.includes(`href="${route}"`), `${page}: links to the unlisted page ${route}`);
  }
}

check(existsSync(join(OUT, "404.html")) && readFileSync(join(OUT, "404.html"), "utf8").includes('dir="rtl"'), "404.html is not bilingual");

// The contact form is the only conversion path; warn loudly when the build has
// no Formspree endpoint (set NEXT_PUBLIC_FORMSPREE_ID in the hosting env).
const chunks = join(OUT, "_next", "static", "chunks");
const formWired = readdirSync(chunks).some((f) => f.endsWith(".js") && /formspree\.io\/f\/[A-Za-z0-9]+|FORMSPREE_ID\|\|"[A-Za-z0-9]+"/.test(readFileSync(join(chunks, f), "utf8")));
if (!formWired) console.warn("WARNING: contact form has no Formspree endpoint — set NEXT_PUBLIC_FORMSPREE_ID before deploying.");

// CMS uploads go straight to visitors unresized, so a full-size export can
// cost a phone a megabyte. Warn about any upload over 500 KB.
const IMAGE_MAX = 500 * 1024;
const uploads = join(OUT, "uploads");
const big = existsSync(uploads)
  ? readdirSync(uploads, { recursive: true }).map(String).filter((f) => /\.(webp|png|jpe?g|avif)$/i.test(f) && statSync(join(uploads, f)).size > IMAGE_MAX)
  : [];
for (const f of big) console.warn(`WARNING: uploads/${f} is ${Math.round(statSync(join(uploads, f)).size / 1024)} KB; resize it to about 2000px wide before publishing.`);
if (failures.length) { console.error("FAIL:\n" + failures.join("\n")); process.exit(1); }
console.log(`OK: ${ROUTES.length + AR_ROUTES.length} routes verified (en+ar, ARABIC_LIVE=${ARABIC_LIVE})`);
