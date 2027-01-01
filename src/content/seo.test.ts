import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { getListedServices, getServices, isListedService } from "./services";
import { aboutCopy, contactCopy, homeCopy, insightsCopy, portfolioCopy, servicesIndexCopy } from "./pages";
import { getSite } from "./site";
import type { Locale } from "../lib/i18n";
import { getFaq } from "./faq";
import { articleLinks, getArticle, getArticles, getArticlesForService, getListedArticles, getRelatedArticles, isListedArticle } from "./articles";
import { getUi } from "./ui";
import { getProjects } from "../lib/projects";
import { getLiveMarketPages } from "./markets";

// Search-result limits: Google cuts titles after about 60 characters and
// descriptions after about 160. Below 110 a description wastes the space.
const TITLE_MAX = 60;
const DESC_MIN = 110;
const DESC_MAX = 160;

// The markets the site targets, as searchers write them.
const MARKET = { en: /Libya|Gulf|Saudi|UAE|Oman/, ar: /ليبيا|الخليج|السعودية|الإمارات|عُمان/ };

function pages(locale: Locale) {
  return [
    { name: "home", title: homeCopy(locale).metaTitle, desc: homeCopy(locale).hero.metaDescription },
    { name: "about", title: aboutCopy(locale).metaTitle, desc: aboutCopy(locale).metaDescription },
    { name: "services", title: servicesIndexCopy(locale).metaTitle, desc: servicesIndexCopy(locale).metaDescription },
    { name: "portfolio", title: portfolioCopy(locale).metaTitle, desc: portfolioCopy(locale).metaDescription },
    { name: "contact", title: contactCopy(locale).metaTitle, desc: contactCopy(locale).metaDescription },
  ];
}

for (const locale of ["en", "ar"] as const) {
  describe(`${locale} search snippets`, () => {
    for (const page of pages(locale)) {
      it(`${page.name}: description fits and names the target markets`, () => {
        expect(page.desc.length).toBeGreaterThanOrEqual(DESC_MIN);
        expect(page.desc.length).toBeLessThanOrEqual(DESC_MAX);
        expect(page.desc).toMatch(MARKET[locale]);
      });
      if (locale === "en") {
        it(`${page.name}: title fits`, () => expect(page.title.length).toBeLessThanOrEqual(TITLE_MAX));
      }
    }

    for (const service of getServices(locale)) {
      it(`${service.slug}: has its own H1 heading and a description that fits`, () => {
        expect(service.heading.trim().length).toBeGreaterThan(0);
        expect(service.metaDescription.length).toBeGreaterThanOrEqual(DESC_MIN);
        expect(service.metaDescription.length).toBeLessThanOrEqual(DESC_MAX);
        if (locale === "en") expect(service.metaTitle.length).toBeLessThanOrEqual(TITLE_MAX);
      });
    }
  });
}

// The studio's own top-level pages, the footer and the home page name only the
// services it promotes: brand, websites and stores.
describe("studio pages name only the promoted services", () => {
  const RETIRED = /ERP|Frappe|Odoo/;
  for (const locale of ["en", "ar"] as const) {
    it(`${locale}: titles and descriptions of home, services, about and insights`, () => {
      const texts = [
        homeCopy(locale).metaTitle,
        homeCopy(locale).hero.metaDescription,
        servicesIndexCopy(locale).metaTitle,
        servicesIndexCopy(locale).metaDescription,
        aboutCopy(locale).metaTitle,
        aboutCopy(locale).metaDescription,
        insightsCopy(locale).metaTitle,
        insightsCopy(locale).lede,
      ];
      for (const text of texts) expect(text).not.toMatch(RETIRED);
      for (const title of [texts[0], texts[2], texts[4], texts[6]]) expect(title.length).toBeLessThanOrEqual(TITLE_MAX);
    });
    it(`${locale}: contact page, About facts and project cards`, () => {
      expect(JSON.stringify(contactCopy(locale))).not.toMatch(/ERP|Frappe|Odoo|ERPNext/);
      expect(JSON.stringify(getUi(locale).facts)).not.toMatch(/ERP|Frappe|Odoo|ERPNext/);
      for (const p of getProjects(locale)) {
        expect(`${p.industry} ${p.summary}`, p.slug).not.toMatch(/ERP|Frappe|Odoo|ERPNext/);
      }
    });
    it(`${locale}: home page copy and footer`, () => {
      expect(JSON.stringify(homeCopy(locale))).not.toMatch(/ERP|Frappe|Odoo|erp-implementation/);
      expect(JSON.stringify(getSite(locale).FOOTER_COLUMNS)).not.toMatch(/ERP|Frappe|Odoo|erp-implementation/);
    });
  }
});

