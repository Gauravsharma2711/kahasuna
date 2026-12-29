// Reads amounts, dates and reference numbers. Rules: docs/TECH_SPEC.md, section 5.
// Started as a copy of research/src/scoring.py; a test checks that both agree on our research notes.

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
  k: 1e3, thousand: 1e3, hazaar: 1e3, hazar: 1e3, hajar: 1e3, "हज़ार": 1e3, "हजार": 1e3,
  lakh: 1e5, lakhs: 1e5, lac: 1e5, "लाख": 1e5, crore: 1e7, crores: 1e7, cr: 1e7, "करोड़": 1e7,
};
const SIZE = Object.keys(SIZES).sort((a, b) => b.length - a.length).join("|");
const SIGN = "(?:₹|\\brs\\.?|\\binr\\b|\\brupees?\\b|\\brupaye\\b|\\brupaiye\\b|रु\\.|रुपये|रुपए|रुपया)";
const AMOUNT = new RegExp(
  `${SIGN}\\s*(?<a>${NUMBER})(?:(?:\\s?(?<as>${SIZE})|(?<al>l))(?!${W}))?` +
    `|(?<![\\p{L}\\p{M}\\p{N}_.,-])(?<b>${NUMBER})\\s?(?<bs>${SIZE})(?!${W})` +
    `|(?<![\\p{L}\\p{M}\\p{N}_.,-])(?<c>${NUMBER})\\s?(?:(?:rs|inr|rupees?|rupaye|rupaiye)(?!${W})|रु\\.|रुपये|रुपए|रुपया|/-)`,
  "giu",
);
const PLAIN = new RegExp(`(?<![\\p{L}\\p{M}\\p{N}_.,#/-])\\d(?:,?\\d)*(?:\\.\\d+)?(?![\\p{L}\\p{M}\\p{N}_%/-])`, "gu");

const FOREIGN = new RegExp(
  `(?<s1>us\\$|\\$|€|£|\\b(?:usd|eur|gbp|aed)\\b)\\s*(?<n1>${NUMBER})|(?<![\\p{L}\\p{M}\\p{N}_.,-])(?<n2>${NUMBER})\\s?(?<s2>\\$|€|£|usd|dollars?|eur|euros?|gbp|pounds?|aed|dirhams?)(?!${W})`,
  "giu",
);
// A money word, then at most three small words, then the number: "charged me 3200", "bill of 3,200", "fare: 1450"
const MONEY_BEFORE =
  /\b(?:(?:bought|got|purchased|sold)(?: (?:it|this|that|them|one))? for|billed|mrp|paid|pay|paying|costs?|charged?|charges|fees?|fare|price|priced|bill|amount|total|refund(?:ed)?|worth|deducted|debited|credited|spent|advance|deposit|balance|emi|rent|salary|budget|fine|penalty|paise|paisa|kharcha|keemat|kimat|instead of|up from|down from)\b(?:[\s:=-]+(?:me|us|you|them|him|her|is|was|of|at|a|an|the|about|around|only|just|extra|total|full|already|nearly|almost|approx|approximately|back|hai|tha|thi|ka|ke|ki|ko)\b){0,3}[\s:=-]+$/i;
// Or the number first: "2499 kat gaya", "500 per person", "850 will be refunded"
const MONEY_AFTER =
  /^\s*(?:(?:only|extra|total)\s+)?(?:ka|ke|ki|kat|kate|kaat|diye|diya|de diye|bhare|bhara|lage|lag|liye|pay|paid|jama|wapas|refund|deducted|debited|charged|credited|advance|from (?:me|us|my)|(?:by|via|through|on|in) (?:upi|gpay|google pay|phonepe|paytm|cash|card|neft|imps)|per (?:person|head|month|day|night|ticket)|each|in cash|(?:will|has|have|was|were|is) (?:be |been )?(?:refund|return|credit|debit|deduct|charg|paid|pay))/i;
const NOT_MONEY =
  /^\s*(?:%|percent|days?|weeks?|months?|years?|hours?|hrs?|min(?:ute)?s?|times?|people|persons|rooms?|tickets?|items?|nights?|seats?|copies|km|kms|kg|kgs|gm|ml|gb|mb|points?|marks|pages?|steps|users|followers|views|words|units|sq|din|mahine|saal|baar|log|baje|bje|tarikh|tareekh|tak)\b/i;

