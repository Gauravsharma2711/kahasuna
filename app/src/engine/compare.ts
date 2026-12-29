// Compares the facts with the rewrite. Code decides about amounts, dates and references. Rules: docs/TECH_SPEC.md, section 5.
import {
  amountSize, findAmounts, findDates, findOpenDays, findPlainNumbers, findReferences, findThisReference, findTimes, hasOpenDate, similarity, unique,
  type Found,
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
    time: { original: findTimes(original), rewrite: unique(sameHalves(findTimes(rewrite), [...findTimes(original).map((f) => f.value), ...facts.filter((f) => f.type === "time").map((f) => f.normalized)])) },
    reference: { original: findReferences(original, today), rewrite: unique(findReferences(rewrite, today)) },
  };
  const group = (fact: Fact) => (fact.type === "promised_date" ? "date" : fact.type) as "amount" | "date" | "time" | "reference" | "request";

  const results = shown.map((fact): FactResult => {
    const type = group(fact);
    if (type === "request") return requestResult(fact, input.request, rewrite);
    if (isOpenDay(fact)) return { factId: fact.id, ...compareOpenDay(fact, rewrite, today) };
    const known = new Set([...from[type].original.map((f) => f.value), ...facts.filter((f) => group(f) === type).map((f) => f.normalized)]);
    const same = shown.filter((f) => group(f) === type && !isOpenDay(f));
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
function compareValue(fact: Fact, same: Fact[], found: Found[], known: Set<string>, noun: "amount" | "date" | "time", rewrite: string, today: Date): Answer {
  const match = found.find((f) => f.value === fact.normalized);
  if (match) return answer("kept", `The same ${noun} is there.`, match.quote);
  if (noun === "amount" && findPlainNumbers(rewrite, today).some((f) => f.value === fact.normalized))
    return answer("not_sure", "The same number is there, but without a currency sign.");
  if (noun === "date" && !found.length && hasOpenDate(rewrite, today)) return answer("not_sure", "There is a time, but no fixed date.");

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
  return answer("not_sure", `The ${noun} is not there, but there ${fresh.length === 1 ? "is a new one" : "are new ones"}: ${fresh.slice(0, 3).map((f) => f.quote).join(", ")}. Please check if it was changed.`);
}

const isOpenDay = (fact: Fact) => /^(?:week|word|day):/.test(fact.normalized);

/** "Friday", "26 tarikh" or "tomorrow". Never guessed: only the same words, or a clearly different day, get an answer. */
function compareOpenDay(fact: Fact, rewrite: string, today: Date): Answer {
  const kind = fact.normalized.split(":")[0];
  const days = unique(findOpenDays(rewrite, today)).filter((d) => d.value.startsWith(`${kind}:`));
  const dates = unique(findDates(rewrite, today));
  if (kind === "word") {
    return days.length || dates.length || hasOpenDate(rewrite, today)
      ? answer("not_sure", "Words like this depend on the day they were written. Please check the day yourself.")
      : answer("not_found", "There is no date.");
  }
  const match = days.find((d) => d.value === fact.normalized);
  if (match) return answer("kept", "The same day is there.", match.quote);
  if (days.length === 1 && !dates.length) return answer("changed", "The day is different.", days[0].quote);
  if (days.length || dates.length || hasOpenDate(rewrite, today)) return answer("not_sure", "There is a date, but the original gives only the day.");
  return answer("not_found", "There is no date.");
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

/** "6 baje" and "6 pm" are the same time when one of them does not say morning or evening. */
function sameHalves(found: Found[], known: string[]): Found[] {
  const clock = (value: string) => `${Number(value.slice(0, 2)) % 12}${value.slice(2, 5)}`;
  return found.map((f) => {
    const twin = known.includes(f.value) ? f.value : known.find((k) => clock(k) === clock(f.value) && (k.endsWith("?") || f.value.endsWith("?")));
    return twin ? { ...f, value: twin } : f;
  });
}

/** F24: what the rewrite has and the original does not. A value already shown as changed is left out. */
function findAdded(
  from: Record<"amount" | "date" | "time" | "reference", { original: Found[]; rewrite: Found[] }>,
  facts: Fact[],
  group: (f: Fact) => string,
  results: FactResult[],
): AddedItem[] {
  const changed = new Set(results.filter((r) => r.status === "changed").map((r) => r.rewriteQuote));
  return (["amount", "date", "time", "reference"] as const).flatMap((type) => {
    const known = new Set([...from[type].original.map((f) => f.value), ...facts.filter((f) => group(f) === type).map((f) => f.normalized)]);
    return from[type].rewrite
      .filter((f) => !known.has(f.value) && !changed.has(f.quote))
      .map((f) => ({ type, quote: f.quote, sumOf: type === "amount" ? findSum(f.value, unique(from.amount.original)) : null }));
  });
}

const currency = (value: string) => (value.includes(":") ? value.split(":")[0] : "inr");

/** F15: the fewest amounts from the original that add up to this one. */
export function findSum(value: string, amounts: Found[]): string[] | null {
  if (amounts.length < 2 || amounts.length > 6) return null;
  let best: Found[] | null = null;
  for (let bits = 1; bits < 1 << amounts.length; bits++) {
    const part = amounts.filter((_, i) => bits & (1 << i));
    const sum = part.reduce((total, a) => total + amountSize(a.value), 0);
    if (part.length >= 2 && sum === amountSize(value) && part.every((a) => currency(a.value) === currency(value)) && (!best || part.length < best.length)) best = part;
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
