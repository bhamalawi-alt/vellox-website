// Website design in Saudi Arabia: search title and description per language.
// The page text is the two Markdown files beside this one (en.md, ar.md),
// copied unchanged from the approved content piece; see src/content/market-copy.ts.
import type { Locale } from "../../../lib/i18n";

export const WEBSITE_DESIGN_SAUDI_ARABIA = {
  slug: "website-design-saudi-arabia",
  title: {
    en: "Web Design Company in Saudi Arabia — Vellox Studio",
    ar: "شركة تصميم مواقع في السعودية — Vellox Studio",
  },
  description: {
    en: "Vellox Studio designs and builds Arabic and English websites for companies in Saudi Arabia: fast on mobile, ready for search. Get a free website audit.",
    ar: "نصمّم ونطوّر مواقع إلكترونية لشركات في السعودية: عربية أولًا وإنجليزية عند الحاجة، سريعة على الجوال ومهيّأة لمحركات البحث. اطلبوا تدقيقًا مجانيًا لموقعكم.",
  },
  /** The country named in the Service markup. */
  country: "Saudi Arabia",
} satisfies {
  slug: string;
  title: Record<Locale, string>;
  description: Record<Locale, string>;
  country: string;
};
