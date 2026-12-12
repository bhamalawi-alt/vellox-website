import type { Metadata } from "next";
import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { PageHero } from "../PageHero";
import { BookCallLink } from "../BookCallLink";
import { CtaArt } from "../CtaArt";
import { loadMarketCopy, plainText, type Block, type Inline } from "../../content/market-copy";
import { MARKET_PAGES } from "../../content/markets";
import { getUi } from "../../content/ui";
import { arrow, localePath, type Locale } from "../../lib/i18n";
import { BASE, pageMeta } from "../../lib/seo";
import { breadcrumbLink, jsonLd, primaryCtaSoft, secondaryCta } from "./shared";

// A market service page ("Website design in <country>"). Its text is the
// approved Markdown (src/content/market-pages/<slug>/<locale>.md), shown as
// written; this file only lays it out and adds the markup.

export type MarketPageContent = {
  slug: string;
  /** English URL path when it is not `/<slug>`. */
  path?: string;
  title: Record<Locale, string>;
  description: Record<Locale, string>;
  /** One country, or several when the page serves more than one. */
  country: string | string[];
  /** Named in the Service markup; defaults to website design. */
  serviceType?: string;
};

type LinkItem = Extract<Inline, { kind: "link" }>;

const linkClass =
  "text-ink underline decoration-line underline-offset-4 hover:decoration-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";
const buttonClass =
  "inline-flex h-12 items-center gap-3 rounded-full bg-ink px-7 text-sm uppercase tracking-[0.12em] text-white transition-colors hover:bg-brand focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink";

export function marketServiceMetadata(locale: Locale, PAGE: MarketPageContent): Metadata {
  return pageMeta({
    title: PAGE.title[locale],
    description: PAGE.description[locale],
    path: PAGE.path ?? `/${PAGE.slug}`,
    locale,
  });
}

function isExternal(href: string) {
  return /^https?:\/\//.test(href);
}

function Inlines({ items, locale, className = linkClass }: { items: Inline[]; locale: Locale; className?: string }): ReactNode {
  return (
    <>
      {items.map((item, i) => {
        if (item.kind === "text") return <Fragment key={i}>{item.text}</Fragment>;
        if (item.kind === "bold")
          return (
            <strong key={i} className="font-semibold">
              <Inlines items={item.children} locale={locale} className={className} />
            </strong>
          );
        return isExternal(item.href) ? (
          <a key={i} href={item.href} target="_blank" rel="noopener noreferrer" className={className}>
            {item.text}
          </a>
        ) : (
          <Link key={i} href={localePath(locale, item.href)} className={className}>
            {item.text}
          </Link>
        );
      })}
    </>
  );
}

/** A paragraph made only of links (bold or plain, joined by "·") is a row of buttons. */
function buttonLinks(block: Block): LinkItem[] | null {
  if (block.kind !== "p") return null;
  const links: LinkItem[] = [];
  for (const item of block.inline) {
    if (item.kind === "link") links.push(item);
    else if (item.kind === "bold") {
      for (const child of item.children) if (child.kind === "link") links.push(child);
    } else if (!/^[\s·]*$/.test(item.text)) return null;
  }
  return links.length ? links : null;
}

