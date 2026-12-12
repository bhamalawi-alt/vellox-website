import type { Metadata } from "next";
import { MarketServicePage, marketServiceMetadata } from "../../../../components/pages/MarketServicePage";
import { WEBSITE_DESIGN_UAE } from "../../../../content/market-pages/website-design-uae";

export function generateMetadata(): Metadata {
  return marketServiceMetadata("ar", WEBSITE_DESIGN_UAE);
}

export default function Page() {
  return <MarketServicePage locale="ar" page={WEBSITE_DESIGN_UAE} />;
}
