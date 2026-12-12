// Social media content and video: search title and description per language.
// The page text is the two Markdown files beside this one (en.md, ar.md),
// copied unchanged from the approved content piece; see src/content/market-copy.ts.
import type { Locale } from "../../../lib/i18n";

export const SOCIAL_MEDIA_VIDEO = {
  slug: "social-media-video",
  /** The page lives under /services, not at the site root. */
  path: "/services/social-media-video",
  title: {
    en: "Social Media Content & Video Editing — Vellox Studio",
    ar: "محتوى وفيديو لحسابات التواصل الاجتماعي — Vellox Studio",
  },
  description: {
    en: "Social media content, AI videos and video editing, offered as an add-on to a brand or website project. In Arabic and English. Talk to us on WhatsApp.",
    ar: "محتوى لحسابات التواصل الاجتماعي وفيديوهات بالذكاء الاصطناعي ومونتاج فيديو، نقدّمها إضافةً إلى مشروع الهوية أو الموقع. بالعربية والإنجليزية. تحدّثوا معنا.",
  },
  /** The country named in the Service markup. */
  country: ["Libya", "Saudi Arabia", "United Arab Emirates", "Oman"],
  serviceType: "Social media content, AI video and video editing",
} satisfies {
  slug: string;
  path?: string;
  title: Record<Locale, string>;
  description: Record<Locale, string>;
  country: string | string[];
  serviceType?: string;
};
