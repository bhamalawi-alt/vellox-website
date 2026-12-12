// Market landing pages: one page per country and service, in both languages
// at the same path (/<slug> and /ar/<slug>). This list is the single switch
// for everything that announces such a page: the "Markets" group in the
// footer, the links from the home page, the services index, the matching
// service page and guides, and the sitemap entries.
//
// A page is announced only while `live` is true. Set it in the same pull
// request that adds the page's routes (src/app/(en)/<slug>/page.tsx and
// src/app/(ar)/ar/<slug>/page.tsx, both using pageMeta with path `/<slug>`,
// which gives the canonical and the hreflang pair) and its two lines in
// public/llms.txt. Until then nothing links to the path, so no visitor or
// crawler is sent to a page that answers 404.

import type { Locale } from "../lib/i18n";

export type MarketPage = {
  slug: string;
  /** The URL path when it is not `/<slug>` (the social media add-on lives
   *  under /services). Routes, sitemap and links all follow it. */
  path?: string;
  live: boolean;
  /** ISO date of the last content edit, for the sitemap. Required once live. */
  updated: string;
  /** The link text, the same wherever the page is linked. No two pages share
   *  one, so the same words never point at two pages. */
  anchor: Record<Locale, string>;
  /** The service page that links to it. */
  service: string;
  /** The guides that link to it. */
  guides: string[];
};

export const MARKET_PAGES: MarketPage[] = [
  {
    slug: "website-design-saudi-arabia",
    live: true,
    updated: "2026-12-06",
    anchor: { en: "Website design in Saudi Arabia", ar: "تصميم المواقع في السعودية" },
    service: "web-development",
    guides: ["how-much-does-a-website-cost", "how-to-choose-a-web-design-company"],
  },
  {
    slug: "website-design-libya",
    live: true,
    updated: "2026-12-03",
    anchor: { en: "Website design in Libya", ar: "تصميم المواقع في ليبيا" },
    service: "web-development",
    guides: ["how-much-does-a-website-cost", "online-store-oman-libya"],
  },
  {
    slug: "shopify-store-saudi-arabia",
    live: true,
    updated: "2026-12-03",
    anchor: { en: "Shopify store design in Saudi Arabia", ar: "تصميم متجر Shopify في السعودية" },
    service: "ecommerce",
    guides: [],
  },
  {
    slug: "brand-identity-saudi-arabia",
    live: true,
    updated: "2026-12-03",
    anchor: { en: "Brand identity in Saudi Arabia", ar: "الهوية البصرية في السعودية" },
    service: "brand-identity",
    guides: [],
  },
  {
    slug: "website-design-uae",
    live: true,
    updated: "2027-01-03",
    anchor: { en: "Website design in the UAE", ar: "تصميم المواقع في الإمارات" },
    service: "web-development",
    guides: ["how-much-does-a-website-cost", "how-to-choose-a-web-design-company"],
  },
  {
    slug: "website-design-oman",
    live: true,
    updated: "2027-01-10",
    anchor: { en: "Website design in Oman", ar: "تصميم المواقع في سلطنة عُمان" },
    service: "web-development",
    guides: ["how-much-does-a-website-cost", "how-to-choose-a-web-design-company", "online-store-oman-libya"],
  },
  {
    slug: "brand-identity-uae",
    live: true,
    updated: "2027-01-17",
    anchor: { en: "Brand identity in the UAE", ar: "الهوية البصرية في الإمارات" },
    service: "brand-identity",
    guides: [],
  },
  {
    slug: "brand-identity-oman",
    live: true,
    updated: "2027-01-24",
    anchor: { en: "Brand identity in Oman", ar: "الهوية البصرية في سلطنة عُمان" },
    service: "brand-identity",
    guides: ["brand-identity-cost-oman-libya"],
  },
  {
    slug: "social-media-video",
    path: "/services/social-media-video",
    live: true,
    updated: "2027-01-31",
    anchor: { en: "Social media content and video", ar: "محتوى وفيديو للتواصل الاجتماعي" },
    service: "visual-content",
    guides: [],
  },
];

/** The English URL path of a market page. */
export function marketPath(page: Pick<MarketPage, "slug" | "path">): string {
  return page.path ?? `/${page.slug}`;
}

/** The market pages that exist and may be linked. */
export function getLiveMarketPages(pages: MarketPage[] = MARKET_PAGES): MarketPage[] {
  return pages.filter((page) => page.live);
}

/** Live market pages linked from a service page or a guide. */
export function getMarketPagesFor(
  where: { service: string } | { guide: string },
  pages: MarketPage[] = MARKET_PAGES,
): MarketPage[] {
  return getLiveMarketPages(pages).filter((page) =>
    "service" in where ? page.service === where.service : page.guides.includes(where.guide),
  );
}
