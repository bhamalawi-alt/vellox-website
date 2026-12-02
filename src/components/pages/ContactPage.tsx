import type { Metadata } from "next";
import { BookCallLink } from "../BookCallLink";
import ContactForm from "../ContactForm";
import { PageHero } from "../PageHero";
import { contactCopy } from "../../content/pages";
import { EMAIL, WHATSAPP, whatsappHref } from "../../content/site";
import { getUi } from "../../content/ui";
import type { Locale } from "../../lib/i18n";
import { pageMeta } from "../../lib/seo";
import { darkFocus } from "./shared";
import { HubSchema } from "./HubSchema";

const detailRow =
  "flex items-baseline justify-between gap-6 border-b border-white/10 py-5 first:border-t first:border-white/10";
const detailTerm = "font-mono text-xs uppercase tracking-[0.2em] text-white/70";
const detailLink = `underline-offset-4 transition-colors hover:text-white hover:underline ${darkFocus}`;

export function contactMetadata(locale: Locale): Metadata {
  const copy = contactCopy(locale);
  return pageMeta({
    title: copy.metaTitle,
    description: copy.metaDescription,
    path: "/contact",
    locale,
  });
}

export function ContactPage({ locale }: { locale: Locale }) {
  const COPY = contactCopy(locale);
  const ui = getUi(locale);
  return (
    <>
      <HubSchema locale={locale} path="/contact" type="ContactPage" />
      <PageHero
        art="contact"
        eyebrow={COPY.eyebrow}
        title={COPY.headline}
        lede={COPY.lede}
        after={
          <div className="mt-10">
            <BookCallLink locale={locale} />
          </div>
        }
      />

      <section className="bg-[#0a0a0a] pb-24 pt-4 text-white md:pb-32">
        <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-12 px-6 md:grid-cols-12 md:gap-16">
          <h2 className="sr-only">{ui.contactDetails}</h2>
          <dl className="h-fit md:col-span-5 md:sticky md:top-28">
            <div className={detailRow}>
              <dt className={detailTerm}>{ui.whatsapp}</dt>
              <dd className="text-end text-sm font-medium">
                <a
                  href={whatsappHref(ui.whatsappMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  dir="ltr"
                  className={detailLink}
                >
                  {WHATSAPP.display}
                  <span className="sr-only">{ui.opensInNewTab}</span>
                </a>
              </dd>
            </div>
            <div className={detailRow}>
              <dt className={detailTerm}>{ui.email}</dt>
              <dd className="text-end text-sm font-medium">
                <a href={`mailto:${EMAIL}`} dir="ltr" className={detailLink}>
                  {EMAIL}
                </a>
              </dd>
            </div>
            {COPY.details.map((detail) => (
              <div key={detail.term} className={detailRow}>
                <dt className={detailTerm}>{detail.term}</dt>
                <dd className="text-end text-sm font-medium">{detail.value}</dd>
              </div>
            ))}
          </dl>
          <div className="md:col-span-7">
            <h2 className="sr-only">{ui.sendMessage}</h2>
            <ContactForm locale={locale} />
          </div>
        </div>
      </section>
    </>
  );
}
