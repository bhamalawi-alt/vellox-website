// Website design in the UAE: search title and description per language.
// The page text is the two Markdown files beside this one (en.md, ar.md),
// copied unchanged from the approved content piece; see src/content/market-copy.ts.
import type { Locale } from "../../../lib/i18n";

export const WEBSITE_DESIGN_UAE = {
  slug: "website-design-uae",
  title: {
    en: "Web Design Company in the UAE — Vellox Studio",
    ar: "شركة تصميم مواقع في الإمارات — Vellox Studio",
  },
  description: {
    en: "Vellox Studio designs and builds Arabic and English websites for companies in the UAE: fast on mobile, ready for search. Get a free website audit.",
    ar: "نصمّم ونطوّر مواقع إلكترونية لشركات في الإمارات: عربية وإنجليزية، سريعة على الهاتف ومهيّأة لمحركات البحث. اطلبوا تدقيقًا مجانيًا لموقعكم.",
  },
  /** The country named in the Service markup. */
  country: "United Arab Emirates",
} satisfies {
  slug: string;
  title: Record<Locale, string>;
  description: Record<Locale, string>;
  country: string | string[];
};
