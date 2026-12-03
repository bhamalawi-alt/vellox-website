// Shopify store design in Saudi Arabia: search title and description per language.
// The page text is the two Markdown files beside this one (en.md, ar.md),
// copied unchanged from the approved content piece; see src/content/market-copy.ts.
import type { Locale } from "../../../lib/i18n";

export const SHOPIFY_STORE_SAUDI_ARABIA = {
  slug: "shopify-store-saudi-arabia",
  title: {
    en: "Shopify Agency in Saudi Arabia — Vellox Studio",
    ar: "تصميم متجر إلكتروني في السعودية على Shopify — Vellox Studio",
  },
  description: {
    en: "Shopify store design and setup for brands in Saudi Arabia: Arabic and English product pages, payments and shipping set up. Get a free store audit.",
    ar: "نصمّم ونجهّز متجركم على Shopify للسوق السعودي: صفحات منتجات بالعربية والإنجليزية وإعداد الدفع والشحن. اطلبوا تدقيقًا مجانيًا لمتجركم وصفحة الدفع.",
  },
  /** The country named in the Service markup. */
  country: "Saudi Arabia",
  serviceType: "Shopify store design and setup",
} satisfies {
  slug: string;
  title: Record<Locale, string>;
  description: Record<Locale, string>;
  country: string;
  serviceType?: string;
};
