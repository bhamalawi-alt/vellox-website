import type { Metadata } from "next";
import { MarketServicePage, marketServiceMetadata } from "../../../../components/pages/MarketServicePage";
import { BRAND_IDENTITY_OMAN } from "../../../../content/market-pages/brand-identity-oman";

export function generateMetadata(): Metadata {
  return marketServiceMetadata("ar", BRAND_IDENTITY_OMAN);
}

export default function Page() {
  return <MarketServicePage locale="ar" page={BRAND_IDENTITY_OMAN} />;
}
