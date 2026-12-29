// The words that change with the kind of text. The engine is the same for all of them.
import type { FactType, Kind, Status } from "@/engine/types";

export const KIND_WORDS: Record<Kind, { name: string; original: string; rewrite: string; check: string; sample: string }> = {
  complaint: { name: "Complaint and reply", original: "Your message", rewrite: "Their reply", check: "Check their reply", sample: "Sample complaint" },
  note: { name: "Support note", original: "Customer's message", rewrite: "Your note", check: "Check my note", sample: "Sample note" },
  summary: { name: "AI summary", original: "The original", rewrite: "The AI summary", check: "Check the summary", sample: "Sample summary" },
  notice: { name: "Forwarded notice", original: "The official notice", rewrite: "The forwarded message", check: "Check the forward", sample: "Sample notice" },
  other: { name: "Anything else", original: "The original", rewrite: "The rewritten version", check: "Check the new version", sample: "Sample quote" },
};
export const TYPE_WORDS: Record<FactType, string> = { amount: "Amount", promised_date: "Promised date", date: "Date", time: "Time", reference: "Reference number", request: "Request" };
export const STATUS_WORDS: Record<Status, string> = { kept: "Kept", changed: "Changed", not_found: "Not found", not_sure: "Not sure" };

/** The cards further down the page open the checker with another kind. */
export const OPEN_KIND = "kahasuna:open";
export const openKind = (kind: Kind) => window.dispatchEvent(new CustomEvent<Kind>(OPEN_KIND, { detail: kind }));