const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
const HINDI_MONTHS: Record<string, number> = {
  "जनवरी": 1, "फरवरी": 2, "मार्च": 3, "अप्रैल": 4, "मई": 5, "जून": 6, "जुलाई": 7, "अगस्त": 8, "सितंबर": 9,
  "अक्टूबर": 10, "नवंबर": 11, "नवम्बर": 11, "दिसंबर": 12, "दिसम्बर": 12,
};
const WORD = "[A-Za-z\\u0900-\\u097f]+";
// "27 December 2026", "27-Dec-2026", "27 Dec '26"
const year = (name: string) => `(?:(?:,?\\s*|-)(?<${name}>20\\d\\d)(?!\\d)|[\\s-]+['’]?(?<${name}s>2[4-9])(?![\\p{L}\\p{N}_:]|[.,]\\d|\\s?(?:am|pm|baje|people|rooms?|tickets?|days?)\\b))?`;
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

const MIXED = /(?<![\p{L}\p{M}\p{N}-])(?=[A-Za-z0-9_–-]*[A-Za-z])(?=[A-Za-z0-9_–-]*\d{3})[A-Za-z0-9]+(?:[-_–][A-Za-z0-9]+)*(?![\p{L}\p{M}\p{N}-])/gu;
const MEASURE = /^\d+(?:ml|l|ltr|gb|mb|tb|km|kms|kg|kgs|gm|gms|g|mg|w|kw|v|mah|hz|mhz|cm|mm|ft|sqft|inch|px|hrs?|mins?|days?|am|pm)$/i;
// A word such as "order" or "booking ID", a few small words, then the number: "booking ID was DLD_12509", "PNR number - X7K9LM"
const AFTER_WORD = new RegExp(
  "(?:\\b(?:(?:order|ticket|complaint|booking|policy|ref|reference|tracking|transaction|txn|agreement|application|registration|service request|sr|docket|awb|trip|token|admission|employee|enrol+ment|confirmation|payment|consignment|receipt|invoice)\\b" +
    "(?:\\s+(?<said1>id|no|number|num|code))?|(?:bill|case|claim|request|form|job|consumer|customer|membership|roll|seat)\\s+(?<said2>id|no|number|num|code)|(?<said3>pnr|order id|orderid)(?:\\s+(?:no|number|num))?)\\b" +
    "|(?:ऑर्डर|बुकिंग|टिकट|शिकायत|पॉलिसी|पीएनआर)(?:\\s+(?<said4>नंबर|नम्बर|संख्या|आईडी))?)" +
    "(?:\\s+(?:is|was|hai|tha|for|this|that|the|my|which|yeh|ye)\\b){0,4}[\\s.:#*=–-]*" +
    `(?<ref>(?!(?:for|on|of|and|to|at|by|from|in)\\s)[A-Za-z]{1,5}\\s\\d{4,}|(?=[A-Za-z0-9_./#–-]*\\d)[A-Za-z0-9]+(?:[-_./#–][A-Za-z0-9]+)*)(?![\\p{L}\\p{M}\\p{N}]|,\\d)`,
  "giu",
);
const UPI = /(?<![\p{L}\p{N}_.-])[\p{L}\p{N}_.-]+@[\p{L}\p{N}_-]+(?!\.?[\p{L}\p{N}_-])/gu; // name@bank, but not name@example.com
export const EMAIL = /[\p{L}\p{M}\p{N}_.+%-]+@[\p{L}\p{M}\p{N}_-]+(?:\.[\p{L}\p{M}\p{N}_-]+)*/gu; // also matches UPI IDs

/** The numbers that follow a word such as "booking ID". Short ones count only after "ID", "no" or "number". */
function namedReferences(plain: string) {
  return [...plain.matchAll(AFTER_WORD)].flatMap((m) => {
    const g = m.groups!;
    const said = g.said1 ?? g.said2 ?? g.said3 ?? g.said4;
    const value = cleanReference(g.ref);
    const digits = value.replace(/\D/g, "").length;
    const enough = digits === value.length ? digits >= (said ? 4 : 5) : said ? value.length >= 3 : value.length >= 5 && digits >= 3;
    const end = m.index + m[0].length;
    return enough ? [{ start: end - g.ref.length, end }] : [];
  });
}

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
    const yearText = g[`y${kind}`] ?? g[`y${kind}s`];
    const monthText = g[`m${kind}`];
    const month = /^\d+$/.test(monthText) ? Number(monthText) : monthNumber(monthText);
    const value = month && month <= 12 ? makeDate(Number(g[`d${kind}`]), month, yearText, today) : null;
    const start = match.index;
    const end = start + withoutStop(match[0]).length;
    if (value && match[0] !== "24/7") {
      found.push({ value, start, end, quote: text.slice(start, end), yearGiven: Boolean(yearText) });
      at = end;
    } else {
      at = start + 1;
      while (isLetter(at) && isLetter(at - 1)) at++; // move past this word, not into the middle of it
    }
  }
}

