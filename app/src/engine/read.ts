// Reads amounts, dates and reference numbers. Rules: docs/TECH_SPEC.md, section 5.
// Started as a copy of research/src/scoring.py; a test checks that both agree on our research notes.
import { NUMBERS, PARTS, findWorded, oneOf, pattern } from "./words";

export interface Found {
  value: string; // paise, YYYY-MM-DD, a time such as 17:30, or a cleaned reference
  start: number;
  end: number;
  quote: string; // exact words from the text
  yearGiven?: boolean; // dates only
}

const W = "[\\p{L}\\p{M}\\p{N}_]"; // a letter or digit in any script
const NUMBER = "\\d[\\d,]*(?:\\.\\d+)?";
const SIZES: Record<string, number> = {
  k: 1e3, thousand: 1e3, hazaar: 1e3, hazar: 1e3, hajar: 1e3, "ह\u095bार": 1e3, "हज\u093cार": 1e3, "हजार": 1e3,
  lakh: 1e5, lakhs: 1e5, lac: 1e5, lacs: 1e5, "लाख": 1e5, crore: 1e7, crores: 1e7, cr: 1e7, "करो\u095c": 1e7, "करोड\u093c": 1e7,
};
const SIGN_SIZES: Record<string, number> = { ...SIZES, l: 1e5, m: 1e6, mn: 1e6, million: 1e6, bn: 1e9, billion: 1e9 }; // "₹1.2L", "$2 million": only beside a currency
const SIZE = oneOf(Object.keys(SIZES));
const SIGN_SIZE = oneOf(Object.keys(SIGN_SIZES));
const NO_LETTER = "(?![\\p{L}\\p{M}])";
const HINDI_RUPEES = "(?:रुपये|रुपए|रुपया|रुपयों|रूपये|रूपए|रु|रू)(?![\\p{L}\\p{M}])\\.?";
const RUPEES = `(?:rs\\.?|inr|rupees?|rupaye|rupaiye|rupay|rupaya|rupya|rupiya)${NO_LETTER}`;
const SIGN = `(?:₹|(?<!${W})${RUPEES}|${HINDI_RUPEES})(?:\\s*[:=-])?`;
const COINS = `us\\$|s\\$|a\\$|c\\$|\\$|€|£`;
const CODES = "usd|eur|gbp|aed|sgd|aud|cad";
const FOREIGN_BEFORE = `(?<!${W})(?:${COINS}|(?:${CODES})${NO_LETTER})`;
const FOREIGN_AFTER = `(?:\\$|€|£|(?:${CODES}|dollars?|euros?|pounds?|dirhams?)(?!${W}))`;
// Words that show a number is not money
const COUNTED =
  "(?:%|(?:percent|days?|weeks?|months?|years?|hours?|hrs?|min(?:ute)?s?|times?|people|persons|members|rooms?|tickets?|items?|orders?|nights?|seats?|copies|calls?|mails?|emails?|messages?|km|kms|kg|kgs|gm|ml|gb|mb|litres?|points?|marks|pages?|steps|run|users|followers|subscribers|views|likes|words|units|sq|din|dino|mahine|saal|baar|log|logo|baje|bje|tarikh|tareekh|tak)(?![\\p{L}\\p{M}]))";
const NOT_MONEY = pattern(`^\\s*${COUNTED}`, "iu");
const MONTH_START = "(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*(?![\\p{L}\\p{M}])";
// "500 rs 2 din pehle": the 2 has its own meaning, so "rs" belongs to the 500. But in "order 4821 Rs 500" it belongs to the 500.
const OWN_NUMBER = `(?!\\s*[.:]?\\s*\\d[\\d,.]*(?![\\d,.])(?!\\s*(?:${COUNTED}|${MONTH_START}|[/:-]\\d|(?:st|nd|rd|th|am|pm)(?!${W}))))`;
const AMOUNT = pattern(
  `${SIGN}\\s*-?(?<a>${NUMBER})(?:\\s?(?<as>${SIGN_SIZE})(?!${W}))?` +
    `|(?<![\\p{L}\\p{M}\\p{N}_.,-])(?<b>${NUMBER})\\s?(?<bs>${SIZE})(?!${W}|\\s*${COUNTED})` +
    `|(?<![\\p{L}\\p{M}\\p{N}_.,-])(?<c>${NUMBER})\\s?(?:(?:₹|${RUPEES}|${HINDI_RUPEES})${OWN_NUMBER}|bucks(?!${W})|/-)`,
  "giu",
);
// "₹500-700", "₹1-2 lakh", "1450 to 1800 rupees"
const RANGE = pattern(
  `(?:(?<sign>${SIGN})\\s*|(?<![\\p{L}\\p{M}\\p{N}_.,/-]))(?<x>${NUMBER})(?:\\s?(?<xs>${SIGN_SIZE})(?!${W}))?\\s?(?:-|–|to|se)\\s?(?<y>${NUMBER})(?:\\s?(?<ys>${SIGN_SIZE})(?!${W}))?(?![\\p{L}\\p{M}\\p{N}_]|[/:-]\\d)(?<after>\\s?(?:₹|${RUPEES}|${HINDI_RUPEES}|/-))?`,
  "giu",
);
const PLAIN = pattern(`(?<![\\p{L}\\p{M}\\p{N}_.,#/-])\\d(?:,?\\d)*(?:\\.\\d+)?(?![\\p{L}\\p{M}\\p{N}_%/-])`, "gu");
const FOREIGN = pattern(
  `(?<s1>${FOREIGN_BEFORE})\\s*(?<n1>${NUMBER})(?:\\s?(?<z1>${SIGN_SIZE})(?!${W}))?|(?<![\\p{L}\\p{M}\\p{N}_.,-])(?<n2>${NUMBER})\\s?(?:(?<z2>${SIGN_SIZE})\\s)?(?<s2>${FOREIGN_AFTER})`,
  "giu",
);
// A currency right beside a number in words: "Rupees five hundred", "five hundred rupees"
const MONEY_SIGN_BEFORE = pattern(`(?:(?<!\\d\\s?)${SIGN}|(?<other>${FOREIGN_BEFORE}))\\s*$`, "iu");
const MONEY_SIGN_AFTER = pattern(`^[\\s-]?(?:₹|${RUPEES}|${HINDI_RUPEES}|bucks(?!${W})|(?<other>${FOREIGN_AFTER}))`, "iu");
const MOBILE = /(?<!\d)(?:\+?91[\s-]?|0)?[6-9]\d{4}[\s-]?\d{5}(?!\d)/g;

