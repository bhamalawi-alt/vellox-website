"use client";

import dynamic from "next/dynamic";

// The scroll-driven effects sit below the fold. Loading them through
// next/dynamic keeps their server-rendered HTML exactly as before, but moves
// framer-motion's `m` renderer and useScroll into separate, low-priority
// chunks instead of the scripts the page needs to start.
export const StickyStack = dynamic(() => import("./sticky-stack").then((mod) => mod.StickyStack));
export const ScrollRevealText = dynamic(() =>
  import("./scroll-reveal-text").then((mod) => mod.ScrollRevealText),
);
export const ParallaxGallery = dynamic(() =>
  import("./parallax-gallery").then((mod) => mod.ParallaxGallery),
);
