// Hides private numbers before any text goes to the AI (F9). Runs in the browser.
import { LONG_NUMBER, blank, findAmounts, findDates, findReferences, findTimes, plainDigits } from "./read";

/** Token to original words. Kept in memory only, never sent or saved. */
export type Tokens = Map<string, string>;

const EMAIL = /[\p{L}\p{M}\p{N}_.+%-]+@[\p{L}\p{M}\p{N}_-]+(?:\.[\p{L}\p{M}\p{N}_-]+)*/gu; // also UPI IDs, such as name@bank
const ACCOUNT = /(?:\ba\/c|\bacct?|\baccount|\bcard|\bkhata|खाता)(?![\p{L}\p{M}])[^\d\n]{0,25}(?<n>\d{4,})/giu;
const REST = /\d{5,}/g;
const PHONE = /^(?:(?:0|91|0091)?[6-9]\d{9}|0\d{9,10}|1[89]\d{6,10})$/;

export function mask(text: string, tokens: Tokens = new Map()): string {
  const today = new Date();
  const spans: { start: number; end: number; name: string }[] = [];
  let rest = plainDigits(text);
  const hide = (start: number, end: number, name: string) => {
    spans.push({ start, end, name });
    rest = blank(rest, [{ start, end }]);
  };

  for (const m of rest.matchAll(EMAIL)) hide(m.index, m.index + m[0].length, "EMAIL");
  const references = findReferences(rest, today);
  // Amounts and dates stay, because the AI has to choose between them.
  rest = blank(rest, [...findAmounts(rest), ...findDates(rest, today), ...findTimes(rest)]);
  for (const m of rest.matchAll(LONG_NUMBER)) {
    if (references.some((r) => r.start < m.index + m[0].length && m.index < r.end)) continue;
    hide(m.index, m.index + m[0].length, m[0].startsWith("+") || PHONE.test(m[0].replace(/\D/g, "")) ? "PHONE" : "ACCOUNT");
  }
  for (const r of references) hide(r.start, r.end, "REF");
  for (const m of rest.matchAll(ACCOUNT)) hide(m.index + m[0].length - m.groups!.n.length, m.index + m[0].length, "ACCOUNT");
  for (const m of rest.matchAll(REST)) hide(m.index, m.index + m[0].length, "REF"); // any long number we could not name

  let masked = "";
  let at = 0;
  for (const { start, end, name } of spans.sort((a, b) => a.start - b.start)) {
    masked += text.slice(at, start) + tokenFor(text.slice(start, end), name, text, tokens);
    at = end;
  }
  return masked + text.slice(at);
}

function tokenFor(words: string, name: string, text: string, tokens: Tokens) {
  for (const [token, known] of tokens) if (known === words) return token;
  let n = 1;
  while (tokens.has(`[${name}_${n}]`) || text.includes(`[${name}_${n}]`)) n++; // the user may have typed "[REF_1]"
  tokens.set(`[${name}_${n}]`, words);
  return `[${name}_${n}]`;
}

export const unmask = (text: string, tokens: Tokens) => text.replace(/\[[A-Z]+_\d+\]/g, (token) => tokens.get(token) ?? token);
