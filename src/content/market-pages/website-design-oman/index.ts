// Website design in Oman: search title and description per language.
// The page text is the two Markdown files beside this one (en.md, ar.md),
// copied unchanged from the approved content piece; see src/content/market-copy.ts.
import type { Locale } from "../../../lib/i18n";

export const WEBSITE_DESIGN_OMAN = {
  slug: "website-design-oman",
  title: {
    en: "Web Design Company in Oman — Vellox Studio",
    ar: "شركة تصميم مواقع في سلطنة عُمان — Vellox Studio",
  },
  description: {
    en: "Vellox Studio designs and builds Arabic and English websites for companies in Oman: fast on mobile, ready for search. Get a free website audit.",
    ar: "نصمّم ونطوّر مواقع إلكترونية لشركات في سلطنة عُمان: عربية وإنجليزية، سريعة على الهاتف ومهيّأة لمحركات البحث. اطلبوا تدقيقًا مجانيًا لموقعكم.",
  },
  /** The country named in the Service markup. */
  country: "Oman",
} satisfies {
  slug: string;
  title: Record<Locale, string>;
  description: Record<Locale, string>;
  country: string | string[];
};