/** Every amount: with a currency sign, with a size word such as "5k", with commas such as "5,499", or beside a money word, as in "I paid 850". In paise. */
export function findAmounts(text: string): Found[] {
  const signed = [...findSigned(text), ...findForeign(text)];
  const plain = blank(plainDigits(text), [...signed, ...findTimes(text), ...namedReferences(plainDigits(text))]);
  const money = [...plain.matchAll(PLAIN)]
    .map((m) => ({ value: paise(m[0]), start: m.index, end: m.index + m[0].length, quote: text.slice(m.index, m.index + m[0].length) }))
    .filter((f) => {
      const rupees = Number(f.value) / 100;
      const before = plain.slice(0, f.start);
      const after = plain.slice(f.end);
      if (rupees < 10 || rupees >= 1e8 || NOT_MONEY.test(after)) return false;
      const year = /^(?:19|20)\d\d$/.test(f.quote);
      return MONEY_BEFORE.test(before) || /^\d{1,3}(?:,\d{2,3})+/.test(f.quote) || (rupees >= 100 && !year && MONEY_AFTER.test(after));
    });
  return [...signed, ...money].sort((a, b) => a.start - b.start);
}

// Another currency keeps its name in the value, so $120 is never the same as ₹120.
function findForeign(text: string): Found[] {
  return [...plainDigits(text).matchAll(FOREIGN)].map((m) => {
    const g = m.groups!;
    const sign = (g.s1 ?? g.s2).toLowerCase();
    const code = /^(?:\$|us|dol)/.test(sign) ? "usd" : /^(?:€|eur)/.test(sign) ? "eur" : /^(?:£|gbp|pound)/.test(sign) ? "gbp" : "aed";
    const words = withoutStop(m[0]);
    return { value: `${code}:${paise(g.n1 ?? g.n2)}`, start: m.index, end: m.index + words.length, quote: text.slice(m.index, m.index + words.length) };
  });
}

/** The size of an amount without its currency, for sorting. */
export const amountSize = (value: string) => Number(value.replace(/^\w+:/, ""));

function findSigned(text: string): Found[] {
  return [...plainDigits(text).matchAll(AMOUNT)].map((match) => {
    const g = match.groups!;
    const size = g.al ? 1e5 : (SIZES[(g.as ?? g.bs ?? "").toLowerCase()] ?? 1); // ₹1.2L is 1.2 lakh
    const start = match.index;
    const end = start + withoutStop(match[0]).length;
    return { value: paise(g.a ?? g.b ?? g.c, size), start, end, quote: text.slice(start, end) };
  });
}

const withoutStop = (words: string) => words.replace(/[.,]+$/, ""); // the full stop belongs to the sentence

const paise = (number: string, size = 1) => String(Math.round(Number(number.replace(/,/g, "")) * size * 100));

