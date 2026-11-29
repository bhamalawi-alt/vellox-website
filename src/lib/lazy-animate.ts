// framer-motion's animate() is large; it lives in the same on-demand chunk as
// the LazyMotion features, so components fetch it only when they first animate.
type Animate = typeof import("framer-motion").animate;

let pending: Promise<Animate> | undefined;

export function loadAnimate(): Promise<Animate> {
  pending ??= import("../components/motion-features").then((mod) => mod.animate);
  return pending;
}
