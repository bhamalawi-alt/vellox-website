import { describe, expect, it } from "bun:test";
import sitemap from "./sitemap";
import { getArticles, getListedArticles, isListedArticle } from "../content/articles";
import { isListedService, SERVICES, UNLISTED_SERVICES } from "../content/services";
import { BASE } from "../lib/seo";

describe("sitemap", () => {
  const entries = sitemap();
  it("names the English page as x-default on every entry, like the page head does", () => {
    for (const entry of entries) {
      const languages = entry.alternates?.languages as Record<string, string>;
      expect(languages["x-default"]).toBe(languages.en);
    }
  });
  it("dates each guide with its last rewrite, in both languages", () => {
    for (const article of getListedArticles("en")) {
      const date = article.updated ?? article.date;
      for (const prefix of ["", "/ar"]) {
        const entry = entries.find((e) => e.url === `${BASE}${prefix}/insights/${article.slug}`)!;
        expect(entry.lastModified).toBe(date);
      }
    }
  });
  it("dates every service page with its last content edit, in both languages", () => {
    for (const service of SERVICES.filter((s) => isListedService(s.slug))) {
      for (const prefix of ["", "/ar"]) {
        const entry = entries.find((e) => e.url === `${BASE}${prefix}/services/${service.slug}`)!;
        expect(entry.lastModified).toBeDefined();
        expect(entry.lastModified).toBe(service.updated);
      }
    }
  });
  it("leaves out the services the studio no longer promotes, in both languages", () => {
    expect(UNLISTED_SERVICES.size).toBeGreaterThan(0);
    for (const slug of UNLISTED_SERVICES) {
      for (const prefix of ["", "/ar"]) {
        expect(entries.find((e) => e.url === `${BASE}${prefix}/services/${slug}`)).toBeUndefined();
      }
    }
  });
  it("leaves out the guides of those services, in both languages", () => {
    const unlisted = getArticles("en").filter((a) => !isListedArticle(a));
    expect(unlisted.length).toBeGreaterThan(0);
    for (const article of unlisted) {
      for (const prefix of ["", "/ar"]) {
        expect(entries.find((e) => e.url === `${BASE}${prefix}/insights/${article.slug}`)).toBeUndefined();
      }
    }
  });
  it("keeps every remaining entry in both languages, each naming the other", () => {
    const urls = new Set(entries.map((e) => e.url));
    for (const entry of entries) {
      const languages = entry.alternates?.languages as Record<string, string>;
      expect(urls.has(languages.en)).toBe(true);
      expect(urls.has(languages.ar)).toBe(true);
      expect([languages.en, languages.ar]).toContain(entry.url);
    }
  });
  it("leaves undated pages without a date rather than stamping the build time", () => {
    expect(entries.find((e) => e.url === `${BASE}/about`)!.lastModified).toBeUndefined();
  });
});
