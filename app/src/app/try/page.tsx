import type { Metadata } from "next";
import { Try } from "./try";

// A plain page for testing the engine in P2. It is not linked, and P4 replaces it.
export const metadata: Metadata = { title: "Kahasuna test page", robots: { index: false } };

export default function Page() {
  return <Try />;
}
