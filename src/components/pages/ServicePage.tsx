import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHero } from "../PageHero";
import { formatDate, RichText } from "./ArticlePage";
import { Accordion } from "../ui/accordion";
import { ArrowLink } from "../ui/arrow-link";
import { getArticlesForService } from "../../content/articles";
import { getFaq } from "../../content/faq";
import { getMarketPagesFor } from "../../content/markets";
import { serviceCopy } from "../../content/pages";
import { getFrappeBadge, getServices, isListedService, SERVICES } from "../../content/services";
import { getSite } from "../../content/site";
import { getUi } from "../../content/ui";
import { arrow, localePath, type Locale } from "../../lib/i18n";
import { BASE, pageMeta } from "../../lib/seo";
import { BookCallLink } from "../BookCallLink";
import { MarketLinks } from "../MarketLinks";
import { CtaArt } from "../CtaArt";
import { breadcrumbLink, jsonLd, primaryCtaSoft, quietLink } from "./shared";

const RELATED_COUNT = 3;

// The four markets, in the order the studio names them. The Organization
// markup lists more places; a service is offered in these.
const AREA_SERVED = ["Libya", "Saudi Arabia", "United Arab Emirates", "Oman"].map((name) => ({
  "@type": "Country",
  name,
}));

export function serviceParams() {
  return SERVICES.map((service) => ({ slug: service.slug }));
}

export function serviceMetadata(locale: Locale, slug: string): Metadata {
  const service = getServices(locale).find((s) => s.slug === slug);
  if (!service) return {};
  return pageMeta({
    title: service.metaTitle,
    description: service.metaDescription,
    path: `/services/${service.slug}`,
    locale,
    noindex: !isListedService(service.slug),
  });
}

