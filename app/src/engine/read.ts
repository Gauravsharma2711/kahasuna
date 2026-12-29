// Reads amounts, dates and reference numbers. Rules: docs/TECH_SPEC.md, section 5.
// Started as a copy of research/src/scoring.py; a test checks that both agree on our research notes.

export interface Found {
  value: string; // paise, YYYY-MM-DD, or a cleaned reference
  start: number;
  end: number;
  quote: string; // exact words from the text
  yearGiven?: boolean; // dates only
}

const W = "[\\p{L}\\p{M}\\p{N}_]"; // a letter or digit in any script
const NUMBER = "\\d[\\d,]*(?:\\.\\d+)?";
const SIZES: Record<string, number> = {
  k: 1e3, thousand: 1e3, hazaar: 1e3, hazar: 1e3, hajar: 1e3, "हज़ार": 1e3, "हजार": 1e3,
  lakh: 1e5, lakhs: 1e5, lac: 1e5, "लाख": 1e5, crore: 1e7, crores: 1e7, cr: 1e7, "करोड़": 1e7,
};
const SIZE = Object.keys(SIZES).sort((a, b) => b.length - a.length).join("|");
const SIGN = "(?:₹|\\brs\\.?|\\binr\\b|\\brupees?\\b|\\brupaye\\b|\\brupaiye\\b|रु\\.|रुपये|रुपए|रुपया)";
const AMOUNT = new RegExp(
  `${SIGN}\\s*(?<a>${NUMBER})(?:\\s?(?<as>${SIZE})(?!${W}))?` +
    `|(?<![\\p{L}\\p{M}\\p{N}_.,-])(?<b>${NUMBER})\\s?(?<bs>${SIZE})(?!${W})` +
    `|(?<![\\p{L}\\p{M}\\p{N}_.,-])(?<c>${NUMBER})\\s?(?:(?:rs|inr|rupees?|rupaye|rupaiye)(?!${W})|रु\\.|रुपये|रुपए|रुपया|/-)`,
  "giu",
);
const PLAIN = new RegExp(`(?<![\\p{L}\\p{M}\\p{N}_.,#/-])${NUMBER}(?![\\p{L}\\p{M}\\p{N}_%/-])`, "gu");

const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
const HINDI_MONTHS: Record<string, number> = {
  "जनवरी": 1, "फरवरी": 2, "मार्च": 3, "अप्रैल": 4, "मई": 5, "जून": 6, "जुलाई": 7, "अगस्त": 8, "सितंबर": 9,
  "अक्टूबर": 10, "नवंबर": 11, "नवम्बर": 11, "दिसंबर": 12, "दिसम्बर": 12,
};
const WORD = "[A-Za-z\\u0900-\\u097f]+";
const year = (name: string) => `(?:,?\\s*(?<${name}>20\\d\\d)(?!\\d))?`;
const DATE = new RegExp(
  `(?<![\\p{L}\\p{M}\\p{N}_/.-])(?<y0>20\\d\\d)-(?<m0>\\d\\d)-(?<d0>\\d\\d)(?![\\p{L}\\p{M}\\p{N}_-])` +
    `|(?<![\\p{L}\\p{M}\\p{N}_/.-])(?<d1>\\d{1,2})/(?<m1>\\d{1,2})(?:/(?<y1>\\d{4}|\\d\\d))?(?![\\p{L}\\p{M}\\p{N}_/])` +
    `|(?<![\\p{L}\\p{M}\\p{N}_/.-])(?<d2>\\d{1,2})[.-](?<m2>\\d{1,2})[.-](?<y2>\\d{4}|\\d\\d)(?![\\p{L}\\p{M}\\p{N}_-])` +
    `|(?<![\\p{L}\\p{M}\\p{N}_/.,-])(?<d3>\\d{1,2})(?:st|nd|rd|th)?[\\s-]*(?:of\\s+)?(?<m3>${WORD})\\.?${year("y3")}` +
    `|(?<!${W})(?<m4>${WORD})\\.?\\s*(?<d4>\\d{1,2})(?:st|nd|rd|th)?(?![\\p{L}\\p{M}\\p{N}_/-]|[.,]\\d)${year("y4")}`,
  "giu",
);

