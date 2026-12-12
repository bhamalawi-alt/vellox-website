import type { Metadata } from "next";
import { MarketServicePage, marketServiceMetadata } from "../../../../components/pages/MarketServicePage";
import { WEBSITE_DESIGN_SAUDI_ARABIA } from "../../../../content/market-pages/website-design-saudi-arabia";

export function generateMetadata(): Metadata {
  return marketServiceMetadata("ar", WEBSITE_DESIGN_SAUDI_ARABIA);
}

export default function Page() {
  return <MarketServicePage locale="ar" page={WEBSITE_DESIGN_SAUDI_ARABIA} />;
}