// A money word, then at most three small words, then the number: "charged me 3200", "bill of 3,200", "fare: 1450"
const MONEY_BEFORE =
  /\b(?:(?:bought|got|purchased|sold)(?: (?:it|this|that|them|one))? for|billed|mrp|paid|pay|paying|costs?|charged?|charges|fees?|fare|price|priced|bill|amount|total|refund(?:ed)?|worth|deducted|debited|credited|spent|advance|deposit|balance|emi|rent|salary|budget|fine|penalty|owes?|owed|paise|paisa|kharcha|keemat|kimat|instead of|up from|down from)\b(?:[\s:=-]+(?:me|us|you|them|him|her|is|was|of|at|a|an|the|about|around|only|just|extra|total|full|paid|already|nearly|almost|approx|approximately|back|hai|tha|thi|ka|ke|ki|ko)\b){0,3}[\s:=-]+$/i;
// Or the number first: "2499 kat gaya", "500 per person", "850 will be refunded"
const MONEY_AFTER =
  /^\s*(?:(?:only|extra|total)\s+)?(?:(?:ka|ke|ki|kat|kate|kaat|diye|diya|de diye|bhare|bhara|lage|lag|liye|pay|jama|wapas|back|advance|salary|rent|deposit|from (?:me|us|my)|(?:by|via|through|on|in) (?:upi|gpay|google pay|phonepe|paytm|cash|card|neft|imps)|per (?:person|head|month|day|night|ticket)|each)\b|paid|refund|deducted|debited|charged|credited|(?:will|has|have|was|were|is) (?:be |been )?(?:refund|return|credit|debit|deduct|charg|paid|pay))/i;