const COUNT = "(?:\\d+(?:\\s?(?:-|–|to|se)\\s?\\d+)?|an?|one|two|three|four|five|six|seven|ten|ek|do|teen|char|chaar|paanch|kuch|(?:a )?few)";
const UNIT = "(?:working |business )?(?:days?|weeks?|months?|hours?|hrs?|din|dino|hafte|hafton|mahine|ghante)";
const RELATIVE = new RegExp(
  "\\b(?:kal|parso|parson|tomorrow|yesterday|today|aaj)\\b" +
    `|\\b(?:in|within|after)\\s+(?:the\\s+next\\s+)?${COUNT}\\s+${UNIT}\\b|\\bby day\\s+\\d+` +
    `|\\b${COUNT}\\s+${UNIT}\\s+(?:later|ago|before|earlier|pehle|baad|mein|me|andar|tak)\\b` +
    "|\\b\\d+\\s+(?:working|business)\\s+days?\\b" +
    "|\\b(?:next|this|last|agle|pichhle|is)\\s+(?:week|month|hafte|mahine)\\b" +
    `|(?<!${W})(?:कल|परसों|आज)(?!${W})|\\d+\\s*(?:दिन|दिनों|हफ्ते|घंटे|महीने)\\s*(?:में|बाद|पहले|के)`,
  "iu",
);
const DAY_ONLY = /\b(?:by|on|before|till|until)\s+(?:the\s+)?\d{1,2}(?:st|nd|rd|th)\b|\b\d{1,2}(?:st|nd|rd|th)?\s+(?:tak|tarikh|tareekh)\b/i;

const MIXED = new RegExp(
  `(?<![\\p{L}\\p{M}\\p{N}_-])(?=[A-Za-z0-9_-]*[A-Za-z])(?=[A-Za-z0-9_-]*\\d{3})[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*(?![\\p{L}\\p{M}\\p{N}_-])`,
  "gu",
);
const MEASURE = /^\d+(?:ml|l|ltr|gb|mb|tb|km|kms|kg|kgs|gm|gms|g|mg|w|kw|v|mah|hz|mhz|cm|mm|ft|sqft|inch|px|hrs?|mins?|days?|am|pm)$/i;
const AFTER_WORD = new RegExp(
  "(?:\\b(?:(?:order|ticket|complaint|booking|pnr|policy|ref|reference|tracking|agreement|application|registration|service request|sr|docket|awb)\\b" +
    "(?:\\s+(?:id|no|number|num))?|(?:bill|receipt|case|claim|request|invoice|form|job|consumer|membership|roll)\\s+(?:id|no|number|num))\\b" +
    "|(?:ऑर्डर|बुकिंग|टिकट|शिकायत|पॉलिसी|पीएनआर)(?:\\s+(?:नंबर|नम्बर|संख्या|आईडी))?)" +
    "(?:\\s+(?:is|was|hai|tha))?[\\s.:#*]*" +
    `(?<ref>(?:[A-Za-z]{1,5}[\\s-])?\\d{5,}|(?=[A-Za-z]*\\d)(?=\\d*[A-Za-z])[A-Za-z0-9]{5,}|(?=[A-Za-z0-9/-]*\\d)[A-Za-z0-9]+(?:[/-][A-Za-z0-9]+)+)(?!${W}|,\\d)`,
  "giu",
);

/** Hindi digits become 0 to 9. The length stays the same, so places in the text still match. */
export const plainDigits = (text: string) => text.replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 0x966));

export function blank(text: string, spans: { start: number; end: number }[]) {
  for (const { start, end } of spans) text = text.slice(0, start) + " ".repeat(end - start) + text.slice(end);
  return text;
}

export function editDistance(a: string, b: string) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}

export const similarity = (a: string, b: string) => 1 - editDistance(a, b) / Math.max(a.length, b.length);

function monthNumber(word: string) {
  if (HINDI_MONTHS[word]) return HINDI_MONTHS[word];
  const low = word.toLowerCase();
  if ((low === "may" || low === "mar") && word[0] === low[0]) return null; // "may 5 people come"
  for (const [index, name] of MONTHS.entries()) {
    if (low === name || low === name.slice(0, 3) || (index === 8 && low === "sept")) return index + 1;
    if (low.length >= 7 && name.length >= 7 && low[0] === name[0] && editDistance(low, name) <= 2) return index + 1; // "Decmeber"
  }
  return null;
}

function makeDate(day: number, month: number, yearText: string | undefined, today: Date) {
  const build = (y: number) => {
    const time = Date.UTC(y, month - 1, day);
    const made = new Date(time);
    return made.getUTCMonth() === month - 1 && made.getUTCDate() === day ? time : null;
  };
  const now = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  const y = today.getFullYear();
  const times = yearText ? [build(Number(yearText) + (yearText.length === 2 ? 2000 : 0))] : [y - 1, y, y + 1].map(build);
  const [best] = times.filter((t) => t !== null).sort((a, b) => Math.abs(a - now) - Math.abs(b - now));
  return best === undefined ? null : new Date(best).toISOString().slice(0, 10);
}