// public/llms.txt is the summary AI assistants read. It lists only pages that
// are indexable, and none of the services the studio no longer promotes.
describe("llms.txt", () => {
  const text = readFileSync(join(process.cwd(), "public", "llms.txt"), "utf8");
  const paths = [...text.matchAll(/\]\(https:\/\/www\.velloxstudio\.com(\/[^)\s]*)?\)/g)].map((m) => m[1] ?? "/");
  const strip = (p: string) => p.replace(/^\/ar(?=\/|$)/, "") || "/";
  it("opens with brand, websites and stores, and names no retired service", () => {
    expect(text).not.toMatch(/ERP|Frappe|Odoo|ZATCA/);
    expect(text.split("\n")[2]).toMatch(/^> Vellox Studio is a brand and web studio/);
    expect(text.split("\n")[2]).toMatch(/Shopify/);
  });
  it("links only to listed services and listed guides", () => {
    const services = new Set(getListedServices("en").map((s) => `/services/${s.slug}`));
    const guides = new Set(getListedArticles("en").map((a) => `/insights/${a.slug}`));
    const linked = paths.map(strip);
    for (const p of linked.filter((x) => x.startsWith("/services/"))) expect(services.has(p), p).toBe(true);
    for (const p of linked.filter((x) => x.startsWith("/insights/"))) expect(guides.has(p), p).toBe(true);
    // Every listed service and guide is there, in both languages.
    for (const prefix of ["", "/ar"]) {
      for (const p of [...services, ...guides]) expect(paths, `${prefix}${p}`).toContain(`${prefix}${p}`);
    }
  });
  it("states no service duration in weeks", () => {
    expect(text).not.toMatch(/\d\s*[–-]\s*\d+ weeks|أسابيع|أسبوع/);
  });
});

describe("service FAQs", () => {
  for (const service of getServices("en")) {
    it(`${service.slug}: has the same number of questions in both languages`, () => {
      const en = getFaq("en", service.slug);
      const ar = getFaq("ar", service.slug);
      expect(en.length).toBeGreaterThanOrEqual(3);
      expect(ar.length).toBe(en.length);
      for (const item of [...en, ...ar]) {
        expect(item.q.trim().length).toBeGreaterThan(0);
        expect(item.a.trim().length).toBeGreaterThan(0);
      }
    });
  }
  it("has a heading for the FAQ section in both languages", () => {
    expect(getUi("en").faqHeading.length).toBeGreaterThan(0);
    expect(getUi("ar").faqHeading).not.toBe(getUi("en").faqHeading);
  });
});

describe("pages that used to compete for the same search", () => {
  it("leaves 'web design company' to the web design page, not the homepage", () => {
    expect(homeCopy("en").metaTitle).not.toMatch(/Web Design/i);
    expect(homeCopy("ar").metaTitle).not.toMatch(/شركة تصميم مواقع/);
    expect(getServices("en").find((s) => s.slug === "web-development")!.metaTitle).not.toMatch(/Company in/);
  });
  it("leaves 'ERPNext بالعربي' to the Arabic guide, not the Arabic service page", () => {
    expect(getServices("ar").find((s) => s.slug === "erp-implementation")!.metaTitle).not.toMatch(/بالعربي/);
    expect(getArticle("ar", "erpnext-in-arabic")!.title).toMatch(/بالعربي/);
  });
  it("answers each service's price question in its own words", () => {
    for (const locale of ["en", "ar"] as const) {
      const answers = getServices(locale).flatMap((s) =>
        getFaq(locale, s.slug).filter((f) => /cost|تكلفة/i.test(f.q)).map((f) => f.a),
      );
      expect(answers.length).toBeGreaterThanOrEqual(5);
      expect(new Set(answers).size).toBe(answers.length);
    }
  });
  it("makes no partner claim until the studio is listed by Frappe", () => {
    for (const locale of ["en", "ar"] as const) {
      const text = JSON.stringify([getServices(locale), getArticles(locale), homeCopy(locale)]);
      expect(text).not.toMatch(/Frappe Partner|ERPNext Partner|شريك(ًا)? (معتمد(ًا)? )?لـ Frappe|شريك Frappe/);
    }
  });
});

