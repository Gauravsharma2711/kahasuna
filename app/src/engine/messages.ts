// The messages people send. Fixed templates with confirmed facts only; no AI writes them. Rules: docs/TECH_SPEC.md, section 9.
import type { CheckResult, Kind } from "./types";

/** The correction for a complaint, or the block of missing facts for every other kind. Null when there is nothing to correct. */
export function correction(kind: Kind, { facts, results }: Pick<CheckResult, "facts" | "results">): string | null {
  const said = new Map(facts.map((f) => [f.id, f.quote]));
  const missing = results.filter((r) => r.status === "not_found").map((r) => said.get(r.factId)!);
  const changed = results.filter((r) => r.status === "changed").map((r) => ({ said: said.get(r.factId)!, now: r.rewriteQuote! }));
  if (!missing.length && !changed.length) return null;
  if (kind !== "complaint") return ["Please also include:", ...missing.map((m) => `- ${m}`), ...changed.map((c) => `- ${c.said}, not ${c.now}`)].join("\n");
  return [
    "Thank you for your reply. These points need correcting:",
    ...(missing.length ? [`- Not found in your reply: ${missing.join("; ")}`] : []),
    ...changed.map((c) => `- Different in your reply: I said "${c.said}". Your reply says "${c.now}".`),
    "Please confirm the corrected details in writing.",
  ].join("\n");
}

export const whatsAppLink = (text: string) => `https://wa.me/?text=${encodeURIComponent(text)}`;
