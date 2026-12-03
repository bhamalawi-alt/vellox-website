import type { Metadata } from "next";
import { MarketServicePage, marketServiceMetadata } from "../../../../components/pages/MarketServicePage";

export function generateMetadata(): Metadata {
  return marketServiceMetadata("ar");
}

export default function Page() {
  return <MarketServicePage locale="ar" />;
}
