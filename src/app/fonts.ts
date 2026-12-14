import localFont from "next/font/local";
import { Geist_Mono } from "next/font/google";

// Nebulica (Zarma Type), the Vellox brand typeface, for display and body text.
// One variable file covers every weight from Thin (100) to Black (900).
export const nebulica = localFont({
  src: [{ path: "../../public/fonts/Nebulica-VF.woff2", weight: "100 900", style: "normal" }],
  variable: "--font-display",
  display: "swap",
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

export const geistMono = Geist_Mono({ variable: "--font-mono", display: "swap", subsets: ["latin"] });
// The Arabic set is in ./fonts-arabic.ts, kept apart so each root layout
// preloads only its own fonts.