// Owner-approved SF-02, SF-06, SF-15: remote services name where the studio
// works ("Libya & the Gulf") or no place at all, never "in Oman & Libya", and
// describe the four markets in brain/offers.md order. Product photography needs
// a shoot on location, so it makes no country claim.
describe("market wording", () => {
  const SF15 = ["brand-strategy", "brand-identity", "user-experience-design", "web-mobile-applications", "web-development", "ecommerce"];
  const FOUR = { en: /Libya, Saudi Arabia, the UAE and Oman/, ar: /ليبيا والسعودية والإمارات وسلطنة عُمان/ };
  it("the four SF-15 service titles and the two earlier ones do not say \"in Oman & Libya\"", () => {
    for (const locale of ["en", "ar"] as const) {
      for (const service of getServices(locale).filter((s) => SF15.includes(s.slug))) {
        expect(service.metaTitle, `${locale} ${service.slug}`).not.toMatch(/in Oman (&|and) Libya|في عُمان وليبيا/);
      }
    }
  });
  it("every remote service description names the four markets", () => {
    for (const locale of ["en", "ar"] as const) {
      for (const service of getServices(locale).filter((s) => SF15.includes(s.slug))) {
        expect(service.metaDescription, `${locale} ${service.slug}`).toMatch(FOUR[locale]);
      }
    }
  });
});

// The ERP service is sold as consulting and implementation in general: the
// studio studies the company first, then recommends and implements a system.
// ERPNext is the system it implements, and the page says so plainly.
describe("ERP service positioning", () => {
  const service = (locale: "en" | "ar") => getServices(locale).find((s) => s.slug === "erp-implementation")!;
  it("is named for ERP consulting and implementation, not for one product", () => {
    expect(service("en").title).toBe("ERP Consulting & Implementation");
    expect(service("en").metaTitle).toMatch(/^ERP Consulting & Implementation/);
    expect(service("ar").title).toBe("استشارات وتنفيذ أنظمة ERP");
    expect(service("ar").metaTitle).toMatch(/^استشارات وتنفيذ أنظمة ERP/);
  });
  it("still says which system the studio implements", () => {
    for (const locale of ["en", "ar"] as const) {
      expect(service(locale).summary).toMatch(/ERPNext/);
      expect(service(locale).intro.join(" ")).toMatch(/ERPNext/);
    }
  });
  it("answers whether the studio only works with ERPNext", () => {
    expect(getFaq("en", "erp-implementation").some((f) => /only work with ERPNext/.test(f.q))).toBe(true);
    expect(getFaq("ar", "erp-implementation").some((f) => /ERPNext فقط/.test(f.q))).toBe(true);
  });
  it("does not call the studio independent or vendor-neutral, since it implements what it recommends", () => {
    for (const locale of ["en", "ar"] as const) {
      const text = JSON.stringify([service(locale), getFaq(locale, "erp-implementation"), homeCopy(locale)]);
      expect(text).not.toMatch(/vendor-neutral|vendor neutral|independent|محايد|مستقل/i);
    }
  });
});

