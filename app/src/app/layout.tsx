import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kahasuna",
  description: "AI rewrote it. Did your facts survive?",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