/** Every fixed date. A date without a year gets the year that puts it closest to today. */
export function findDates(text: string, today: Date): Found[] {
  const plain = plainDigits(text);
  const found: Found[] = [];
  const isLetter = (i: number) => i >= 0 && i < plain.length && /\p{L}/u.test(plain[i]);
  let at = 0;
  for (;;) {
    DATE.lastIndex = at;
    const match = DATE.exec(plain);
    if (!match) return found;
    const g = match.groups!;
    const kind = ["0", "1", "2", "3", "4"].find((k) => g[`d${k}`])!;
    const monthText = g[`m${kind}`];
    const month = /^\d+$/.test(monthText) ? Number(monthText) : monthNumber(monthText);
    const value = month && month <= 12 ? makeDate(Number(g[`d${kind}`]), month, g[`y${kind}`], today) : null;
    const start = match.index;
    const end = start + withoutStop(match[0]).length;
    if (value && match[0] !== "24/7") {
      found.push({ value, start, end, quote: text.slice(start, end), yearGiven: Boolean(g[`y${kind}`]) });
      at = end;
    } else {
      at = start + 1;
      while (isLetter(at) && isLetter(at - 1)) at++; // move past this word, not into the middle of it
    }
  }
}

/** Every amount with a currency word, sign or size word, in paise. */
export function findAmounts(text: string): Found[] {
  return [...plainDigits(text).matchAll(AMOUNT)].map((match) => {
    const g = match.groups!;
    const size = SIZES[(g.as ?? g.bs ?? "").toLowerCase()] ?? 1;
    const start = match.index;
    const end = start + withoutStop(match[0]).length;
    return { value: paise(g.a ?? g.b ?? g.c, size), start, end, quote: text.slice(start, end) };
  });
}

const withoutStop = (words: string) => words.replace(/[.,]+$/, ""); // the full stop belongs to the sentence

const paise = (number: string, size = 1) => String(Math.round(Number(number.replace(/,/g, "")) * size * 100));

export const cleanReference = (reference: string) => plainDigits(reference).replace(/[\s/-]/g, "").toUpperCase();

/** Every reference number, in capitals without spaces or hyphens. Pass a date so that dates are not read as references. */
export function findReferences(text: string, today: Date): Found[] {
  let rest = blank(plainDigits(text), [...findAmounts(text), ...findDates(text, today)]);
  const make = (start: number, words: string): Found => {
    const end = start + words.length;
    return { value: cleanReference(words), start, end, quote: text.slice(start, end) };
  };
  const after = (from: string) =>
    [...from.matchAll(AFTER_WORD)]
      .map((m) => make(m.index + m[0].length - m.groups!.ref.length, m.groups!.ref))
      .filter((f) => f.value.length >= 5);
  const slashed = after(rest).filter((f) => f.quote.includes("/"));
  rest = blank(rest, slashed);
  const mixed = [...rest.matchAll(MIXED)].filter((m) => !MEASURE.test(m[0])).map((m) => make(m.index, m[0])).filter((f) => f.value.length >= 5);
  return [...slashed, ...mixed, ...after(blank(rest, mixed))].sort((a, b) => a.start - b.start);
}

/** The reference that follows a word such as "order" or "PNR", or else the first one. */
export function mainReference(text: string, references: Found[]): Found | undefined {
  const named = /\b(?:order|ticket|complaint|booking|pnr|policy|ref|reference|number|no|id)\b(?:\s+(?:id|no|number|is|hai))*[\s.:#*]*$/i;
  return references.find((r) => named.test(text.slice(0, r.start))) ?? references[0];
}

/** Numbers with no currency word or sign, as paise. Only used to say "not sure". */
export function findPlainNumbers(text: string, today: Date): Found[] {
  const spans = [...findAmounts(text), ...findDates(text, today), ...findReferences(text, today)];
  return [...blank(plainDigits(text), spans).matchAll(PLAIN)].map((m) => ({
    value: paise(m[0]),
    start: m.index,
    end: m.index + m[0].length,
    quote: text.slice(m.index, m.index + m[0].length),
  }));
}

/** "in 5 days", "kal" or "by the 18th": a time is given, but not a fixed date. */
export const hasOpenDate = (text: string) => RELATIVE.test(plainDigits(text)) || DAY_ONLY.test(plainDigits(text));

/** Finds one known reference even when it is written with other spaces or hyphens. */
export function findThisReference(text: string, value: string): string | null {
  const spaced = [...value].map((c) => c.replace(/[^\p{L}\p{N}]/gu, "\\$&")).join("[\\s/-]*");
  const match = new RegExp(`(?<![A-Za-z0-9])${spaced}(?![A-Za-z0-9])`, "iu").exec(plainDigits(text));
  return match ? text.slice(match.index, match.index + match[0].length) : null;
}

export function unique(found: Found[]) {
  return found.filter((f, i) => found.findIndex((g) => g.value === f.value) === i);
}
