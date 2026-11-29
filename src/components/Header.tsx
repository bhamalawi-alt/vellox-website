"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import dynamic from "next/dynamic";
import { getSite } from "../content/site";
import { getUi } from "../content/ui";
import { arrow, localePath, type Locale } from "../lib/i18n";
import { BrandLockup } from "./BrandLogo";
import { LanguageSwitch } from "./LanguageSwitch";
import { SpotlightNav } from "./ui/spotlight-nav";

// Closed on every first paint, so it needs no server HTML; loading it on the
// client keeps the menu and its framer-motion code out of the first bundle.
const MobileMenu = dynamic(() => import("./MobileMenu"), { ssr: false });

const pill =
  "rounded-full border border-white/10 bg-[#0a0a0a]/75 text-white shadow-[0_8px_30px_-12px_rgba(0,0,0,0.6)] backdrop-blur-md focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-white";

const switchPill =
  "pointer-events-auto inline-flex h-11 items-center px-4 text-sm transition-colors hover:border-white/30";

export default function Header({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  const site = getSite(locale);
  const ui = getUi(locale);
  const navItems = site.NAV_ITEMS.map((item) => ({ ...item, href: localePath(locale, item.href) }));
  const ctaHref = localePath(locale, site.CTA_ITEM.href);
  // The menu is open only for the route it was opened on, so it closes on
  // navigation. Link taps and history moves also clear it, so it never
  // reopens when the visitor comes Back to that route.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const setOpen = (next: boolean) => setOpenOn(next ? pathname : null);
  const close = () => setOpenOn(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    // Everything behind the menu is inert, so focus and screen readers stay
    // inside the toggle and the menu.
    const behind = [document.getElementById("main"), document.querySelector("footer")];
    behind.forEach((el) => el?.setAttribute("inert", ""));
    menuRef.current?.querySelector<HTMLElement>("a")?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenOn(null);
        toggleRef.current?.focus();
      }
    };
    const onPop = () => setOpenOn(null);
    window.addEventListener("keydown", onKey);
    window.addEventListener("popstate", onPop);
    return () => {
      document.body.style.overflow = overflow;
      behind.forEach((el) => el?.removeAttribute("inert"));
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("popstate", onPop);
    };
  }, [open]);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-4 md:px-6">
        <Link
          href={localePath(locale, "/")}
          aria-label={ui.homeAria}
          className={`pointer-events-auto relative z-[60] flex h-11 items-center px-4 ${pill}`}
        >
          <BrandLockup height={26} className="h-[26px] w-auto" />
        </Link>

        <SpotlightNav items={navItems} className="pointer-events-auto hidden lg:block" />

        <div className="hidden items-center gap-3 lg:flex">
          <LanguageSwitch locale={locale} className={`${switchPill} ${pill}`} />
          <Link
            href={ctaHref}
            className={`pointer-events-auto inline-flex h-11 items-center px-5 text-sm transition-colors hover:border-brand hover:bg-brand ${pill}`}
          >
            {site.CTA_ITEM.label}{" "}
            <span aria-hidden="true" className="ms-1.5">
              {arrow(locale)}
            </span>
          </Link>
        </div>

        <button
          ref={toggleRef}
          type="button"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen(!open)}
          className={`pointer-events-auto relative z-[60] inline-flex h-11 items-center gap-2 px-5 font-mono text-xs uppercase tracking-[0.2em] lg:hidden ${pill}`}
        >
          {open ? ui.close : ui.menu}
          <span
            aria-hidden="true"
            className={`inline-block transition-transform duration-300 ${open ? "rotate-45" : ""}`}
          >
            +
          </span>
        </button>
      </div>

      <MobileMenu
        locale={locale}
        open={open}
        pathname={pathname}
        navItems={navItems}
        ctaHref={ctaHref}
        close={close}
        menuRef={menuRef}
      />
    </header>
  );
}
