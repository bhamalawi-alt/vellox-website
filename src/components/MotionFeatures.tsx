"use client";

import { LazyMotion } from "framer-motion";
import type { ReactNode } from "react";

const loadFeatures = () => import("./motion-features").then((mod) => mod.default);

// Wraps every component that renders `m` elements: `m` only renders static
// markup until LazyMotion hands it the DOM renderer and animation features,
// which load in their own chunk after the page starts. This file is kept apart
// from MotionProvider so pages that never animate don't bundle LazyMotion at
// all. `strict` makes a full `motion` component (which would pull everything
// back into the first download) an error.
export function MotionFeatures({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={loadFeatures} strict>
      {children}
    </LazyMotion>
  );
}
