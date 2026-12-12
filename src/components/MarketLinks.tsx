import { marketPath, type MarketPage } from "../content/markets";
import { getUi } from "../content/ui";
import { localePath, type Locale } from "../lib/i18n";
import { ArrowLink } from "./ui/arrow-link";

// The links to the market pages, in the page's language. Renders nothing
// when there is no live page to link to.
export function MarketLinks({
  locale,
  pages,
  dark = false,
  className = "",
}: {
  locale: Locale;
  pages: MarketPage[];
  /** On the dark footer; otherwise on a light section. */
  dark?: boolean;
  className?: string;
}) {
  if (pages.length === 0) return null;
  const ui = getUi(locale);
  return (
    <nav aria-label={ui.markets} className={`flex flex-wrap items-baseline gap-x-8 gap-y-1 ${className}`}>
      <p className={`font-mono text-xs uppercase tracking-[0.2em] ${dark ? "text-white/60" : "text-muted"}`}>
        {ui.markets}
      </p>
      <ul className="flex flex-wrap gap-x-8">
        {pages.map((page) => (
          <li key={page.slug}>
            <ArrowLink
              href={localePath(locale, marketPath(page))}
              className={dark ? "text-sm text-white/85 hover:text-white" : "text-sm text-ink"}
            >
              {page.anchor[locale]}
            </ArrowLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
