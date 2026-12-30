import type { Metadata, Viewport } from "next";
import { Anek_Devanagari, Newsreader } from "next/font/google";
import "./globals.css";

const newsreader = Newsreader({ subsets: ["latin"], axes: ["opsz"], variable: "--font-newsreader" });
const anek = Anek_Devanagari({ subsets: ["latin", "devanagari"], variable: "--font-anek" }); // English and Hindi in one family

const title = "Kahasuna: you said it. Did they hear it?";
const description = "Paste your message and their reply. See which amounts, dates and order numbers survived, even when AI rewrote it.";
// WhatsApp and LinkedIn show these words with opengraph-image.png, which assets/app/build.py makes.
export const metadata: Metadata = {
  metadataBase: new URL("https://kahasuna.vercel.app"),
  title,
  description,
  openGraph: { title, description, url: "/", siteName: "Kahasuna", type: "website" },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#0b3d2e" };

// Runs before the first paint, so the intro never flashes: it plays once per visit, and never for people who asked for less motion.
const INTRO = `try{if(sessionStorage.getItem("intro")||matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.dataset.intro="skip"}catch{document.documentElement.dataset.intro="skip"}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${newsreader.variable} ${anek.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: INTRO }} />
        <noscript><style>{".intro{display:none}"}</style></noscript>
      </head>
      <body>{children}</body>
    </html>
  );
}
