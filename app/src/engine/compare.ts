// Compares the facts with the rewrite. Code decides about amounts, dates and references. Rules: docs/TECH_SPEC.md, section 5.
import {
  findAmounts, findDates, findPlainNumbers, findReferences, findThisReference, hasOpenDate, similarity, unique, type Found,
} from "./read";
import type { AddedItem, CheckResult, Fact, FactResult, Kind, Mode, RequestAnswer, Status } from "./types";

const SIMILAR = 0.7;

export function compareFacts(input: {
  kind: Kind;
  mode: Mode;
  facts: Fact[];
  original: string;
  rewrite: string;
  request: RequestAnswer | null; // from the AI or from compareRequestByRules
  today: Date;
}): CheckResult {
  const { facts, original, rewrite, today } = input;
  const shown = facts.filter((f) => f.included);
  const dates = findDates(original, today);
  const from = {
    amount: { original: findAmounts(original), rewrite: unique(findAmounts(rewrite)) },
    date: { original: dates, rewrite: unique(sameYears(findDates(rewrite, today), dates, facts)) },
    reference: { original: findReferences(original, today), rewrite: unique(findReferences(rewrite, today)) },
  };
  const group = (fact: Fact) => (fact.type === "promised_date" ? "date" : fact.type) as "amount" | "date" | "reference" | "request";

  const results = shown.map((fact): FactResult => {
    const type = group(fact);
    if (type === "request") return requestResult(fact, input.request, rewrite);
    const known = new Set([...from[type].original.map((f) => f.value), ...facts.filter((f) => group(f) === type).map((f) => f.normalized)]);
    const same = shown.filter((f) => group(f) === type);
    const answer =
      type === "reference"
        ? compareReference(fact, same, from.reference.rewrite, known, rewrite)
        : compareValue(fact, same, from[type].rewrite, known, type, rewrite, today);
    return { factId: fact.id, ...answer };
  });

  const count = results.filter((r) => r.status === "kept").length;
  return {
    kind: input.kind, mode: input.mode, facts, results,
    added: findAdded(from, facts, group, results),
    keptCount: count, totalCount: shown.length,
  };
}

type Answer = Omit<FactResult, "factId">;
const answer = (status: Status, reason: string, rewriteQuote: string | null = null): Answer => ({ status, rewriteQuote, reason });

/** Amounts and dates. */
function compareValue(fact: Fact, same: Fact[], found: Found[], known: Set<string>, noun: "amount" | "date", rewrite: string, today: Date): Answer {
  const match = found.find((f) => f.value === fact.normalized);
  if (match) return answer("kept", `The same ${noun} is there.`, match.quote);
  if (noun === "amount" && findPlainNumbers(rewrite, today).some((f) => f.value === fact.normalized))
    return answer("not_sure", "The same number is there, but without a currency sign.");
  if (noun === "date" && !found.length && hasOpenDate(rewrite)) return answer("not_sure", "There is a time, but no fixed date.");

  const fresh = found.filter((f) => !known.has(f.value));
  if (same.length === 1) {
    if (found.length > 1) return answer("not_sure", `There are ${found.length} ${noun}s and none is the same.`);
    if (fresh.length === 1) return answer("changed", `The ${noun} is different.`, fresh[0].quote);
    return answer("not_found", found.length ? `Only another ${noun} from the original is there.` : `There is no ${noun}.`);
  }
  // Several facts of one type: exact matches first, then what is left on each side.
  const missing = same.filter((f) => !found.some((r) => r.value === f.normalized));
  if (!fresh.length) return answer("not_found", `This ${noun} is not there.`);
  if (missing.length === 1 && fresh.length === 1) return answer("changed", `The ${noun} is different.`, fresh[0].quote);
  return answer("not_sure", `More than one ${noun} could belong to this fact.`);
}

