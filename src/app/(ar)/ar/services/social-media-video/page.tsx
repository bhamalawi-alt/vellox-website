import type { Metadata } from "next";
import { MarketServicePage, marketServiceMetadata } from "../../../../../components/pages/MarketServicePage";
import { SOCIAL_MEDIA_VIDEO } from "../../../../../content/market-pages/social-media-video";

export function generateMetadata(): Metadata {
  return marketServiceMetadata("ar", SOCIAL_MEDIA_VIDEO);
}

export default function Page() {
  return <MarketServicePage locale="ar" page={SOCIAL_MEDIA_VIDEO} />;
}
