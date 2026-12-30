// Where did it break? (F17) Each later message is compared with the first one, never with the one before it. Our research used the same rule.
import { compareFacts } from "./compare";
import { compareRequestByRules } from "./request";
import type { Fact, Kind, Status } from "./types";

export interface Trail {
  fact: Fact;
  steps: { status: Status; quote: string | null }[]; // for message 2, 3, and so on
  broke: number | null; // the number of the first message where it was not kept; the original is message 1
  back: number | null; // a later message where it was there again
}

export function trail(kind: Kind, messages: string[], facts: Fact[], today: Date): Trail[] {
  const [original, ...later] = messages;
  const request = facts.find((f) => f.type === "request" && f.included);
  const checks = later.map((rewrite) => compareFacts({ kind, mode: "basic", facts, original, rewrite, request: request ? compareRequestByRules(request.quote, rewrite) : null, today }));
  return facts.filter((f) => f.included).map((fact) => {
    const steps = checks.map((c) => { const r = c.results.find((x) => x.factId === fact.id)!; return { status: r.status, quote: r.rewriteQuote }; });
    const first = steps.findIndex((s) => s.status !== "kept");
    const again = first < 0 ? -1 : steps.findIndex((s, i) => i > first && s.status === "kept");
    return { fact, steps, broke: first < 0 ? null : first + 2, back: again < 0 ? null : again + 2 };
  });
}

export function trailLine({ steps, broke, back }: Trail): string {
  if (!broke) return "Still there in the last message.";
  const { status, quote } = steps[broke - 2];
  const first = { changed: `Changed in message ${broke}${quote ? `: “${quote}”` : ""}.`, not_found: `Not found in message ${broke}.`, not_sure: `Not sure from message ${broke}. Please read it yourself.`, kept: "" }[status];
  return back ? `${first} It is back in message ${back}.` : first;
}
