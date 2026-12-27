import type { Metadata } from "next";
import { MarketServicePage, marketServiceMetadata } from "../../../components/pages/MarketServicePage";
import { BRAND_IDENTITY_SAUDI_ARABIA } from "../../../content/market-pages/brand-identity-saudi-arabia";

export function generateMetadata(): Metadata {
  return marketServiceMetadata("en", BRAND_IDENTITY_SAUDI_ARABIA);
}

export default function Page() {
  return <MarketServicePage locale="en" page={BRAND_IDENTITY_SAUDI_ARABIA} />;
}
