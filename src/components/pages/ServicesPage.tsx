import type { Metadata } from "next";
import { PageHero } from "../PageHero";
import { MarketLinks } from "../MarketLinks";
import { ImageRevealList } from "../ui/image-reveal-list";
import { getLiveMarketPages } from "../../content/markets";
import { servicesIndexCopy } from "../../content/pages";
import { getListedServices } from "../../content/services";
import { getUi } from "../../content/ui";
import { arrow, localePath, type Locale } from "../../lib/i18n";
import { pageMeta } from "../../lib/seo";
import { HubSchema } from "./HubSchema";

const SUB_SERVICE_PREVIEW = 3;

export function servicesMetadata(locale: Locale): Metadata {
  const copy = servicesIndexCopy(locale);
  return pageMeta({ title: copy.metaTitle, description: copy.metaDescription, path: "/services", locale });
}

export function ServicesPage({ locale }: { locale: Locale }) {
  const COPY = servicesIndexCopy(locale);
  const ui = getUi(locale);
  const rows = getListedServices(locale).map((service) => {
    const preview = service.included
      .slice(0, SUB_SERVICE_PREVIEW)
      .map((item) => item.split(" — ")[0].split(": ")[0])
      .join(locale === "ar" ? "، " : ", ");
    return {
      id: service.slug,
      number: String(service.index).padStart(2, "0"),
      title: service.title,
      description: `${service.tagline}${ui.includes(preview, service.included.length > SUB_SERVICE_PREVIEW)}`,
      meta: service.count,
      href: localePath(locale, `/services/${service.slug}`),
    };
  });
  return (
    <>
      <HubSchema locale={locale} path="/services" type="CollectionPage" />
      <PageHero eyebrow={COPY.eyebrow} title={COPY.headline} lede={COPY.lede} art="services" />
      <section className="bg-bg py-20 text-ink md:py-28" aria-labelledby="services-list">
        <div className="mx-auto w-full max-w-6xl px-6">
          <h2 id="services-list" className="sr-only">
            {ui.allPracticeAreas}
          </h2>
          <ImageRevealList items={rows} arrow={arrow(locale)} />
          <MarketLinks locale={locale} pages={getLiveMarketPages()} className="mt-16 border-t border-line pt-8" />
        </div>
      </section>
    </>
  );
}
