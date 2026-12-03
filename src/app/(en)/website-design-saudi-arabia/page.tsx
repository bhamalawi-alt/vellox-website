import type { Metadata } from "next";
import { MarketServicePage, marketServiceMetadata } from "../../../components/pages/MarketServicePage";

export function generateMetadata(): Metadata {
  return marketServiceMetadata("en");
}

export default function Page() {
  return <MarketServicePage locale="en" />;
}
