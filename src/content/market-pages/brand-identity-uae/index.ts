// Brand identity in the UAE: search title and description per language.
// The page text is the two Markdown files beside this one (en.md, ar.md),
// copied unchanged from the approved content piece; see src/content/market-copy.ts.
import type { Locale } from "../../../lib/i18n";

export const BRAND_IDENTITY_UAE = {
  slug: "brand-identity-uae",
  title: {
    en: "Branding Agency in the UAE — Vellox Studio",
    ar: "تصميم شعار وهوية بصرية في الإمارات — Vellox Studio",
  },
  description: {
    en: "A remote branding studio for companies in Dubai, Abu Dhabi and Sharjah: logo and full identity in Arabic and English. Get a free brand health check.",
    ar: "نصمّم الشعار والهوية البصرية لشركات في الإمارات: استراتيجية العلامة والألوان والخطوط ودليل الهوية، بالعربية والإنجليزية. اطلبوا فحصًا مجانيًا لهويتكم.",
  },
  /** The country named in the Service markup. */
  country: "United Arab Emirates",
  serviceType: "Brand identity design",
} satisfies {
  slug: string;
  title: Record<Locale, string>;
  description: Record<Locale, string>;
  country: string | string[];
  serviceType?: string;
};
