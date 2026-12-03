import type { Metadata } from "next";
import { MarketServicePage, marketServiceMetadata } from "../../../../components/pages/MarketServicePage";
import { SHOPIFY_STORE_SAUDI_ARABIA } from "../../../../content/market-pages/shopify-store-saudi-arabia";

export function generateMetadata(): Metadata {
  return marketServiceMetadata("ar", SHOPIFY_STORE_SAUDI_ARABIA);
}

export default function Page() {
  return <MarketServicePage locale="ar" page={SHOPIFY_STORE_SAUDI_ARABIA} />;
}
