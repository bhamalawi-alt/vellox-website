// The ISO date each page's content last changed, for the sitemap's lastmod.
// Service pages, guides and projects carry their own date (`updated`); these
// are the pages that have none. Change a date here in the same commit that
// changes the page's copy, title or description. Never the build date: a
// lastmod that moves on every deploy tells crawlers nothing.
export const PAGE_UPDATED: Record<string, string> = {
  "/": "2026-12-02",
  "/services": "2026-12-02",
  "/about": "2026-12-02",
  "/contact": "2026-11-15",
  // Also changes when a project is added or its card changes.
  "/portfolio": "2026-11-13",
  // The sitemap uses the newest listed guide's date when that is later.
  "/insights": "2026-12-02",
  // The same day the page itself shows as "Last updated".
  "/privacy": "2026-10-31",
  "/terms": "2026-10-26",
};
