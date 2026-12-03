import type { Metadata } from "next";
import { MarketServicePage, marketServiceMetadata } from "../../../components/pages/MarketServicePage";
import { WEBSITE_DESIGN_SAUDI_ARABIA } from "../../../content/market-pages/website-design-saudi-arabia";

export function generateMetadata(): Metadata {
  return marketServiceMetadata("en", WEBSITE_DESIGN_SAUDI_ARABIA);
}

export default function Page() {
  return <MarketServicePage locale="en" page={WEBSITE_DESIGN_SAUDI_ARABIA} />;
}
