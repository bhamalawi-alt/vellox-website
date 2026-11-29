"use client";

import type { RefObject } from "react";
import Link from "next/link";
import { AnimatePresence, m } from "framer-motion";
import { getSite } from "../content/site";
import { getUi } from "../content/ui";
import { arrow, type Locale } from "../lib/i18n";
import { LanguageSwitch } from "./LanguageSwitch";
import { MotionFeatures } from "./MotionFeatures";
import { TextRoll } from "./ui/text-roll";

// The full-screen mobile menu. Header loads it lazily (next/dynamic, no SSR):
// it renders nothing until opened, so it and its animation code stay out of
// the first JavaScript download.
export default function MobileMenu({
  locale,
  open,
  pathname,
  navItems,
  ctaHref,
  close,
  menuRef,
}: {
  locale: Locale;
  open: boolean;
  pathname: string;
  navItems: { label: string; href: string }[];
  ctaHref: string;
  close: () => void;
  menuRef: RefObject<HTMLDivElement | null>;
}) {
  const site = getSite(locale);
  const ui = getUi(locale);
  return (
    <MotionFeatures>
      <AnimatePresence>
        {open ? (
          <m.div
            ref={menuRef}
            id="mobile-menu"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto fixed inset-0 z-[55] flex flex-col overflow-y-auto overscroll-contain bg-[#0a0a0a] px-6 pb-10 pt-28 text-white lg:hidden"
          >
            <LanguageSwitch
              locale={locale}
              className="mb-6 inline-flex min-h-11 w-fit items-center font-mono text-xs uppercase tracking-[0.2em] text-white/70 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            />
            <nav aria-label={ui.mobileNavAria} className="flex-1 pb-8">
              <ul className="flex flex-col gap-2">
                {navItems.map((item, i) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={close}
                      aria-current={pathname.startsWith(item.href) ? "page" : undefined}
                      className="flex min-h-14 items-baseline gap-4 py-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                    >
                      <span className="font-mono text-xs text-white/50">
                        [{i + 1}]
                      </span>
                      {/* TextRoll animates letter by letter, which would break
                          Arabic's connected script, so Arabic gets plain text. */}
                      {locale === "ar" ? (
                        <span className="display whitespace-nowrap text-[clamp(2rem,11vw,3rem)] font-light">
                          {item.label}
                        </span>
                      ) : (
                        <TextRoll className="display whitespace-nowrap text-[clamp(2rem,11vw,3rem)] font-light uppercase tracking-[-0.02em]">
                          {item.label}
                        </TextRoll>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <Link
              href={ctaHref}
              onClick={close}
              className="mb-8 inline-flex h-14 items-center justify-center rounded-full bg-white text-sm uppercase tracking-[0.12em] text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              {site.CTA_ITEM.label}{" "}
              <span aria-hidden="true" className="ms-1.5">
                {arrow(locale)}
              </span>
            </Link>
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              {site.SOCIAL_LINKS.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.href}
                    {...(social.href.startsWith("http")
                      ? { target: "_blank", rel: "noopener noreferrer" }
                      : {})}
                    className="inline-flex min-h-11 items-center font-mono text-xs uppercase tracking-[0.2em] text-white/70 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    {social.label}
                    {social.href.startsWith("http") ? (
                      <span className="sr-only">{ui.opensInNewTab}</span>
                    ) : null}
                  </a>
                </li>
              ))}
            </ul>
          </m.div>
        ) : null}
      </AnimatePresence>
    </MotionFeatures>
  );
}