const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
const HINDI_MONTHS: Record<string, number> = {
  "जनवरी": 1, "फरवरी": 2, "मार्च": 3, "अप्रैल": 4, "मई": 5, "जून": 6, "जुलाई": 7, "अगस्त": 8, "सितंबर": 9,
  "अक्टूबर": 10, "नवंबर": 11, "नवम्बर": 11, "दिसंबर": 12, "दिसम्बर": 12,
  janwari: 1, januari: 1, farvari: 2, farwari: 2, aprail: 4, aprel: 4, joon: 6, julai: 7, agast: 8, sitambar: 9, aktubar: 10, aktoobar: 10, navambar: 11, disambar: 12,
};
const WORD = "[A-Za-z\\u0900-\\u097f]+";
// "27 December 2026", "27-Dec-2026", "27 Dec '26"
// "On 12 December 2000 rupees were deducted": that 2000 is money, not a year.
const year = (name: string) => `(?:(?:,?\\s*|[-/])(?<${name}>20[0-3]\\d)(?!\\d|\\s*(?:₹|/-|${RUPEES}|${HINDI_RUPEES}))|[\\s-]+'?(?<${name}s>2[4-9])(?![\\p{L}\\p{N}_:]|[.,]\\d|\\s?(?:am|pm|${COUNTED})))?`;
const ORDINAL = "(?:st|nd|rd|th)?";
const DATE = pattern(
  `(?<![\\p{L}\\p{M}\\p{N}_/.-])(?<y0>20\\d\\d)(?<cut>[-/.])(?<m0>\\d{1,2})\\k<cut>(?<d0>\\d{1,2})(?![\\p{N}_/-]|(?!T\\d)[\\p{L}])` +
    `|(?<![\\p{L}\\p{M}\\p{N}_/.-])(?<d1>\\d{1,2})/(?<m1>\\d{1,2})(?:/(?<y1>\\d{4}|\\d\\d))?(?![\\p{L}\\p{M}\\p{N}_/])` +
    `|(?<![\\p{L}\\p{M}\\p{N}_/.-])(?<d2>\\d{1,2})[.-](?<m2>\\d{1,2})[.-](?<y2>\\d{4}|\\d\\d)(?![\\p{L}\\p{M}\\p{N}_-])` +
    `|(?:(?<![\\p{L}\\p{M}\\p{N}_/.-]|\\d,)|(?<=(?<![\\p{L}\\p{M}\\p{N}_/.,-])\\d{1,2}${ORDINAL}-))(?<d3>\\d{1,2})${ORDINAL}[\\s/-]*(?:of\\s+)?(?<m3>${WORD})\\.?${year("y3")}` +
    `|(?<!${W})(?<m4>${WORD})\\.?[\\s-]*(?<d4>\\d{1,2})${ORDINAL}(?![\\p{L}\\p{M}\\p{N}_/]|-(?!\\d{1,2}(?![\\p{N}/-]))|[.,]\\d)${year("y4")}`,
  "giu",
);
// "1/2 kg", "3/4 of the money", "rated 4/5": a part, not a date
const PART_AFTER = pattern(`^\\s*(?:${COUNTED}|(?:of|cups?|plates?|kilos?|liters?|ltr|l|g|grams?|stars?|rating|inch|dozen|share|portion|teaspoons?|tsp|tbsp|tablets?)(?![\\p{L}\\p{M}]))`, "iu");
const PART_BEFORE = /\b(?:rated?|rating|scored?|marks|only|about|almost)(?:\s+(?:it|us|them|of|is|was))?\s*:?\s*$/i;
// "12-15 December", "12 and 13 December", "December 12 to 15"
const DAY_BEFORE = pattern(/(?<![\p{L}\p{M}\p{N}_/.,₹$-]|[₹$]\s)(?<d>\d{1,2})(?:st|nd|rd|th)?\s*(?:-|–|to|se|and|or|aur|&)\s*$/iu);
const DAY_LIST_BEFORE = pattern(/(?<![\p{L}\p{M}\p{N}_/.,₹$-]|[₹$]\s)(?<d>\d{1,2})(?:st|nd|rd|th)?\s*,\s*$/iu);
const DAY_AFTER = pattern(`^\\s*(?:-|–|to|and|or|&)\\s*(?<d>\\d{1,2})${ORDINAL}(?![\\p{L}\\p{M}\\p{N}_/:-]|[.,]\\d|\\s*(?:${COUNTED}|${MONTH_START}|(?:am|pm)(?!${W})))`, "iu");
// "may" and "mar" in small letters are often ordinary words, so they need a sign that this is a date
const DATE_BEFORE = /\b(?:by|on|before|from|till|until|since|dated?|to|after|between)\s+(?:the\s+)?$/i;
const DATE_AFTER = /^\s*(?:(?:ko|tak|se)\b|[.,;:)?!]|$)/i;

const COUNT = "(?:\\d+(?:\\s?(?:-|–|to|se)\\s?\\d+)?|an?|one|two|three|four|five|six|seven|ten|ek|do|teen|char|chaar|paanch|kuch|(?:a )?few)";
const UNIT = "(?:working |business )?(?:days?|weeks?|months?|hours?|hrs?|din|dino|hafte|hafton|mahine|ghante)";
const RELATIVE = pattern(
  "\\b(?:kal|parso|parson|tomorrow|yesterday|today|aaj)\\b" +
    `|\\b(?:in|within|after)\\s+(?:the\\s+next\\s+)?${COUNT}\\s+${UNIT}\\b|\\bby day\\s+\\d+` +
    `|\\b${COUNT}\\s+${UNIT}\\s+(?:later|ago|before|earlier|pehle|baad|mein|me|andar|tak)\\b` +
    "|\\b\\d+\\s+(?:working|business)\\s+days?\\b" +
    "|\\b(?:next|this|last|agle|pichhle|is)\\s+(?:week|month|hafte|mahine)\\b" +
    `|(?<!${W})(?:कल|परसों|आज)(?!${W})|\\d+\\s*(?:दिन|दिनों|हफ्ते|घंटे|महीने)\\s*(?:में|बाद|पहले|के)`,
  "iu",
);
const DAY_ONLY = /\b(?:by|on|before|till|until)\s+(?:the\s+)?\d{1,2}(?:st|nd|rd|th)\b|\b\d{1,2}(?:st|nd|rd|th)?\s+(?:tak|tarikh|tareekh)\b/i;

const MIXED = pattern(/(?<![\p{L}\p{M}\p{N}-])(?=[A-Za-z0-9_–-]*[A-Za-z])(?=[A-Za-z0-9_–-]*\d{3})[A-Za-z0-9]+(?:[-_–][A-Za-z0-9]+)*(?![\p{L}\p{M}\p{N}-])/gu);
const MEASURE = /^\d+(?:ml|l|ltr|gb|mb|tb|km|kms|kg|kgs|gm|gms|g|mg|w|kw|v|mah|hz|mhz|cm|mm|m|ft|sqft|inch|px|p|k|cc|btu|rpm|hp|fps|mbps|gbps|kwh|x|st|nd|rd|th|hrs?|mins?|days?|am|pm|rs|inr|usd|only)$/i;
const VEHICLE = pattern(/(?<![\p{L}\p{N}_-])[A-Z]{2}[ -]?\d{1,2}[ -]?[A-Z]{1,3}[ -]?\d{4}(?![\p{L}\p{N}_-])/gu); // "MH 12 AB 1234"
// A word such as "order" or "booking ID", a few small words, then the number: "booking ID was DLD_12509", "PNR number - X7K9LM"
const ID_WORD =
  "order|ticket|complaint|booking|policy|reference|ref|tracking|transaction|txn|agreement|application|registration|service request|sr|docket|awb|trip|token|admission|employee|enrol+ment|confirmation|payment|consignment|receipt|invoice|pnr|utr|rrn|imei|fir|case|incident|serial|shipment|parcel|meter|train|flight";