function compareReference(fact: Fact, same: Fact[], found: Found[], known: Set<string>, rewrite: string): Answer {
  const exact = found.find((f) => f.value === fact.normalized)?.quote ?? findThisReference(rewrite, fact.normalized);
  if (exact) return answer("kept", "The same number is there.", exact);
  const close = found.filter((f) => !known.has(f.value) && similarity(f.value, fact.normalized) >= SIMILAR);
  const missing = same.filter(
    (f) => !found.some((r) => r.value === f.normalized) && close.some((c) => similarity(c.value, f.normalized) >= SIMILAR),
  );
  if (close.length === 1 && missing.length === 1) return answer("changed", "The number is similar, but not the same.", close[0].quote);
  if (close.length) return answer("not_sure", "More than one number could belong to this fact.");
  return answer("not_found", found.length ? "Only a very different number is there." : "There is no reference number.");
}

/** The AI's answer counts only with an exact quote from the rewrite. */
function requestResult(fact: Fact, said: RequestAnswer | null, rewrite: string): FactResult {
  const real = said?.quote && rewrite.includes(said.quote) ? said.quote : null;
  const needsQuote = said?.status === "kept" || said?.status === "changed";
  if (!said || said.status === "not_sure" || (needsQuote && !real))
    return { factId: fact.id, ...answer("not_sure", "The app cannot tell. Please read this one yourself.") };
  if (said.status === "kept") return { factId: fact.id, ...answer("kept", "The request is there.", real) };
  if (said.status === "changed") return { factId: fact.id, ...answer("changed", "The request is different.", real) };
  return { factId: fact.id, ...answer("not_found", "The request is not there.") };
}

/** "15 January" and "15 January 2025" are the same day when one of them has no year. */
function sameYears(found: Found[], original: Found[], facts: Fact[]): Found[] {
  return found.map((f) => {
    const twin = original.find((o) => o.value.slice(5) === f.value.slice(5) && !(o.yearGiven && f.yearGiven));
    if (twin) return { ...f, value: twin.value };
    const typed = facts.find((o) => o.editedByUser && /date/.test(o.type) && !f.yearGiven && o.normalized.slice(5) === f.value.slice(5));
    return typed ? { ...f, value: typed.normalized } : f;
  });
}

/** F24: what the rewrite has and the original does not. A value already shown as changed is left out. */
function findAdded(
  from: Record<"amount" | "date" | "reference", { original: Found[]; rewrite: Found[] }>,
  facts: Fact[],
  group: (f: Fact) => string,
  results: FactResult[],
): AddedItem[] {
  const changed = new Set(results.filter((r) => r.status === "changed").map((r) => r.rewriteQuote));
  return (["amount", "date", "reference"] as const).flatMap((type) => {
    const known = new Set([...from[type].original.map((f) => f.value), ...facts.filter((f) => group(f) === type).map((f) => f.normalized)]);
    return from[type].rewrite
      .filter((f) => !known.has(f.value) && !changed.has(f.quote))
      .map((f) => ({ type, quote: f.quote, sumOf: type === "amount" ? findSum(f.value, unique(from.amount.original)) : null }));
  });
}

/** F15: the fewest amounts from the original that add up to this one. */
export function findSum(value: string, amounts: Found[]): string[] | null {
  if (amounts.length < 2 || amounts.length > 6) return null;
  let best: Found[] | null = null;
  for (let bits = 1; bits < 1 << amounts.length; bits++) {
    const part = amounts.filter((_, i) => bits & (1 << i));
    const sum = part.reduce((total, a) => total + Number(a.value), 0);
    if (part.length >= 2 && sum === Number(value) && (!best || part.length < best.length)) best = part;
  }
  return best && best.map((a) => a.quote);
}

export function headline(kind: Kind, kept: number, total: number): string {
  const facts = total === 1 ? "1 fact" : `${total} facts`;
  const things = total === 1 ? "1 thing" : `${total} things`;
  return {
    complaint: `You said ${things}. Their reply has ${kept}.`,
    note: `The customer said ${things}. Your note has ${kept}.`,
    summary: `The original has ${facts}. The summary has ${kept}.`,
    notice: `The notice has ${facts}. The forward has ${kept}.`,
    other: `The original has ${facts}. The rewrite has ${kept}.`,
  }[kind];
}
