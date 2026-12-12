import type { Metadata } from "next";
import { MarketServicePage, marketServiceMetadata } from "../../../../components/pages/MarketServicePage";
import { BRAND_IDENTITY_UAE } from "../../../../content/market-pages/brand-identity-uae";

export function generateMetadata(): Metadata {
  return marketServiceMetadata("ar", BRAND_IDENTITY_UAE);
}

export default function Page() {
  return <MarketServicePage locale="ar" page={BRAND_IDENTITY_UAE} />;
}
