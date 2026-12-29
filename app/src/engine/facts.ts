// Chooses which facts to show. AI may suggest quotes, but every value here is read by code.
import {
  LONG_NUMBER, amountSize, cleanReference, findAmounts, findDates, findOpenDays, findPlainNumbers, findReferences, findTimes, mainReference, plainDigits, unique, type Found,
} from "./read";
import { findRequest } from "./request";
import type { Fact, FactType, Kind } from "./types";

export const MAX_FACTS = 8;

/** What the AI found, in the user's own words (after unmasking). */
export interface Suggestion {
  type: FactType;
  quote: string;
}

/** A quote counts only if it is an exact part of the text. */
export const realQuotes = <T extends { quote: string }>(found: T[], text: string) =>
  found.filter((f) => f.quote.trim() !== "" && text.includes(f.quote));

export const usesMustKeep = (kind: Kind) => kind === "complaint" || kind === "note";

/**
 * The facts to show. `suggested` is null when the AI was not used or failed; then the basic rules choose.
 * If it is an array, a missing date or request means the AI found none. A missing amount is chosen by the rules.
 */
export function chooseFacts(kind: Kind, original: string, suggested: Suggestion[] | null, today: Date): Fact[] {
  const real = suggested && realQuotes(suggested, original);
  const amounts = unique(findAmounts(original));
  const dates = unique(findDates(original, today));
  const references = unique(findReferences(original, today));
  const request = (real ? real.find((s) => s.type === "request")?.quote : findRequest(original)) ?? null;

  const times = unique(findTimes(original));
  const days = [...dates, ...unique(findOpenDays(original, today))].sort((a, b) => a.start - b.start);
  const all = (used: (Found | undefined)[] = []) => {
    const rest = (found: Found[]) => found.filter((f) => !used.includes(f));
    return [
      ...rest(amounts).map((f) => draft("amount", f.quote, f.value)),
      ...rest(days).map((f) => draft("date", f.quote, f.value)),
      ...rest(times).map((f) => draft("time", f.quote, f.value)),
      ...rest(references).map((f) => draft("reference", f.quote, f.value)),
    ];
  };

  // The AI may see an amount that has no money word beside it. It counts if it is a number in the text.
  for (const said of real?.filter((s) => s.type === "amount") ?? []) {
    const inside = findAmounts(said.quote)[0] ?? findPlainNumbers(said.quote, today)[0];
    const place = original.indexOf(said.quote);
    if (inside && !amounts.some((a) => a.value === inside.value))
      amounts.push({ ...inside, start: place + inside.start, end: place + inside.end });
  }
  // No amount at all in a complaint or note: offer the largest plain number. The user confirms it.
  if (!amounts.length && usesMustKeep(kind)) {
    const long = [...plainDigits(original).matchAll(LONG_NUMBER)].map((m) => [m.index, m.index + m[0].length]);
    const isPhone = (f: Found) => long.some(([start, end]) => f.start < end && start < f.end);
    const numbers = findPlainNumbers(original, today).filter((f) => Number(f.value) >= 10_000 && !isPhone(f) && !/^(?:19|20)\d\d$/.test(f.quote));
    amounts.push(...[mainAmount(numbers)].filter((f) => f !== undefined));
  }
  amounts.sort((a, b) => a.start - b.start);

  let list: Omit<Fact, "id">[];
  let others: Omit<Fact, "id">[] = [];
  if (usesMustKeep(kind)) {
    const pick = (type: FactType, found: Found[], basic: () => Found | undefined) => {
      const said = real?.find((s) => s.type === type);
      if (!said) return real && type !== "amount" ? undefined : basic(); // the AI may rightly say there is no promised date
      const inside = type === "amount" ? [findAmounts(said.quote)[0] ?? findPlainNumbers(said.quote, today)[0]] : [...findDates(said.quote, today), ...findOpenDays(said.quote, today)];
      const values = new Set(inside.filter(Boolean).map((f) => f.value));
      return (values.size === 1 ? found.find((f) => values.has(f.value)) : undefined) ?? basic();
    };
    const amount = pick("amount", amounts, () => mainAmount(amounts));
    const reference = mainReference(original, references);
    const date = pick("promised_date", days, () => promisedDate(original, days));
    list = [
      ...(amount ? [draft("amount", amount.quote, amount.value)] : []),
      ...(date ? [draft("promised_date", withDeadlineWord(original, date), date.value)] : []),
      ...(reference ? [draft("reference", reference.quote, reference.value)] : []),
    ];
    // Everything else we read is shown too. It is not ticked, except the dates and times when nobody promised a date.
    others = all([amount, date, reference]).map((f) => ({ ...f, included: !date && (f.type === "date" || f.type === "time") }));
    list.push(...others.filter((f) => f.included));
    others = others.filter((f) => !f.included);
  } else {
    list = all();
  }
  // With more than 8 facts, the first ones and the request are ticked and the user can change that.
  const room = MAX_FACTS - (request ? 1 : 0);
  list = list.map((fact, i) => ({ ...fact, included: i < room }));
  if (request) list.push(draft("request", request, request));
  return [...list, ...others].map((fact, i) => ({ id: `${fact.type}-${i + 1}`, ...fact }));
}

