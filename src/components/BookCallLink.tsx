import { BOOKING_URL } from "../content/site";
import { getUi } from "../content/ui";
import type { Locale } from "../lib/i18n";
import { secondaryCta } from "./pages/shared";

// "Book a 20-minute call": opens the booking page in a new tab. A click is
// counted as book_call_click (see leadEventFor in lib/analytics.ts).
export function BookCallLink({ locale, className = secondaryCta }: { locale: Locale; className?: string }) {
  const ui = getUi(locale);
  return (
    <a href={BOOKING_URL} target="_blank" rel="noopener noreferrer" className={className}>
      {ui.bookCall}
      <span className="sr-only">{ui.opensInNewTab}</span>
    </a>
  );
}
