// Loaded on demand (see MotionFeatures and lib/lazy-animate), so framer-motion's
// animation engine stays out of the JavaScript every page downloads first.
// The site's `m` components only use animate/variants, hover/focus and exit
// animations, which domAnimation covers; none need layout or drag (domMax).
import { animate, domAnimation } from "framer-motion";

export { animate };
export default domAnimation;
