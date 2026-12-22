// Brand identity in Saudi Arabia: search title and description per language.
// The page text is the two Markdown files beside this one (en.md, ar.md),
// copied unchanged from the approved content piece; see src/content/market-copy.ts.
import type { Locale } from "../../../lib/i18n";

export const BRAND_IDENTITY_SAUDI_ARABIA = {
  slug: "brand-identity-saudi-arabia",
  title: {
    en: "Branding Agency in Saudi Arabia — Vellox Studio",
    ar: "شركة تصميم هوية بصرية في السعودية — Vellox Studio",
  },
  description: {
    en: "Brand identity for companies in Saudi Arabia: strategy, logo, colours, typography and guidelines, in Arabic and English. Get a free brand health check.",
    ar: "نصمّم هوية بصرية متكاملة لشركات في السعودية: استراتيجية العلامة والشعار والألوان والخطوط ودليل الهوية، بالعربية والإنجليزية. اطلبوا فحصًا مجانيًا لهويتكم.",
  },
  /** The country named in the Service markup. */
  country: "Saudi Arabia",
  serviceType: "Brand identity design",
} satisfies {
  slug: string;
  title: Record<Locale, string>;
  description: Record<Locale, string>;
  country: string;
  serviceType?: string;
};
