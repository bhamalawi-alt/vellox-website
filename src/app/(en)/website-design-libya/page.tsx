import type { Metadata } from "next";
import { MarketServicePage, marketServiceMetadata } from "../../../components/pages/MarketServicePage";
import { WEBSITE_DESIGN_LIBYA } from "../../../content/market-pages/website-design-libya";

export function generateMetadata(): Metadata {
  return marketServiceMetadata("en", WEBSITE_DESIGN_LIBYA);
}

export default function Page() {
  return <MarketServicePage locale="en" page={WEBSITE_DESIGN_LIBYA} />;
}