describe("insights articles", () => {
  const services = new Set(getServices("en").map((s) => s.slug));
  it("has every article in both languages under the same slug", () => {
    expect(getArticles("ar").map((a) => a.slug)).toEqual(getArticles("en").map((a) => a.slug));
    expect(getArticles("en").length).toBeGreaterThanOrEqual(4);
  });
  for (const locale of ["en", "ar"] as const) {
    for (const article of getArticles(locale)) {
      it(`${locale} ${article.slug}: fits search results and links to a real service`, () => {
        expect(article.description.length).toBeGreaterThanOrEqual(DESC_MIN);
        expect(article.description.length).toBeLessThanOrEqual(DESC_MAX);
        expect(services.has(article.service)).toBe(true);
        expect(article.sections.length).toBeGreaterThanOrEqual(4);
        expect(getArticle(locale, article.slug)).toBe(article);
      });
    }
  }
  // "erpnext arabic" is the site's closest query to page one (Search Console,
  // Nov 2026), so this guide is the long one and the ERPNext page links to it.
  for (const locale of ["en", "ar"] as const) {
    it(`${locale} erpnext-in-arabic: expanded, dated as updated, and listed on the ERPNext page`, () => {
      const article = getArticle(locale, "erpnext-in-arabic")!;
      expect(article.sections.length).toBeGreaterThanOrEqual(9);
      expect(article.updated! > article.date).toBe(true);
      expect(getArticlesForService(locale, "erp-implementation").map((a) => a.slug)).toContain("erpnext-in-arabic");
    });
  }
  it("shows only the store guide on the photography page, which no guide leads to", () => {
    expect(getArticlesForService("en", "visual-content").map((a) => a.slug)).toEqual(["online-store-oman-libya"]);
  });
  // Guides used to link only to one service page, never to each other.
  for (const locale of ["en", "ar"] as const) {
    for (const article of getArticles(locale)) {
      it(`${locale} ${article.slug}: links to other guides on the same subject`, () => {
        const related = getRelatedArticles(locale, article.slug);
        expect(related.length).toBeGreaterThanOrEqual(1);
        expect(related.length).toBeLessThanOrEqual(3);
        expect(related.map((a) => a.slug)).not.toContain(article.slug);
        // The same subject: guides listed on the same service page.
        const sameSubject = getArticlesForService(locale, article.service).map((a) => a.slug);
        for (const other of related) expect(sameSubject).toContain(other.slug);
      });
    }
  }
  // Links inside the guide text, written as [words](/path) in a paragraph.
  describe("links inside guide text", () => {
    const targets = new Set([
      ...getArticles("en").map((a) => `/insights/${a.slug}`),
      ...getServices("en").map((s) => `/services/${s.slug}`),
      "/website-design-libya", // PO-06: market page linked from the web design company guide
    ]);
    for (const locale of ["en", "ar"] as const) {
      for (const article of getArticles(locale)) {
        it(`${locale} ${article.slug}: at least two links, all to real pages, none to itself`, () => {
          const links = articleLinks(article);
          expect(links.length).toBeGreaterThanOrEqual(2);
          // Links inside the site must exist; sources outside it must be https.
          for (const href of links) expect(href.startsWith("https://") || targets.has(href)).toBe(true);
          expect(links).not.toContain(`/insights/${article.slug}`);
        });
      }
    }
    it("links to the same pages in both languages", () => {
      for (const article of getArticles("en")) {
        expect(articleLinks(getArticle("ar", article.slug)!).sort()).toEqual(articleLinks(article).sort());
      }
    });
    it("never links from a listed guide to an unlisted guide or service", () => {
      const unlisted = new Set([
        ...getArticles("en").filter((a) => !isListedArticle(a)).map((a) => `/insights/${a.slug}`),
        ...getServices("en").filter((s) => !isListedService(s.slug)).map((s) => `/services/${s.slug}`),
      ]);
      expect(unlisted.size).toBeGreaterThan(1);
      for (const locale of ["en", "ar"] as const) {
        for (const article of getListedArticles(locale)) {
          for (const href of articleLinks(article)) expect(unlisted.has(href), `${locale} ${article.slug} → ${href}`).toBe(false);
          for (const other of getRelatedArticles(locale, article.slug)) expect(isListedArticle(other)).toBe(true);
        }
      }
    });
    it("leaves no link markup in the plain-text fields", () => {
      for (const locale of ["en", "ar"] as const) {
        for (const a of getArticles(locale)) {
          for (const text of [a.title, a.description, a.intro, a.cta.heading, a.cta.body, ...a.sections.map((x) => x.heading)]) {
            expect(text).not.toMatch(/\]\(/);
          }
        }
      }
    });
  });
  // Market ranges, never the studio's own prices: every table is dated and
  // says where its figures come from.
  describe("price tables", () => {
    const tables = (locale: "en" | "ar", slug: string) =>
      getArticle(locale, slug)!.sections.flatMap((s) => (s.table ? [s.table] : []));
    // Prices only: the first column is the label, which words numbers differently per language.
    const figures = (rows: string[][]) => rows.map((r) => r.slice(1).join("|").match(/\d[\d,]*/g));
    for (const [slug, shape] of [
      ["how-much-does-a-website-cost", [[5, 5], [5, 2]]],
      ["erpnext-cost", [[3, 9]]],
    ] as const) {
      it(`${slug}: the same tables, with the same figures, in both languages`, () => {
        const en = tables("en", slug);
        const ar = tables("ar", slug);
        expect(en.map((t) => [t.head.length, t.rows.length])).toEqual(shape.map((x) => [...x]));
        expect(ar.length).toBe(en.length);
        en.forEach((table, i) => {
          for (const t of [table, ar[i]]) {
            for (const row of t.rows) expect(row.length).toBe(t.head.length);
            expect(t.note!.length).toBeGreaterThan(40);
          }
          expect(figures(ar[i].rows)).toEqual(figures(table.rows));
        });
      });
      it(`${slug}: dated as updated`, () => {
        for (const locale of ["en", "ar"] as const) {
          const article = getArticle(locale, slug)!;
          expect(article.updated! > article.date).toBe(true);
        }
      });
    }
    it("puts Oman first among the markets in the website cost tables", () => {
      for (const table of tables("en", "how-much-does-a-website-cost")) expect(table.head[1]).toMatch(/^Oman/);
      for (const table of tables("ar", "how-much-does-a-website-cost")) expect(table.head[1]).toMatch(/^عُمان/);
    });
    // Oman and Libya studios rarely publish identity or app prices, so these two
    // guides give estimates and must say so on every table, in both languages.
    for (const slug of ["brand-identity-cost-oman-libya", "app-development-cost-oman-libya"]) {
      it(`${slug}: Oman and Libya tables, labelled as estimates, same figures in both languages`, () => {
        const en = tables("en", slug);
        const ar = tables("ar", slug);
        expect(en.length).toBeGreaterThanOrEqual(1);
        expect(ar.length).toBe(en.length);
        en.forEach((table, i) => {
          expect(table.head.slice(1, 3).join(" ")).toMatch(/Oman.*Libya/);
          expect(ar[i].head.slice(1, 3).join(" ")).toMatch(/عُمان.*ليبيا/);
          expect(table.note).toMatch(/estimate/i);
          expect(ar[i].note).toMatch(/تقدير/);
          for (const t of [table, ar[i]]) for (const row of t.rows) expect(row.length).toBe(t.head.length);
          expect(figures(ar[i].rows)).toEqual(figures(table.rows));
        });
      });
    }
    it("says the ERPNext figures are partner estimates and that the work is priced per business", () => {
      expect(tables("en", "erpnext-cost")[0].note).toMatch(/estimates/);
      expect(tables("en", "erpnext-cost")[0].note).toMatch(/priced for each business/);
      expect(tables("ar", "erpnext-cost")[0].note).toMatch(/تقديرات/);
    });
  });
  it("lists the website guides on the store and UX pages too", () => {
    for (const locale of ["en", "ar"] as const) {
      const store = getArticlesForService(locale, "ecommerce").map((a) => a.slug);
      expect(store).toContain("how-much-does-a-website-cost");
      expect(store).toContain("how-to-choose-a-web-design-company");
      expect(getArticlesForService(locale, "user-experience-design").map((a) => a.slug)).toEqual([
        "how-to-choose-a-web-design-company",
      ]);
    }
  });
  it("has the article UI strings in both languages", () => {
    for (const key of ["articlesHeading", "readArticle", "publishedOn", "updatedOn", "relatedGuides", "moreGuides"] as const) {
      expect(String(getUi("en")[key]).length).toBeGreaterThan(0);
      expect(String(getUi("ar")[key])).not.toBe(String(getUi("en")[key]));
    }
  });
});

