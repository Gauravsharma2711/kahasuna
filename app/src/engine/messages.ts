// The messages people send. Fixed templates with confirmed facts only; no AI writes them. Rules: docs/TECH_SPEC.md, section 9.
import type { CheckResult, Fact, FactType, Kind } from "./types";

const LABEL: Record<FactType, string> = { amount: "Amount", promised_date: "Promised date", date: "Date", time: "Time", reference: "Reference", request: "What I need" };
const ORDER: FactType[] = ["amount", "promised_date", "date", "time", "reference", "request"];

/** Asks the company to confirm the ticked facts, before or without a reply. Null when nothing is ticked. */
export function confirmation(facts: Fact[]): string | null {
  const ticked = ORDER.flatMap((type) => facts.filter((f) => f.included && f.type === type));
  if (!ticked.length) return null;
  return ["Please confirm these points so nothing is missed:", ...ticked.map((f, i) => `${i + 1}. ${LABEL[f.type]}: ${f.quote}`)].join("\n");
}

/** Polite and firm are for a company. "facts" is only the block of missing facts. */
export type Tone = "polite" | "firm" | "facts";

/**
 * The correction for a complaint, or the block of missing facts for every other kind. Null when there is nothing to correct.
 * An unsure fact goes in only when its id is in `marked`, which means the user looked and said it is wrong.
 */
export function correction(kind: Kind, check: Pick<CheckResult, "facts" | "results">, marked: ReadonlySet<string> = new Set(), tone: Tone = kind === "complaint" ? "polite" : "facts"): string | null {
  const { facts } = check;
  const results = check.results.map((r) => (r.status === "not_sure" && marked.has(r.factId) ? { ...r, status: r.rewriteQuote ? "changed" : "not_found" } : r));
  const said = new Map(facts.map((f) => [f.id, f.quote]));
  const missing = results.filter((r) => r.status === "not_found").map((r) => said.get(r.factId)!);
  const changed = results.filter((r) => r.status === "changed").map((r) => ({ said: said.get(r.factId)!, now: r.rewriteQuote! }));
  if (!missing.length && !changed.length) return null;
  if (tone === "facts") return ["Please also include:", ...missing.map((m) => `- ${m}`), ...changed.map((c) => `- ${c.said}, not ${c.now}`)].join("\n");
  return [
    tone === "firm" ? "Your reply does not match what I reported." : "Thank you for your reply. These points need correcting:",
    ...(missing.length ? [`- Not found in your reply: ${missing.join("; ")}`] : []),
    ...changed.map((c) => `- Different in your reply: I said "${c.said}". Your reply says "${c.now}".`),
    tone === "firm" ? "Please send the corrected details in writing and tell me the date by which this will be done." : "Please confirm the corrected details in writing.",
  ].join("\n");
}

/** With no number, WhatsApp asks which chat to use. */
export const whatsAppLink = (text: string, number = "") => `https://wa.me/${number}?text=${encodeURIComponent(text)}`;

/** The digits WhatsApp needs, or null when this is not a phone number. A 10-digit number with no country code is taken as Indian. */
export function phoneDigits(typed: string): string | null {
  const bare = typed.replace(/[\s().-]/g, "");
  const [, code, rest] = /^(\+|00|0)?(\d+)$/.exec(bare) ?? [];
  if (!rest) return null;
  const digits = rest.length === 10 && code !== "+" && code !== "00" ? `91${rest}` : rest;
  return digits.length >= 8 && digits.length <= 15 ? digits : null;
}

/** The ticked facts in one short line (F20). Null when nothing is ticked. */
export const factStrip = (facts: Fact[]): string | null => ORDER.flatMap((type) => facts.filter((f) => f.included && f.type === type)).map((f) => f.quote).join(" | ") || null;