export const cleanReference = (reference: string) => plainDigits(reference).replace(/[\s/_.#–-]/g, "").toUpperCase();

const TIME = new RegExp(
  `(?<![\\p{L}\\p{M}\\p{N}_:.,/-])(?:(?<part>subah|savere|dopahar|dopaher|shaam|sham|raat|सुबह|दोपहर|शाम|रात)(?: ke| ko| को| के)?\\s+)?` +
    `(?:(?<h1>\\d{1,2})[:.](?<n1>\\d\\d)\\s?(?<ap1>[ap]\\.?m\\b\\.?)|(?<h2>\\d{1,2})\\s?(?<ap2>[ap]\\.?m\\b\\.?)` +
    `|(?<h3>\\d{1,2})(?:[:.](?<n3>\\d\\d))?\\s?(?:baje|bje|o'?clock|बजे)|(?<h4>\\d{1,2}):(?<n4>\\d\\d)(?::\\d\\d)?)` +
    `(?:\\s+(?:in the |at )?(?<late>morning|afternoon|evening|night|subah|dopahar|shaam|sham|raat))?(?![\\p{L}\\p{N}_:])`,
  "giu",
);

/** Every clock time, as HH:MM. "6 baje" does not say morning or evening, so its value ends with "?". */
export function findTimes(text: string): Found[] {
  const found: Found[] = [];
  for (const m of plainDigits(text).matchAll(TIME)) {
    const g = m.groups!;
    let hour = Number(g.h1 ?? g.h2 ?? g.h3 ?? g.h4);
    const minute = Number(g.n1 ?? g.n3 ?? g.n4 ?? 0);
    if (hour > 24 || minute > 59) continue;
    let half = (g.ap1 ?? g.ap2)?.[0].toLowerCase();
    const part = (g.part ?? g.late)?.toLowerCase();
    if (!half && part && hour <= 12) half = /^(?:subah|savere|सुबह|morning)$/.test(part) || (/^(?:raat|रात|night)$/.test(part) && (hour === 12 || hour < 5)) ? "a" : "p";
    if (half && hour <= 12) hour = (hour % 12) + (half === "p" ? 12 : 0);
    const open = !half && hour >= 1 && hour <= 12;
    const words = m[0].trimEnd().replace(/(?<=[ap]m)\.$/i, ""); // "5 pm." at the end of a sentence
    found.push({
      value: `${String(hour % 24).padStart(2, "0")}:${String(minute).padStart(2, "0")}${open ? "?" : ""}`,
      start: m.index, end: m.index + words.length, quote: text.slice(m.index, m.index + words.length),
    });
  }
  return found;
}

const WEEKDAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
const HINDI_DAYS: Record<string, number> = {
  ravivar: 0, itvaar: 0, itwar: 0, somvar: 1, somwar: 1, mangalvar: 2, mangalwar: 2, budhvar: 3, budhwar: 3, guruvar: 4, guruwar: 4,
  shukravar: 5, shukrawar: 5, shanivar: 6, shaniwar: 6, "रविवार": 0, "सोमवार": 1, "मंगलवार": 2, "बुधवार": 3, "गुरुवार": 4, "शुक्रवार": 5, "शनिवार": 6,
};
const DAY = new RegExp(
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
  const rest = blank(plainDigits(text), dates);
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
export function findReferences(text: string, today: Date): Found[] {
  const plain = plainDigits(text);
  const make = ({ start, end }: { start: number; end: number }): Found => ({ value: cleanReference(text.slice(start, end)), start, end, quote: text.slice(start, end) });
  const place = (m: RegExpMatchArray) => ({ start: m.index!, end: m.index! + m[0].length });

  const emails = [...plain.matchAll(EMAIL)].map(place);
  const upi = [...plain.matchAll(UPI)].map(place);
  let rest = blank(plain, [...emails, ...findAmounts(text), ...findDates(text, today), ...findTimes(text)]);
  const named = namedReferences(rest);
  rest = blank(rest, named);
  const mixed = [...rest.matchAll(MIXED)].filter((m) => !MEASURE.test(m[0]) && cleanReference(m[0]).length >= 5).map(place);
  return [...upi, ...named, ...mixed].map(make).sort((a, b) => a.start - b.start);
}

/** The reference that follows a word such as "order" or "PNR", or else the first one. */
export function mainReference(text: string, references: Found[]): Found | undefined {
  const named = /\b(?:order|ticket|complaint|booking|pnr|policy|ref|reference|number|no|id)\b(?:\s+(?:id|no|number|is|was|hai|tha))*[\s.:#*=–-]*$/i;
  const ids = references.filter((r) => !r.quote.includes("@")); // a UPI ID is listed, but it is not the main one
  return ids.find((r) => named.test(text.slice(0, r.start))) ?? ids[0];
}

/** Runs of 8 or more digits, such as phone and account numbers, also when they are split by spaces. */
export const LONG_NUMBER = /\+?\d(?:[\s().-]{0,2}\d){7,}/g;

/** Numbers with no currency word or sign, as paise. Only used to say "not sure". */
export function findPlainNumbers(text: string, today: Date): Found[] {
  const spans = [...findAmounts(text), ...findDates(text, today), ...findTimes(text), ...findReferences(text, today)];
  return [...blank(plainDigits(text), spans).matchAll(PLAIN)].map((m) => ({
    value: paise(m[0]),
    start: m.index,
    end: m.index + m[0].length,
    quote: text.slice(m.index, m.index + m[0].length),
  }));
}

/** "in 5 days", "kal" or "by the 18th": a time is given, but not a fixed date. */
export const hasOpenDate = (text: string, today: Date) =>
  RELATIVE.test(plainDigits(text)) || DAY_ONLY.test(plainDigits(text)) || findOpenDays(text, today).some((d) => !d.value.startsWith("day:"));

/** Finds one known reference even when it is written with other spaces or hyphens. */
export function findThisReference(text: string, value: string): string | null {
  const spaced = [...value].map((c) => c.replace(/[^\p{L}\p{N}]/gu, "\\$&")).join("[\\s/_.#–-]*");
  const match = new RegExp(`(?<![A-Za-z0-9])${spaced}(?![A-Za-z0-9])`, "iu").exec(plainDigits(text));
  return match ? text.slice(match.index, match.index + match[0].length) : null;
}

export function unique(found: Found[]) {
  return found.filter((f, i) => found.findIndex((g) => g.value === f.value) === i);
}
