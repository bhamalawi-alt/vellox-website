export const COPY = {
  "metaTitle": "Vellox Studio — Brand, Websites & ERP for Libya & the Gulf",
  "hero": {
    "metaLeft": "Remote-first",
    "metaRight": "Libya & Gulf",
    "eyebrow": "Business Development Studio",
    "headline": "We design brands and build websites and stores for companies in Libya and the Gulf.",
    "support": "One team from the first logo to the store that sells it — and, when you're ready, the system that runs the business.",
    "metaDescription": "Brand identity, web design, eCommerce and ERP implementation for companies in Libya, Saudi Arabia, the UAE and Oman. One team from strategy to launch.",
    "primaryCta": "Start a Project",
    "emphasis": ["Libya", "Gulf."],
    "secondaryCta": "View Work",
  },
  "marquee": [
    "Brand Strategy",
    "Brand Identity",
    "User Experience Design",
    "Web Development",
    "eCommerce",
    "Web and Mobile Apps",
    "Visual Content",
    "ERP Consulting & Implementation",
  ],
  "whatWeDo": {
    "heading": "Start with the brand or the website. Add the rest when you're ready.",
    "body": "Most founders come to us for a brand or a website or store. The app and the system that runs the business come later, from the same team.",
    "stages": [
      { "heading": "Brand", "slugs": ["brand-strategy", "brand-identity", "visual-content"] },
      { "heading": "Website and store", "slugs": ["web-development", "ecommerce", "user-experience-design"] },
      { "heading": "Apps and operations", "slugs": ["web-mobile-applications", "erp-implementation"] },
    ],
  },
  "erpNote": {
    "lead": "ERP consulting and implementation.",
    "body": "When the spreadsheets stop coping, we help you choose the right system and set it up around how you already work, most often ERPNext, the open-source ERP for accounting, stock, and sales.",
    "link": "How we run an ERP project",
  },
  "proof": {
    "heading": "Recent work",
    "clientsHeading": "Recent clients",
    "quotesHeading": "In their words",
    "testimonialNames": [] as string[],
    "allWork": "All work",
    "allReferences": "All six references",
  },
  "numbers": {
    "heading": "By the numbers",
    "note": "Client references available on request.",
    "stats": [] as { value: number; suffix: string; label: string; sub: string; href?: string }[],
  },
  "ctaBand": {
    "heading": "Ready to get started?",
    "body": "Tell us what you're building and where it's stuck. We work with founders across Libya, the Gulf and Oman, reply within a working day, and start with a 20-minute call: no deck, no pitch.",
  },
};

export type PageCopy = typeof COPY;
