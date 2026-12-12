import type { MetadataRoute } from "next";
import { BASE } from "../lib/seo";
import { ARABIC_LIVE, localePath } from "../lib/i18n";
import { isListedService, SERVICES } from "../content/services";
import { getListedArticles } from "../content/articles";
import { getProjects } from "../lib/projects";
import { PAGE_UPDATED } from "../content/page-dates";
import { getLiveMarketPages, marketPath } from "../content/markets";

export const dynamic = "force-static";

type Entry = { path: string; priority: number; lastModified?: string };

// Unlisted services (see UNLISTED_SERVICES) and their guides are noindex and
// stay out of here.
// Every URL carries the date its content last changed: services, guides and
// projects from their own `updated`, the rest from PAGE_UPDATED. Never the
// build timestamp, which tells crawlers nothing.
// While the Arabic site is live every English URL lists its Arabic twin as an
// alternate and the Arabic URLs are listed too; otherwise only English.
export default function sitemap(): MetadataRoute.Sitemap {
  const guides = getListedArticles("en");
  const newestGuide = guides.map((a) => a.updated ?? a.date).sort().at(-1) ?? "";
  const pageDate = (path: string) =>
    path === "/insights" && newestGuide > (PAGE_UPDATED[path] ?? "") ? newestGuide : PAGE_UPDATED[path];
  const entries: Entry[] = [
    { path: "/", priority: 1, lastModified: pageDate("/") },
    { path: "/services", priority: 0.9, lastModified: pageDate("/services") },
    ...SERVICES.filter((service) => isListedService(service.slug)).map((service) => ({
      path: `/services/${service.slug}`,
      priority: 0.9,
      lastModified: service.updated,
    })),
    ...getLiveMarketPages().map((page) => ({ path: marketPath(page), priority: 0.9, lastModified: page.updated })),
    ...getProjects("en").map((project) => ({
      path: `/portfolio/${project.slug}`,
      priority: 0.8,
      lastModified: project.updated || undefined,
    })),
    ...["/about", "/contact", "/portfolio", "/insights"].map((path) => ({ path, priority: 0.7, lastModified: pageDate(path) })),
    ...guides.map((article) => ({
      path: `/insights/${article.slug}`,
      priority: 0.7,
      lastModified: article.updated ?? article.date,
    })),
    ...["/privacy", "/terms"].map((path) => ({ path, priority: 0.3, lastModified: pageDate(path) })),
  ];

  const alternates = (path: string) =>
    ARABIC_LIVE
      ? { languages: { en: BASE + path, ar: BASE + localePath("ar", path), "x-default": BASE + path } }
      : undefined;

  const en = entries.map((e) => ({
    url: BASE + e.path,
    priority: e.priority,
    lastModified: e.lastModified,
    alternates: alternates(e.path),
  }));
  if (!ARABIC_LIVE) return en;
  const ar = entries.map((e) => ({
    url: BASE + localePath("ar", e.path),
    priority: e.priority,
    lastModified: e.lastModified,
    alternates: alternates(e.path),
  }));
  return [...en, ...ar];
}
