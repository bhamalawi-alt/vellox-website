import type { Metadata } from "next";
import { MarketServicePage, marketServiceMetadata } from "../../../components/pages/MarketServicePage";
import { WEBSITE_DESIGN_OMAN } from "../../../content/market-pages/website-design-oman";

export function generateMetadata(): Metadata {
  return marketServiceMetadata("en", WEBSITE_DESIGN_OMAN);
}

export default function Page() {
  return <MarketServicePage locale="en" page={WEBSITE_DESIGN_OMAN} />;
}