export function MarketServicePage({ locale, page: PAGE }: { locale: Locale; page: MarketPageContent }) {
  const copy = loadMarketCopy(PAGE.slug, locale);
  const ui = getUi(locale);
  const href = (path: string) => localePath(locale, path);
  const glyph = arrow(locale);
  const market = MARKET_PAGES.find((m) => m.slug === PAGE.slug);
  const url = BASE + href(PAGE.path ?? `/${PAGE.slug}`);

  const blocks = copy.blocks;
  const h1 = blocks.find((b) => b.kind === "h1");
  if (!h1 || h1.kind !== "h1") throw new Error("market copy has no H1");
  const hrAt = blocks.findIndex((b) => b.kind === "hr");
  const main = blocks.slice(blocks.indexOf(h1) + 1, hrAt === -1 ? undefined : hrAt);
  const closing = hrAt === -1 ? [] : blocks.slice(hrAt + 1);

  // Hero: the intro paragraph, then its button.
  const [introBlock, heroButtonBlock, ...rest] = main;
  if (introBlock?.kind !== "p") throw new Error("market copy: the H1 must be followed by a paragraph");
  const heroButton = heroButtonBlock ? buttonLinks(heroButtonBlock) : null;
  const body = heroButton ? rest : [heroButtonBlock, ...rest].filter((b): b is Block => Boolean(b));

  // Sections: each H2 starts one. The last is the FAQ (H3 question + paragraphs).
  type Section = { heading: string; blocks: Block[] };
  const sections: Section[] = [];
  for (const block of body) {
    if (block.kind === "h2") sections.push({ heading: block.text, blocks: [] });
    else sections.at(-1)?.blocks.push(block);
  }
  const faq: { q: string; a: string }[] = [];
  const answers: string[][] = [];
  for (const block of sections.at(-1)?.blocks ?? []) {
    if (block.kind === "h3") {
      faq.push({ q: block.text, a: "" });
      answers.push([]);
    } else if (block.kind === "p" && faq.length) answers[faq.length - 1].push(plainText(block.inline));
  }
  faq.forEach((item, i) => (item.a = answers[i].join(" ")));

  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        name: h1.text,
        description: PAGE.description[locale],
        url,
        inLanguage: locale,
        serviceType: PAGE.serviceType ?? "Website design and development",
        provider: { "@id": `${BASE}/#organization` },
        areaServed: (Array.isArray(PAGE.country) ? PAGE.country : [PAGE.country]).length === 1
          ? { "@type": "Country", name: [PAGE.country].flat()[0] }
          : [PAGE.country].flat().map((name) => ({ "@type": "Country", name })),
      },
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: PAGE.title[locale],
        inLanguage: locale,
        isPartOf: { "@id": `${BASE}${locale === "ar" ? "/ar" : "/"}#website` },
        ...(market?.updated ? { dateModified: market.updated } : {}),
      },
      {
        "@type": "FAQPage",
        inLanguage: locale,
        mainEntity: faq.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Vellox Studio", item: locale === "ar" ? `${BASE}/ar` : BASE },
          { "@type": "ListItem", position: 2, name: ui.breadcrumbServices, item: BASE + href("/services") },
          { "@type": "ListItem", position: 3, name: h1.text, item: url },
        ],
      },
    ],
  };

  const renderBlock = (block: Block, i: number): ReactNode => {
    if (block.kind === "h3")
      return (
        <h3 key={i} className="display mt-8 text-xl md:text-2xl">
          {block.text}
        </h3>
      );
    if (block.kind === "ul")
      return (
        <ul key={i} className="my-5 space-y-3 border-s-2 border-line ps-5">
          {block.items.map((item, j) => (
            <li key={j} className="text-base leading-relaxed md:text-lg">
              <Inlines items={item} locale={locale} />
            </li>
          ))}
        </ul>
      );
    if (block.kind === "p") {
      const buttons = buttonLinks(block);
      if (buttons)
        return (
          <p key={i} className="flex flex-wrap items-center gap-4 pt-2">
            {buttons.map((b, j) => (
              <a key={j} href={b.href} target="_blank" rel="noopener noreferrer" className={buttonClass}>
                {b.text} <span aria-hidden="true">{glyph}</span>
              </a>
            ))}
          </p>
        );
      return (
        <p key={i} className="text-base leading-relaxed text-muted md:text-lg">
          <Inlines items={block.inline} locale={locale} />
        </p>
      );
    }
    return null;
  };

  // Closing band: the line, the WhatsApp button, Start a project, the booking link.
  const closingText = closing.find((b) => b.kind === "p" && !buttonLinks(b));
  const closingButtons = closing.map(buttonLinks).find(Boolean) ?? [];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(graph) }} />
      <PageHero
        art="web-development"
        before={
          <nav
            aria-label={ui.breadcrumbAria}
            className="mb-10 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.2em] text-white/60"
          >
            <Link href={href("/services")} className={breadcrumbLink}>
              {ui.breadcrumbServices}
            </Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{h1.text}</span>
          </nav>
        }
        title={h1.text}
        lede={<Inlines items={introBlock.inline} locale={locale} className="text-white underline underline-offset-4" />}
        after={
          heroButton ? (
            <p className="mt-8 flex flex-wrap items-center gap-4">
              {heroButton.map((b, j) => (
                <a key={j} href={b.href} target="_blank" rel="noopener noreferrer" className={primaryCtaSoft}>
                  {b.text} <span aria-hidden="true">{glyph}</span>
                </a>
              ))}
            </p>
          ) : null
        }
      />

      <article className="bg-bg py-20 text-ink md:py-28">
        <div className="mx-auto w-full max-w-6xl px-6">
          <div className="max-w-[68ch]">
            {sections.map((section) => (
              <section key={section.heading} className="mb-12 border-t border-line pt-8">
                <h2 className="display mb-5 text-2xl md:text-3xl">{section.heading}</h2>
                <div className="space-y-4">{section.blocks.map(renderBlock)}</div>
              </section>
            ))}
          </div>
        </div>
      </article>

      <section className="relative overflow-hidden bg-panel py-24 text-white md:py-32">
        <CtaArt />
        <div className="relative z-10 mx-auto w-full max-w-4xl px-6 text-center">
          {closingText?.kind === "p" ? (
            <p className="display mx-auto mb-12 max-w-[30ch] text-3xl leading-[1.15] md:text-5xl">
              <Inlines items={closingText.inline} locale={locale} className="underline underline-offset-4" />
            </p>
          ) : null}
          <div className="flex flex-col items-center justify-center gap-6 sm:flex-row sm:flex-wrap">
            {closingButtons.map((b, j) =>
              isExternal(b.href) ? (
                <a key={j} href={b.href} target="_blank" rel="noopener noreferrer" className={primaryCtaSoft}>
                  {b.text} <span aria-hidden="true">{glyph}</span>
                </a>
              ) : (
                <Link key={j} href={href(b.href)} className={secondaryCta}>
                  {b.text} <span aria-hidden="true">{glyph}</span>
                </Link>
              ),
            )}
            <BookCallLink locale={locale} />
          </div>
        </div>
      </section>
    </>
  );
}