const draft = (type: FactType, quote: string, normalized: string): Omit<Fact, "id"> => ({
  type, quote, normalized, included: true, editedByUser: false,
});

/** A fact the user typed. Returns null if code cannot read it, so the page can say so. */
export function typedFact(id: string, type: FactType, words: string, today: Date): Fact | null {
  const quote = words.trim();
  let normalized: string | undefined;
  if (type === "amount") normalized = (findAmounts(quote)[0] ?? findPlainNumbers(quote, today)[0])?.value;
  else if (type === "reference") normalized = /\d/.test(quote) && cleanReference(quote).length >= 4 ? cleanReference(quote) : undefined;
  else if (type === "request") normalized = quote || undefined;
  else if (type === "time") normalized = findTimes(quote)[0]?.value;
  else normalized = (findDates(quote, today)[0] ?? findOpenDays(quote, today)[0])?.value;
  return normalized ? { id, type, quote, normalized, included: true, editedByUser: true } : null;
}

const PROMISE = /promis|\bsaid\b|\btold\b|assur|\bwould be\b|\bkaha\b|\bbola\b|bataya|likh(?:a| kar)|vaada|commit/i;

/** Without AI: the largest amount. The user confirms it. See STATUS.md, 29 December, for why not the closest one. */
export const mainAmount = (amounts: Found[]): Found | undefined => [...amounts].sort((a, b) => amountSize(b.value) - amountSize(a.value))[0];

const BEFORE = /\b(?:by|before|till|until|latest|promised(?: for| on)?)\s+(?:the\s+)?$/i;
const AFTER = /^\s+(?:tak|se pehle)\b|^\s+तक/iu;

/** Without AI: a date after "by" or "before", or in front of "tak"; else one that follows a promise in the same sentence. */
export function promisedDate(text: string, dates: Found[]): Found | undefined {
  const deadline = dates.filter((d) => BEFORE.test(text.slice(0, d.start)) || AFTER.test(text.slice(d.end)));
  if (deadline.length) return deadline[0];
  return dates.find((d) => {
    const sentence = text.slice(0, d.start).split(/[.!?।\n]/).pop()!;
    return sentence.search(PROMISE) >= 0;
  });
}

/** "12 December" becomes "by 12 December" when those are the user's words. */
function withDeadlineWord(text: string, date: Found) {
  const before = /\b(?:by|before)\s+$/i.exec(text.slice(0, date.start));
  const after = AFTER.exec(text.slice(date.end));
  return text.slice(before ? before.index : date.start, date.end + (after ? after[0].length : 0));
}
