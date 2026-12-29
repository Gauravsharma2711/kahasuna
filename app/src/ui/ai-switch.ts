"use client";

// The "AI help" switch. The choice is kept in this browser, so AI does not come back on by itself after a refresh.
import { useSyncExternalStore } from "react";

const KEY = "ai-off";
const watchers = new Set<() => void>();
let off: boolean | null = null; // read once, also when the browser blocks storage

export function aiIsOn(): boolean {
  if (off === null) {
    try { off = localStorage.getItem(KEY) === "1"; } catch { off = false; }
  }
  return !off;
}

export function switchAi(on: boolean) {
  off = !on;
  try { if (on) localStorage.removeItem(KEY); else localStorage.setItem(KEY, "1"); } catch { /* it still works until the page is closed */ }
  watchers.forEach((tell) => tell());
}

const watch = (tell: () => void) => {
  watchers.add(tell);
  return () => void watchers.delete(tell);
};
export const useAi = () => useSyncExternalStore(watch, aiIsOn, () => true);
