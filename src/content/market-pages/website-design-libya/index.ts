// Website design in Libya: search title and description per language.
// The page text is the two Markdown files beside this one (en.md, ar.md),
// copied unchanged from the approved content piece; see src/content/market-copy.ts.
import type { Locale } from "../../../lib/i18n";

export const WEBSITE_DESIGN_LIBYA = {
  slug: "website-design-libya",
  title: {
    en: "Web Design Company in Libya — Vellox Studio",
    ar: "شركة تصميم مواقع في ليبيا — Vellox Studio",
  },
  description: {
    en: "Vellox Studio designs and builds Arabic and English websites for businesses in Libya: fast on a phone, ready for search. Get a free website audit.",
    ar: "نصمّم ونبني مواقع إلكترونية للأنشطة التجارية في ليبيا بالعربية والإنجليزية، سريعة على الهاتف ومهيّأة لمحركات البحث. اطلب تدقيقًا مجانيًا لموقعك.",
  },
  /** The country named in the Service markup. */
  country: "Libya",
} satisfies {
  slug: string;
  title: Record<Locale, string>;
  description: Record<Locale, string>;
  country: string;
};