// AI answers quote self-contained, answer-first passages of roughly 134–167
// words (geo-seo-claude's citability scorer). Each service page leads with one.
describe("service answer passages", () => {
  const words = (s: string) => s.trim().split(/\s+/).length;
  for (const service of getServices("en")) {
    it(`en ${service.slug}: a question heading and a 120–170 word answer`, () => {
      expect(service.summaryHeading.endsWith("?")).toBe(true);
      expect(words(service.summary)).toBeGreaterThanOrEqual(120);
      expect(words(service.summary)).toBeLessThanOrEqual(170);
    });
  }
  for (const service of getServices("ar")) {
    it(`ar ${service.slug}: a question heading and a full answer`, () => {
      expect(service.summaryHeading.endsWith("؟")).toBe(true);
      expect(words(service.summary)).toBeGreaterThanOrEqual(90);
      expect(words(service.summary)).toBeLessThanOrEqual(170);
    });
  }
});

// SF-16: the project pages carry their own search title and description, a
// link sentence and cover alt text that names the project.
describe("project pages", () => {
  for (const locale of ["en", "ar"] as const) {
    const projects = getProjects(locale);
    it(`${locale}: every project has a description of 110 to 160 characters and no retired word`, () => {
      expect(projects.length).toBeGreaterThan(0);
      for (const p of projects) {
        expect(p.metaDescription.length, p.slug).toBeGreaterThanOrEqual(DESC_MIN);
        expect(p.metaDescription.length, p.slug).toBeLessThanOrEqual(DESC_MAX);
        expect(`${p.metaTitle} ${p.metaDescription} ${p.linkSentence} ${p.coverAlt}`, p.slug).not.toMatch(
          /\b(ERP|ERPNext|Odoo|Frappe)\b/i,
        );
        if (p.metaTitle) expect(p.metaTitle.length, p.slug).toBeLessThanOrEqual(TITLE_MAX);
      }
    });
    it(`${locale}: the link sentence points at the brand identity page and only at pages that exist`, () => {
      const live = getLiveMarketPages().map((m) => `/${m.slug}`);
      for (const p of projects) {
        const links = [...p.linkSentence.matchAll(/\]\((\/[^)\s]+)\)/g)].map((m) => m[1].replace(/^\/ar(?=\/)/, ""));
        // PO-02: a Saudi project may point at the Saudi brand identity page instead of the general service page.
        expect(links.some((l) => l === "/services/brand-identity" || l === "/brand-identity-saudi-arabia"), p.slug).toBe(true);
        for (const link of links) {
          expect(link === "/services/brand-identity" || live.includes(link), `${p.slug} ${link}`).toBe(true);
          if (locale === "ar") expect(p.linkSentence).toContain(`](/ar${link})`);
        }
      }
    });
    it(`${locale}: the brand identity page links to ORYX, AMANK and CROWD RACING, not to Art House Kindergarten`, () => {
      const intro = getServices(locale).find((s) => s.slug === "brand-identity")!.intro.join(" ");
      const prefix = locale === "ar" ? "/ar" : "";
      for (const slug of ["oryx", "amank", "crowd-racing"]) expect(intro).toContain(`](${prefix}/portfolio/${slug})`);
      expect(intro).not.toContain("art-house");
    });
  }
  it("names the project in each cover alt text, and the Arabic title is not the English one", () => {
    for (const p of getProjects("en")) expect(p.coverAlt.toLowerCase(), p.slug).toContain(p.title.toLowerCase());
    expect(getProjects("ar").find((p) => p.slug === "oryx")!.metaTitle).not.toBe(
      getProjects("en").find((p) => p.slug === "oryx")!.metaTitle,
    );
  });
});
