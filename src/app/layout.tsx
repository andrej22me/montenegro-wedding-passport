import type { Metadata } from "next";
import { Cormorant_Garamond } from "next/font/google";
import localFont from "next/font/local";
import { preload } from "react-dom";
import { COUPLE } from "@/data/weddingData";
import "./globals.css";

const cottage = localFont({
  src: [
    { path: "../fonts/cottage-dreams/cottagedreams-thin-webfont.woff2", weight: "300", style: "normal" },
    { path: "../fonts/cottage-dreams/cottagedreams-thin-italic-webfont.woff2", weight: "300", style: "italic" },
    { path: "../fonts/cottage-dreams/cottagedreams-webfont.woff2", weight: "400", style: "normal" },
    { path: "../fonts/cottage-dreams/cottagedreams-italic-webfont.woff2", weight: "400", style: "italic" },
  ],
  display: "swap",
  variable: "--font-cottage",
  fallback: ["Garamond", "Times New Roman", "serif"],
});

const cottageScript = localFont({
  src: [
    { path: "../fonts/cottage-dreams/cottagedreams-scriptthin-webfont.woff2", weight: "300", style: "normal" },
    { path: "../fonts/cottage-dreams/cottagedreams-script-webfont.woff2", weight: "400", style: "normal" },
  ],
  display: "swap",
  variable: "--font-cottage-script",
  fallback: ["Snell Roundhand", "cursive"],
});

// Passport intro and cover only. Not preloaded, so other pages don't download it.
const cormorant = Cormorant_Garamond({
  subsets: ["latin", "latin-ext"],
  display: "swap",
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  preload: false,
  fallback: ["Cormorant Garamond", "Garamond", "serif"],
});

/** Runs before first paint so a returning visitor (or /?skip) never sees the passport entry flash. */
const INTRO_SCRIPT = `try{if(sessionStorage.getItem('ns-intro')==='seen'||location.search.includes('skip')){document.documentElement.dataset.intro='seen'}}catch(e){}`;

export const metadata: Metadata = {
  title: { default: COUPLE.names, template: `%s · ${COUPLE.names}` },
  description: COUPLE.invite,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  preload("/images/elegant/linen.jpg", { as: "image", fetchPriority: "high" });
  return (
    <html lang="en" className={`${cottage.variable} ${cottageScript.variable} ${cormorant.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }} />
        <noscript>
          <style>{".passport-intro{display:none}"}</style>
        </noscript>
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