// These count only with "ID", "no" or "number", because "bill 50000" is money
const LOOSE_WORD = "bill|claim|request|form|job|consumer|customer|membership|roll|seat|loan|refund|return|replacement|delivery|challan|model|connection|file|query|issue|voucher|warranty|vehicle";
const NOT_PREFIX = "for|on|of|and|to|at|by|from|in|worth|price|costs?|total|paid|value|rs|inr|is|was|has|had|now|only|about|over|since|dated|year|fees?|bill|ka|ke|ki|hai|ko|se|awb|pnr|utr|rrn|imei|fir|txn|ref|id|no|sr|order|code|call|pin"; // "order worth 50000", "parcel AWB 77120934"
const JOIN = `[\\s.:#=("'\\[>→–-]`;
const REF = "(?=[A-Za-z0-9_./#–-]*\\d)[A-Za-z0-9]+(?:(?:[-_/#–]|\\.(?=\\d))[A-Za-z0-9]+)*";
const REF_END = "(?![\\p{L}\\p{M}\\p{N}]|,\\d)";
const AFTER_WORD = pattern(
  `(?<!${W})(?:(?:${ID_WORD}|(?<loose>${LOOSE_WORD}))s?(?:[\\s_-]*(?<said>ids?|nos?|numbers?|num|code))?(?![\\p{L}\\p{M}_])` +
    "|(?:ऑर्डर|आर्डर|बुकिंग|टिकट|शिकायत|पॉलिसी|पीएनआर)(?:\\s+(?<said2>नंबर|नम्बर|संख्या|आईडी))?(?![\\p{L}\\p{M}]))" +
    `(?:${JOIN}+(?:is|was|are|were|hai|hain|tha|for|this|that|the|my|which|yeh|ye)(?!${W})){0,4}${JOIN}*` +
    `(?<ref>(?!(?:${NOT_PREFIX})\\s)[A-Za-z]{1,5}\\s\\d{4,}|${REF})${REF_END}`,
  "giu",
);
const NEXT_REF = pattern(`\\s*(?:,|&|\\b(?:and|aur|or)\\b)\\s*#?(?<ref>${REF})${REF_END}`, "iuy");
const UPI = /(?<![\p{L}\p{N}_.-])[\p{L}\p{N}_.-]+@[\p{L}\p{N}_-]+(?!\.?[\p{L}\p{N}_-])/gu; // name@bank, but not name@example.com
export const EMAIL = /(?<![\p{L}\p{M}\p{N}_.+%-])[\p{L}\p{M}\p{N}_.+%-]+@[\p{L}\p{M}\p{N}_-]+(?:\.[\p{L}\p{M}\p{N}_-]+)*/gu; // also matches UPI IDs

/** The numbers that follow a word such as "booking ID". Short ones count only after "ID", "no" or "number". */
function namedReferences(plain: string) {
  const shape = (ref: string) => cleanReference(ref).replace(/\d/g, "9").replace(/[A-Z]/g, "A");
  return [...plain.matchAll(AFTER_WORD)].flatMap((m) => {
    const { ref, loose, said, said2 } = m.groups!;
    const named = said ?? said2 ?? (/^(?:pnr|पीएनआर)/i.test(m[0]) ? "pnr" : undefined);
    if (loose && !named) return [];
    if (/\s/.test(ref) && !named && !/^[A-Z]+\s/.test(ref)) return [];
    const value = cleanReference(ref);
    const digits = value.replace(/\D/g, "").length;
    const enough = digits === value.length ? digits >= (named ? 4 : 5) : named ? value.length >= 3 : value.length >= 5 && digits >= 3;
    if (!enough || MEASURE.test(ref)) return [];
    let end = m.index + m[0].length;
    const found = [{ start: end - ref.length, end, sure: Boolean(said ?? said2) }];
    for (;;) { // "orders 48213, 48214 and 48215"
      NEXT_REF.lastIndex = end;
      const next = NEXT_REF.exec(plain);
      if (!next || shape(next.groups!.ref) !== shape(ref)) return found;
      end = NEXT_REF.lastIndex;
      found.push({ start: end - next.groups!.ref.length, end, sure: Boolean(said ?? said2) });
    }
  });
}

const TIDY: Record<string, string> = { "‐": "-", "‑": "-", "−": "-", "’": "'", "‘": "'", "“": '"', "”": '"' };
/**
 * Easier to read, and exactly as long, so places in the text still match: Hindi digits become 0 to 9, special hyphens and quotes become plain ones,
 * and bold marks and invisible characters become spaces.
 */
