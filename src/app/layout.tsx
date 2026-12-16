import type { Metadata } from "next";
import { Cormorant_Garamond, Pinyon_Script } from "next/font/google";
import { preload } from "react-dom";
import { COUPLE } from "@/data/weddingData";
import "./globals.css";

// The site serif (option 1 of the revision notes: Cormorant, read as Cormorant SC in capitals).
const cormorant = Cormorant_Garamond({
  subsets: ["latin", "latin-ext"],
  display: "swap",
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  fallback: ["Cormorant Garamond", "Garamond", "serif"],
});

// The site script. Stand-in for Anastasica Script (option 1) until its web licence is bought.
const pinyon = Pinyon_Script({
  subsets: ["latin", "latin-ext"],
  display: "swap",
  weight: "400",
  variable: "--font-pinyon",
  fallback: ["Snell Roundhand", "cursive"],
});

/** Runs before first paint so a returning visitor (or /?skip) never sees the passport entry flash. /?passport replays it. */
const INTRO_SCRIPT = `try{var q=location.search;if(q.includes('passport')){localStorage.removeItem('ns-intro')}else if(localStorage.getItem('ns-intro')==='seen'||q.includes('skip')){document.documentElement.dataset.intro='seen'}}catch(e){}`;

export const metadata: Metadata = {
  title: { default: COUPLE.names, template: `%s · ${COUPLE.names}` },
  description: COUPLE.invite,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  preload("/images/elegant/linen.jpg", { as: "image", fetchPriority: "high" });
  return (
    <html lang="en" className={`${cormorant.variable} ${pinyon.variable}`} data-scroll-behavior="smooth" suppressHydrationWarning>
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
