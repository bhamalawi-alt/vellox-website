import { describe, expect, it } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import sitemap from "../app/sitemap";
import { BASE } from "../lib/seo";
import { getArticle } from "./articles";
import { getLiveMarketPages, getMarketPagesFor, MARKET_PAGES, marketPath, type MarketPage } from "./markets";
import { isListedService } from "./services";

const sample = (over: Partial<MarketPage>): MarketPage => ({
  slug: "x",
  live: true,
  updated: "2026-12-06",
  anchor: { en: "X", ar: "س" },
  service: "web-development",
  guides: ["how-much-does-a-website-cost"],
  ...over,
});

describe("market pages", () => {
  it("gives every page its own path and its own link text, in both languages", () => {
    for (const values of [
      MARKET_PAGES.map((p) => p.slug),
      MARKET_PAGES.map((p) => p.anchor.en),
      MARKET_PAGES.map((p) => p.anchor.ar),
    ]) {
      expect(new Set(values).size).toBe(values.length);
    }
    for (const page of MARKET_PAGES) {
      expect(page.slug).toMatch(/^[a-z0-9-]+$/);
      expect(page.anchor.ar).toMatch(/[؀-ۿ]/);
      expect(page.anchor.en).not.toMatch(/[؀-ۿ]/);
    }
  });
  it("links each page from a listed service and from real guides", () => {
    for (const page of MARKET_PAGES) {
      expect(isListedService(page.service)).toBe(true);
      for (const slug of page.guides) expect(getArticle("en", slug), slug).toBeDefined();
    }
  });
  it("announces nothing for a page that is not live", () => {
    const pages = [sample({ slug: "a", live: false }), sample({ slug: "b" })];
    expect(getLiveMarketPages(pages).map((p) => p.slug)).toEqual(["b"]);
    expect(getMarketPagesFor({ service: "web-development" }, pages).map((p) => p.slug)).toEqual(["b"]);
    expect(getMarketPagesFor({ guide: "how-much-does-a-website-cost" }, pages).map((p) => p.slug)).toEqual(["b"]);
    expect(getMarketPagesFor({ service: "ecommerce" }, pages)).toEqual([]);
    expect(getMarketPagesFor({ guide: "another-guide" }, pages)).toEqual([]);
  });
  // A page may go live only with its routes, its date and its llms.txt lines,
  // so a link to it can never lead to a 404.
  it("lets a page go live only when its routes, date and llms.txt lines exist", () => {
    const llms = readFileSync(join(process.cwd(), "public", "llms.txt"), "utf8");
    for (const page of getLiveMarketPages()) {
      expect(page.updated, page.slug).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(existsSync(join(process.cwd(), "src", "app", "(en)", ...marketPath(page).split("/").filter(Boolean), "page.tsx")), `${page.slug}: English route`).toBe(true);
      expect(existsSync(join(process.cwd(), "src", "app", "(ar)", "ar", ...marketPath(page).split("/").filter(Boolean), "page.tsx")), `${page.slug}: Arabic route`).toBe(true);
      expect(llms).toContain(`(${BASE}${marketPath(page)})`);
      expect(llms).toContain(`(${BASE}/ar${marketPath(page)})`);
    }
  });
  it("lists exactly the live pages in the sitemap, in both languages, dated", () => {
    const entries = sitemap();
    for (const page of MARKET_PAGES) {
      for (const prefix of ["", "/ar"]) {
        const entry = entries.find((e) => e.url === `${BASE}${prefix}${marketPath(page)}`);
        if (page.live) expect(entry?.lastModified).toBe(page.updated);
        else expect(entry).toBeUndefined();
      }
    }
  });
});