export function ServicePage({ locale, slug }: { locale: Locale; slug: string }) {
  const services = getServices(locale);
  const service = services.find((s) => s.slug === slug);
  if (!service) notFound();

  const ui = getUi(locale);
  const site = getSite(locale);
  const href = (path: string) => localePath(locale, path);
  const glyph = arrow(locale);
  const copy = serviceCopy(locale, slug);
  const isErp = slug === "erp-implementation";
  // The next services in order, wrapping round; unlisted ones are skipped.
  const at = services.indexOf(service);
  const others = [...services.slice(at + 1), ...services.slice(0, at)].filter((s) => isListedService(s.slug));
  const related = others.slice(0, RELATED_COUNT);
  const url = BASE + href(`/services/${service.slug}`);
  const faq = getFaq(locale, slug);
  const guides = getArticlesForService(locale, slug);
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        name: service.title,
        description: service.tagline,
        url,
        inLanguage: locale,
        serviceType: service.title,
        provider: { "@id": `${BASE}/#organization` },
        areaServed: AREA_SERVED,
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: service.title,
          itemListElement: service.included.map((name) => ({
            "@type": "Offer",
            itemOffered: { "@type": "Service", name },
          })),
        },
      },
      // The page itself, with the date shown under the intro.
      ...(service.updated
        ? [
            {
              "@type": "WebPage",
              "@id": `${url}#webpage`,
              url,
              name: service.heading,
              inLanguage: locale,
              isPartOf: { "@id": `${BASE}${locale === "ar" ? "/ar" : "/"}#website` },
              dateModified: service.updated,
            },
          ]
        : []),
      ...(faq.length
        ? [
            {
              "@type": "FAQPage",
              inLanguage: locale,
              mainEntity: faq.map((item) => ({
                "@type": "Question",
                name: item.q,
                acceptedAnswer: { "@type": "Answer", text: item.a },
              })),
            },
          ]
        : []),
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Vellox Studio", item: locale === "ar" ? `${BASE}/ar` : BASE },
          { "@type": "ListItem", position: 2, name: ui.breadcrumbServices, item: BASE + href("/services") },
          { "@type": "ListItem", position: 3, name: service.title, item: url },
        ],
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(graph) }} />
      <PageHero
        art={service.slug}
        before={
          <nav
            aria-label={ui.breadcrumbAria}
            className="mb-10 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.2em] text-white/60"
          >
            <Link href={href("/services")} className={breadcrumbLink}>
              {ui.breadcrumbServices}
            </Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{service.title}</span>
          </nav>
        }
        eyebrow={`/ ${String(service.index).padStart(2, "0")} · ${service.count}`}
        title={service.heading}
        lede={service.tagline}
        cta={{ href: href("/contact"), label: site.CTA_ITEM.label, glyph }}
        after={
          isErp ? (
            <span className="mt-8 inline-flex items-center gap-2 rounded-full border border-white/25 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-white/80">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#7c78ff]" />
              {getFrappeBadge(locale)}
            </span>
          ) : null
        }
      />

      <section className="bg-bg py-20 text-ink md:py-28">
        <div className="mx-auto grid w-full max-w-6xl gap-12 px-6 md:grid-cols-12">
          <div className="space-y-6 md:col-span-8">
            {/* Answer-first passage: the question people (and AI assistants)
                ask, answered in one self-contained paragraph. */}
            <h2 className="display text-2xl leading-[1.15] md:text-3xl">{service.summaryHeading}</h2>
            <p className="text-lg leading-relaxed md:text-xl">{service.summary}</p>
            {service.intro.map((paragraph) => (
              <p key={paragraph.slice(0, 48)} className="text-lg leading-relaxed md:text-xl">
                <RichText text={paragraph} locale={locale} />
              </p>
            ))}
            <MarketLinks locale={locale} pages={getMarketPagesFor({ service: slug })} className="border-t border-line pt-6" />
            {/* The same day as dateModified in the structured data above. */}
            {service.updated ? (
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted">
                <time dateTime={service.updated}>{ui.lastUpdated(formatDate(locale, service.updated))}</time>
              </p>
            ) : null}
          </div>
          {service.timeline ? (
            <aside className="md:col-span-4">
              <p className="rounded-2xl border border-line bg-white p-6 text-sm leading-relaxed">
                <span className="mb-2 block font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
                  {ui.timeline}
                </span>
                {service.timeline}
              </p>
            </aside>
          ) : null}
        </div>

        <div className="mx-auto mt-20 w-full max-w-6xl px-6 md:mt-28">
          <div className="mb-8 flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="display text-3xl md:text-5xl">{ui.whatsIncluded}</h2>
          </div>
          {copy ? (
            <Accordion
              items={copy.included.map((item) => ({
                id: item.num,
                label: item.num,
                title: item.title,
                body: item.body,
              }))}
            />
          ) : (
            <ul className="border-t border-line">
              {service.included.map((item, i) => (
                <li key={item} className="flex items-baseline gap-5 border-b border-line py-5 md:gap-8 md:ps-8">
                  <span className="font-mono text-xs tabular-nums text-muted">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="display text-lg md:text-2xl">{item}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {copy?.approach ? (
          <div className="mx-auto mt-20 w-full max-w-6xl px-6 md:mt-28">
            <h2 className="display mb-10 max-w-[24ch] text-3xl leading-[1.1] md:text-5xl">
              {copy.approach.heading}
            </h2>
            <ol className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
              {copy.approach.steps.map((step) => (
                <li key={step.num} className="border-t-2 border-ink pt-6">
                  <span className="mb-4 block font-mono text-xs text-muted">{step.num}</span>
                  <h3 className="display mb-3 text-xl">{step.title}</h3>
                  <p className="text-sm leading-relaxed text-muted">{step.body}</p>
                </li>
              ))}
            </ol>
          </div>
        ) : null}

        {faq.length ? (
          <div className="mx-auto mt-20 w-full max-w-6xl px-6 md:mt-28">
            <h2 className="display mb-8 text-3xl md:text-5xl">{ui.faqHeading}</h2>
            <Accordion
              defaultOpen={null}
              items={faq.map((item, i) => ({
                id: `faq-${i}`,
                label: String(i + 1).padStart(2, "0"),
                title: item.q,
                body: item.a,
              }))}
            />
          </div>
        ) : null}

        {guides.length ? (
          <div className="mx-auto mt-20 w-full max-w-6xl px-6 md:mt-28">
            <h2 className="display mb-8 text-3xl md:text-5xl">{ui.relatedGuides}</h2>
            <ul className="border-t border-line">
              {guides.map((guide) => (
                <li key={guide.slug} className="border-b border-line">
                  <Link
                    href={href(`/insights/${guide.slug}`)}
                    className="group flex flex-col gap-2 py-6 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink md:flex-row md:items-baseline md:justify-between md:gap-8 md:ps-8"
                  >
                    <span className="display text-lg md:text-2xl">{guide.title}</span>
                    <span className="shrink-0 font-mono text-[11px] uppercase tracking-[0.14em] text-muted group-hover:text-ink">
                      {ui.readArticle} <span aria-hidden="true">{glyph}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="mx-auto mt-20 w-full max-w-6xl px-6 md:mt-28">
          <div className="mb-8 flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="display text-3xl md:text-5xl">{copy?.related?.heading}</h2>
            <span className="font-mono text-xs uppercase tracking-[0.14em] text-muted">
              {copy?.related?.sub}
            </span>
          </div>
          <ul className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {related.map((other) => (
              <li key={other.slug}>
                <Link
                  href={href(`/services/${other.slug}`)}
                  className="card-lift group flex h-full flex-col rounded-2xl border border-line bg-white p-6 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
                >
                  <span className="mb-6 font-mono text-xs tabular-nums text-muted">
                    {String(other.index).padStart(2, "0")}
                  </span>
                  <span className="display mb-3 text-xl md:text-2xl">{other.title}</span>
                  <span className="mb-6 text-sm leading-relaxed text-muted">{other.tagline}</span>
                  <span className="mt-auto font-mono text-[11px] uppercase tracking-[0.14em]">
                    {ui.viewService} <span aria-hidden="true">{glyph}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="relative overflow-hidden bg-panel py-24 text-white md:py-32">
        <CtaArt />
        <div className="relative z-10 mx-auto w-full max-w-4xl px-6 text-center">
          <h2 className="display text-4xl leading-[1.05] md:text-6xl">
            {copy?.cta?.heading ?? ui.cta.heading}
          </h2>
          <p className="mx-auto mb-12 mt-6 max-w-[60ch] text-base leading-relaxed text-white/75 md:text-lg">
            {copy?.cta?.body ?? ui.cta.body}
          </p>
          <div className="flex flex-col items-center justify-center gap-6 sm:flex-row">
            <Link href={href("/contact")} className={primaryCtaSoft}>
              {site.CTA_ITEM.label} <span aria-hidden="true">{glyph}</span>
            </Link>
            <BookCallLink locale={locale} />
            <ArrowLink href={href("/services")} className={quietLink}>
              {ui.allServices}
            </ArrowLink>
          </div>
        </div>
      </section>
    </>
  );
}
