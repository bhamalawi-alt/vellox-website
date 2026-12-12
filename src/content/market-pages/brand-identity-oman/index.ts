// Brand identity in Oman: search title and description per language.
// The page text is the two Markdown files beside this one (en.md, ar.md),
// copied unchanged from the approved content piece; see src/content/market-copy.ts.
import type { Locale } from "../../../lib/i18n";

export const BRAND_IDENTITY_OMAN = {
  slug: "brand-identity-oman",
  title: {
    en: "Branding Agency in Oman — Vellox Studio",
    ar: "تصميم شعار وهوية بصرية في سلطنة عُمان — Vellox Studio",
  },
  description: {
    en: "A remote branding studio for companies in Muscat and across Oman: logo and full identity in Arabic and English. Get a free brand health check.",
    ar: "تصميم شعار وهوية بصرية لشركات في مسقط وسائر سلطنة عُمان من استوديو يعمل عن بُعد، بالعربية والإنجليزية. اطلبوا فحصًا مجانيًا لهويتكم.",
  },
  /** The country named in the Service markup. */
  country: "Oman",
  serviceType: "Brand identity design",
} satisfies {
  slug: string;
  title: Record<Locale, string>;
  description: Record<Locale, string>;
  country: string | string[];
  serviceType?: string;
};
