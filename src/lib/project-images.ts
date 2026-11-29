import sizes from "../content/project-image-sizes.json";

// Written by scripts/project-images.mjs: each project image's width, height
// and the smaller copies made of it.
const SIZES: Record<string, { width: number; height: number; variants: number[] }> = sizes;

/**
 * The src and srcset for a project image, so a phone downloads a small copy
 * and a large screen the original. An image added since the script last ran
 * has no entry and is served as it is.
 */
export function imageSources(src: string): { src: string; srcSet?: string } {
  const entry = SIZES[src];
  if (!entry || entry.variants.length === 0) return { src };
  const copies = entry.variants.map((w) => `${src.replace(/\.webp$/, `-${w}.webp`)} ${w}w`);
  return { src, srcSet: [...copies, `${src} ${entry.width}w`].join(", ") };
}

/**
 * The image's own width and height, so the browser reserves the right space
 * before it loads. Falls back to the given size for an image without an entry.
 */
export function imageSize(src: string, fallback: { width: number; height: number }): { width: number; height: number } {
  const entry = SIZES[src];
  return entry ? { width: entry.width, height: entry.height } : fallback;
}