export const tidy = (text: string) =>
  text.replace(/[०-९‐‑−’‘“”*`\u200b\u200e\u200f\u2060\ufeff\u202a-\u202e\u2066-\u2069]/g, (c) => TIDY[c] ?? (c >= "०" && c <= "९" ? String(c.charCodeAt(0) - 0x966) : " "));

const place = (m: RegExpMatchArray) => ({ start: m.index!, end: m.index! + m[0].length });

/** The readers use each other, so each one keeps its last few answers. In memory only. Do not change an answer in place. */
function remember<A extends [string, Date?]>(read: (...input: A) => Found[]) {
  const known = new Map<string, Found[]>();
  return (...input: A): Found[] => {
    const key = `${input[1]?.toDateString()}|${input[0]}`;
    let answer = known.get(key);
    if (!answer) {
      if (known.size >= 8) known.clear();
      known.set(key, (answer = read(...input)));
    }
    return answer;
  };
}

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
  const low = word.toLowerCase();
  if (HINDI_MONTHS[low]) return HINDI_MONTHS[low];
  if (low.length < 3 || low.length > 11) return null;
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
export const findDates = remember((text: string, today: Date): Found[] => {
  const plain = tidy(text);
  const found: Found[] = [];
  const isLetter = (i: number) => i >= 0 && i < plain.length && /\p{L}/u.test(plain[i]);
  let at = 0;
  for (;;) {
    DATE.lastIndex = at;
    const match = DATE.exec(plain);
    if (!match) return found.sort((a, b) => a.start - b.start);
    const g = match.groups!;
    const kind = ["0", "1", "2", "3", "4"].find((k) => g[`d${k}`])!;
    const yearText = g[`y${kind}`] ?? g[`y${kind}s`];
    const monthText = g[`m${kind}`];
    const start = match.index;
    const end = start + withoutStop(match[0]).length;
    const before = plain.slice(Math.max(0, start - 30), start);
    const after = plain.slice(end, end + 30);
    const month = /^\d+$/.test(monthText) ? Number(monthText) : monthNumber(monthText);
    const read = (day: string) => (month && month <= 12 ? makeDate(Number(day), month, yearText, today) : null);
    const add = (value: string, from: number, to: number) => found.push({ value, start: from, end: to, quote: text.slice(from, to), yearGiven: Boolean(yearText) });
    const word = /^(?:may|mar)$/.test(monthText) && !yearText && !DATE_BEFORE.test(before) && !DATE_AFTER.test(after); // "may 5 people come"
    const part = kind === "1" && !yearText && (match[0] === "24/7" || PART_AFTER.test(after) || PART_BEFORE.test(before) || (/^(?:5\/5|10\/10)$/.test(match[0]) && !DATE_BEFORE.test(before) && !/^\s*(?:ko|tak|se)\b/i.test(after)));
    const value = word || part ? null : read(g[`d${kind}`]);
    if (!value) {
      at = start + 1;
      while (isLetter(at) && isLetter(at - 1)) at++; // move past this word, not into the middle of it
      continue;
    }
    at = end;
    if (kind === "3") {
      // "12-15 December", "12, 14 and 16 January": the quote of each one runs up to its month
      let left = before;
      const taken = Math.max(0, ...found.map((f) => f.end));
      for (let more = DAY_BEFORE.exec(left); more; more = DAY_LIST_BEFORE.exec(left)) {
        const from = start - before.length + more.index;
        const other = read(more.groups!.d);
        if (!other || from < taken) break;
        add(other, from, end);
        left = before.slice(0, more.index);
      }
    }
    add(value, start, end);
    const last = kind === "4" && !yearText ? DAY_AFTER.exec(after) : null;
    const lastValue = last && Number(last.groups!.d) > Number(g.d4) ? read(last.groups!.d) : null;
    if (last && lastValue) {
      add(lastValue, start, end + last[0].length);
      at = end + last[0].length;
    }
  }
});

/**
 * Every amount: with a currency sign, with a size word such as "5k", in words, with commas such as "5,499", or beside a money word, as in "I paid 850".
 * In paise. Another currency keeps its name in the value, so $120 is never the same as ₹120.
 */
export const findAmounts = remember((text: string): Found[] => {
  const found = findSigned(text);
  const all = tidy(text);
  const plain = blank(all, [...found, ...findTimes(text), ...namedReferences(all), ...[...all.matchAll(MOBILE)].map(place)]);
  for (const m of plain.matchAll(PLAIN)) {
    const { start, end } = place(m);
    const quote = text.slice(start, end);
    const value = paise(m[0]);
    const rupees = Number(value) / 100;
    const after = plain.slice(end, end + 40);
    if (rupees < 10 || rupees >= 1e8 || NOT_MONEY.test(after)) continue;
    const isYear = /^(?:19|20)\d\d$/.test(m[0]);
    const added = found.some((f) => f.end <= start && /^\s*\+\s*$/.test(all.slice(f.end, start))); // "6,499 + 350"
    if (added || MONEY_BEFORE.test(plain.slice(Math.max(0, start - 80), start)) || /^\d{1,3}(?:,\d{2,3})+/.test(m[0]) || (rupees >= 100 && !isYear && MONEY_AFTER.test(after)))
      found.push({ value, start, end, quote });
  }
  return found.sort((a, b) => a.start - b.start);
});

/** The amounts with a currency or a size word. */
const findSigned = remember((text: string): Found[] => {
  const found: Found[] = [];
  let rest = tidy(text);
  rest = blank(rest, namedReferences(rest).filter((r) => r.sure && /^(?:rs|inr)[-_./]?\d/i.test(rest.slice(r.start, r.end)))); // "order ID RS-78565"
  const add = (start: number, words: string, number: string, size = 1, currency = "") => {
    const end = start + withoutStop(words).length;
    found.push({ value: currency + paise(number, size), start, end, quote: text.slice(start, end) });
  };
  const clear = (from: number) => (rest = blank(rest, found.slice(from)));

  for (const m of rest.matchAll(RANGE)) {
    const { sign, x, xs, y, ys, after } = m.groups!;
    const next = rest.slice(m.index + m[0].length, m.index + m[0].length + 30);
    const large = SIGN_SIZES[ys?.toLowerCase()] ?? 1;
    const small = xs ? SIGN_SIZES[xs.toLowerCase()] : large; // "₹1-2 lakh" is 1 lakh to 2 lakh
    if (!(sign || after) || Number(paise(x, small)) >= Number(paise(y, large)) || NOT_MONEY.test(next) || BEFORE_MONTH.test(next)) continue;
    const middle = m[0].lastIndexOf(y, m[0].length - (after?.length ?? 0) - (ys?.length ?? 0));
    const lead = /^\D*[\d,.]+/.exec(m[0])![0];
    add(m.index, xs ? lead + /^\s?\p{L}+/u.exec(m[0].slice(lead.length))![0] : large > 1 ? m[0] : lead, x, small); // "₹1" alone would be a wrong quote for 1 lakh
    add(m.index + middle, m[0].slice(middle), y, large);
  }
  clear(0);
  let seen = found.length;

  for (const { start, end, value, digits, large } of findWorded(rest)) {
    const beforeText = rest.slice(Math.max(0, start - 80), start);
    const afterText = rest.slice(end, end + 40);
    const before = MONEY_SIGN_BEFORE.exec(beforeText);
    const after = MONEY_SIGN_AFTER.exec(afterText);
    const counted = NOT_MONEY.test(afterText) || BEFORE_MONTH.test(afterText);
    if (!(after || (!counted && (before || (large && (digits || MONEY_BEFORE.test(beforeText) || MONEY_AFTER.test(afterText))))))) continue;
    const from = start - (before?.[0].length ?? 0);
    add(from, rest.slice(from, end + (after?.[0].length ?? 0)), String(value), 1, currencyOf(before?.groups?.other ?? after?.groups?.other));
  }
  clear(seen);
  seen = found.length;

  for (const m of rest.matchAll(FOREIGN)) {
    const g = m.groups!;
    add(m.index, m[0], g.n1 ?? g.n2, SIGN_SIZES[(g.z1 ?? g.z2)?.toLowerCase()], currencyOf(g.s1 ?? g.s2));
  }
  clear(seen);

  for (const m of rest.matchAll(AMOUNT)) {
    const g = m.groups!;
    add(m.index, m[0], g.a ?? g.b ?? g.c, SIGN_SIZES[(g.as ?? g.bs)?.toLowerCase()]);
  }
  return found.sort((a, b) => a.start - b.start);
});

const BEFORE_MONTH = pattern(`^${ORDINAL}\\s*(?:of\\s+)?${MONTH_START}`, "iu");

function currencyOf(sign?: string) {
  if (!sign) return "";
  const low = sign.toLowerCase();
  const names: [RegExp, string][] = [[/^(?:s\$|sgd)/, "sgd"], [/^(?:a\$|aud)/, "aud"], [/^(?:c\$|cad)/, "cad"], [/^(?:€|eur)/, "eur"], [/^(?:£|gbp|pound)/, "gbp"], [/^(?:aed|dirham)/, "aed"]];
  return `${names.find(([name]) => name.test(low))?.[1] ?? "usd"}:`;
}

/** The size of an amount without its currency, for sorting. */
export const amountSize = (value: string) => Number(value.replace(/^\w+:/, ""));

const withoutStop = (words: string) => words.replace(/[.,]+$/, ""); // the full stop belongs to the sentence

const paise = (number: string, size = 1) => String(Math.round(Number(number.replace(/,/g, "")) * size * 100));

export const cleanReference = (reference: string) => tidy(reference).replace(/[\s/_.#–-]/g, "").toUpperCase();

const HOUR = `\\d{1,2}|${oneOf(Object.keys(NUMBERS).filter((w) => NUMBERS[w] <= 12))}`;
const TIME = pattern(
  `(?<![\\p{L}\\p{M}\\p{N}_:./]|\\d,|(?<!\\d|[ap]\\.?m|baje)-)(?:(?<part>subah|savere|dopahar|dopaher|shaam|sham|raat|सुबह|दोपहर|शाम|रात)(?: ke| ko| को| के)?\\s+)?` +
    `(?:(?<h1>\\d{1,2})[:.](?<n1>\\d\\d)\\s?(?<ap1>[ap]\\.?m\\b\\.?)|(?<h2>\\d{1,2})\\s?(?<ap2>[ap]\\.?m\\b\\.?)` +
    `|(?:(?<plus>${oneOf(Object.keys(PARTS))})\\s+)?(?<h3>${HOUR})(?:[:.](?<n3>\\d\\d))?\\s?(?:baje|bje|o'?clock|बजे)` +
    `|(?<past>half past|quarter past|quarter to)\\s+(?<h5>${HOUR})(?:\\s?(?<ap5>[ap]\\.?m\\b\\.?))?` +
    `|(?<h6>[01]\\d|2[0-3])(?<n6>[0-5]\\d)\\s?hrs?|(?:12\\s+)?(?<named>noon|midnight)|(?<h4>\\d{1,2}):(?<n4>\\d\\d)(?::\\d\\d)?)` +
    `(?:\\s+(?:in the |at )?(?<late>morning|afternoon|evening|night|subah|dopahar|shaam|sham|raat))?(?![\\p{L}\\p{M}\\p{N}_:])`,
  "giu",
);
const PAST: Record<string, number> = { "half past": 0.5, "quarter past": 0.25, "quarter to": -0.25 };
// "5-7 pm", "10 to 12 pm", "between 5 and 7 pm": the first time has no "pm" of its own
const TIME_BEFORE = pattern(/(?<![\p{L}\p{M}\p{N}_:.,/₹$-]|[₹$]\s)(?<h>\d{1,2})(?:[:.](?<n>\d\d))?(?:\s*(?:-|–|to|se|till)\s*|(?<=between\s+[\d:.]+)\s+and\s+)$/iu);

/** Every clock time, as HH:MM. "6 baje" does not say morning or evening, so its value ends with "?". */
export const findTimes = remember((text: string): Found[] => {
  const plain = tidy(text);
  const found: Found[] = [];
  const add = (hour: number, minute: number, open: boolean, start: number, end: number) =>
    found.push({ value: `${String(hour % 24).padStart(2, "0")}:${String(minute).padStart(2, "0")}${open ? "?" : ""}`, start, end, quote: text.slice(start, end) });
  for (const m of plain.matchAll(TIME)) {
    const g = m.groups!;
    const hourText = (g.h1 ?? g.h2 ?? g.h3 ?? g.h4 ?? g.h5 ?? g.h6 ?? "12").toLowerCase();
    const exact = (NUMBERS[hourText] ?? Number(hourText)) + (PARTS[g.plus?.toLowerCase()] ?? PAST[g.past?.toLowerCase()] ?? 0); // "sade 5" is 5.5
    let hour = Math.floor(exact);
    const minute = Math.round((exact - hour) * 60) + Number(g.n1 ?? g.n3 ?? g.n4 ?? g.n6 ?? 0);
    if (hour > 24 || minute > 59) continue;
    if (g.past && hour === 0) hour = 12; // "quarter to one"
    let half = (g.ap1 ?? g.ap2 ?? g.ap5)?.[0].toLowerCase() ?? (g.named ? (g.named.toLowerCase() === "noon" ? "p" : "a") : undefined);
    const part = (g.part ?? g.late)?.toLowerCase();
    if (!half && part && hour <= 12) half = /^(?:subah|savere|सुबह|morning)$/.test(part) || (/^(?:raat|रात|night)$/.test(part) && (hour === 12 || hour < 5)) ? "a" : "p";
    const clock = hour;
    if (half && hour <= 12) hour = (hour % 12) + (half === "p" ? 12 : 0);
    const words = m[0].trimEnd().replace(/(?<=[ap]m)\.$/i, ""); // "5 pm." at the end of a sentence
    const first = half && !g.named ? TIME_BEFORE.exec(plain.slice(Math.max(0, m.index - 24), m.index)) : null;
    const firstHour = Number(first?.groups!.h);
    if (first && firstHour >= 1 && firstHour <= 12 && Number(first.groups!.n ?? 0) <= 59) {
      const start = m.index - first[0].length;
      if (found.length && found[found.length - 1].end > start) found.pop(); // "5:30" was already read, without its "pm"
      const sameHalf = firstHour % 12 <= clock % 12; // in "11-1 pm" the 11 is in the morning
      add((firstHour % 12) + ((half === "p") === sameHalf ? 12 : 0), Number(first.groups!.n ?? 0), false, start, m.index + words.length);
    }
    add(hour, minute, !half && !g.h6 && hour >= 1 && hour <= 12, m.index, m.index + words.length);
  }
  return found;
});

const WEEKDAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
const HINDI_DAYS: Record<string, number> = {
  ravivar: 0, itvaar: 0, itwar: 0, somvar: 1, somwar: 1, mangalvar: 2, mangalwar: 2, budhvar: 3, budhwar: 3, guruvar: 4, guruwar: 4,
  shukravar: 5, shukrawar: 5, shanivar: 6, shaniwar: 6, "रविवार": 0, "सोमवार": 1, "मंगलवार": 2, "बुधवार": 3, "गुरुवार": 4, "शुक्रवार": 5, "शनिवार": 6,
};
const DAY = pattern(
  `(?<!${W})(?:(?<week>${WEEKDAYS.join("|")}|${Object.keys(HINDI_DAYS).join("|")})` +
    "|(?<!(?:till|until|by the|as of)\\s)(?<word>day after tomorrow|tomorrow|tonight|today|yesterday|parson?|kal|aaj|कल|परसों|आज)(?!\\s+(?:tak|तक))" +
    `|(?:the\\s+)?(?<dom>\\d{1,2})(?:st|nd|rd|th|\\s+(?:tarikh|tareekh|तारीख)))(?!${W})`,
  "giu",
);

/**
 * Days that are not a full date: "Friday", "tomorrow", "26 tarikh". Shown to the user, but never turned into a date.
 * A weekday written beside its date, as in "Friday, 2 January", is left out.
 */
export function findOpenDays(text: string, today: Date): Found[] {
  const dates = findDates(text, today);
  const rest = blank(tidy(text), dates);
  return [...rest.matchAll(DAY)].flatMap((m) => {
    const { week, word, dom } = m.groups!;
    const start = m.index;
    const end = start + m[0].length;
    if (dates.some((d) => /^[\s,(.-]*(?:the )?$/i.test(text.slice(end, Math.max(end, d.start))) && d.start >= end) ||
        dates.some((d) => d.end <= start && /^[\s,(.-]*$/.test(text.slice(d.end, start)))) return [];
    if (dom && (Number(dom) < 1 || Number(dom) > 31)) return [];
    const low = week?.toLowerCase();
    const value = low ? `week:${HINDI_DAYS[low] ?? WEEKDAYS.indexOf(low)}` : dom ? `day:${Number(dom)}` : `word:${word.toLowerCase()}`;
    return [{ value, start, end, quote: text.slice(start, end) }];
  });
}

/** Every reference number, in capitals without spaces or hyphens. Pass a date so that dates are not read as references. */
export const findReferences = remember((text: string, today: Date): Found[] => {
  const plain = tidy(text);
  const make = ({ start, end }: { start: number; end: number }): Found => ({ value: cleanReference(text.slice(start, end)), start, end, quote: text.slice(start, end) });

  const emails = [...plain.matchAll(EMAIL)].map(place);
  const upi = [...plain.matchAll(UPI)].map(place);
  let rest = blank(plain, [...emails, ...findAmounts(text), ...findDates(text, today), ...findTimes(text)]);
  const named = namedReferences(rest);
  rest = blank(rest, named);
  const vehicles = [...rest.matchAll(VEHICLE)].map(place);
  rest = blank(rest, vehicles);
  const mixed = [...rest.matchAll(MIXED)].filter((m) => !MEASURE.test(m[0]) && cleanReference(m[0]).length >= 5).map(place);
  return [...upi, ...named, ...vehicles, ...mixed].map(make).sort((a, b) => a.start - b.start);
});

/** The reference that follows a word such as "order" or "PNR", or else the first one. */
export function mainReference(text: string, references: Found[]): Found | undefined {
  const small = "(?:[\\s_-]+(?:ids?|nos?|numbers?|is|was|hai|tha))*[\\s.:#=(\"'–-]*$";
  const best = new RegExp(`\\b(?:order|ticket|complaint|booking|pnr|policy|ref|reference)s?${small}`, "i");
  const named = new RegExp(`\\b(?:number|no|id)${small}`, "i");
  const ids = references.filter((r) => !r.quote.includes("@")); // a UPI ID is listed, but it is not the main one
  const after = (words: RegExp) => ids.find((r) => words.test(tidy(text.slice(Math.max(0, r.start - 60), r.start))));
  return after(best) ?? after(named) ?? ids[0];
}

/** Runs of 8 or more digits, such as phone and account numbers, also when they are split by spaces. */
export const LONG_NUMBER = /\+?\d(?:[\s().-]{0,2}\d){7,}/g;

/** Numbers with no currency word or sign, as paise. Only used to say "not sure". */
export function findPlainNumbers(text: string, today: Date): Found[] {
  const spans = [...findAmounts(text), ...findDates(text, today), ...findTimes(text), ...findReferences(text, today)];
  return [...blank(tidy(text), spans).matchAll(PLAIN)].map((m) => ({
    value: paise(m[0]),
    start: m.index,
    end: m.index + m[0].length,
    quote: text.slice(m.index, m.index + m[0].length),
  }));
}

/** "in 5 days", "kal" or "by the 18th": a time is given, but not a fixed date. */
export const hasOpenDate = (text: string, today: Date) =>
  RELATIVE.test(tidy(text)) || DAY_ONLY.test(tidy(text)) || findOpenDays(text, today).some((d) => !d.value.startsWith("day:"));

/** Finds one known reference even when it is written with other spaces or hyphens. */
export function findThisReference(text: string, value: string): string | null {
  const spaced = [...value].map((c) => c.replace(/[^\p{L}\p{N}]/gu, "\\$&")).join("[\\s/_.#–-]*");
  const match = new RegExp(`(?<![A-Za-z0-9])${spaced}(?![A-Za-z0-9])`, "iu").exec(blank(tidy(text), findSigned(text))); // "₹4,821" is not order 4821
  return match ? text.slice(match.index, match.index + match[0].length) : null;
}

export function unique(found: Found[]) {
  return found.filter((f, i) => found.findIndex((g) => g.value === f.value) === i);
}
