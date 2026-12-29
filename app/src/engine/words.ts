// Numbers written in words: "five thousand", "sade teen hazaar", "1 lakh 25 hazaar". English, Hinglish and Hindi.

// Latin and Indian letters, marks and digits, without the Hindi full stop. "Any letter in any language" (\p{L}) makes the first check much slower.
const LETTERS = "A-Za-z\\u00c0-\\u00d6\\u00d8-\\u00f6\\u00f8-\\u024f\\u0900-\\u0963\\u0966-\\u0dff";

/** Builds a pattern in which \p{L}, \p{M} and \p{N}, inside [ ], mean only those letters and digits. */
export const pattern = (source: string | RegExp, flags = typeof source === "string" ? "" : source.flags) =>
  new RegExp((typeof source === "string" ? source : source.source).replaceAll("\\p{L}", LETTERS).replaceAll("\\p{M}", "").replaceAll("\\p{N}", "0-9"), flags.replace("u", ""));

const list = (words: string, from: number, step = 1) => Object.fromEntries(words.split(" ").map((w, i) => [w, from + i * step]));

export const NUMBERS: Record<string, number> = {
  ...list("one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen", 1),
  ...list("twenty thirty forty fifty sixty seventy eighty ninety", 20, 10), fourty: 40,
  ...list("ek do teen char paanch chhe saat aath nau das gyarah barah terah chaudah pandrah solah satrah atharah unnis bees", 1),
  chaar: 4, panch: 5, pach: 5, che: 6, chah: 6, chhah: 6, aat: 8, dus: 10, pachees: 25, pachis: 25, tees: 30, chalis: 40, chalees: 40, pachas: 50, pachaas: 50, sattar: 70, assi: 80, nabbe: 90,
  ...list("एक दो तीन चार पांच छह सात आठ नौ दस", 1), "पाँच": 5, "छः": 6, "बीस": 20, "पच्चीस": 25, "तीस": 30, "चालीस": 40, "पचास": 50,
  dedh: 1.5, dhai: 2.5, adhai: 2.5, "डे\u095d": 1.5, "डेढ\u093c": 1.5, "ढाई": 2.5,
};
/** Added to the number that follows: "sade teen" is 3.5. */
export const PARTS: Record<string, number> = {
  sade: 0.5, saade: 0.5, sadhe: 0.5, saadhe: 0.5, sava: 0.25, sawa: 0.25, paune: -0.25, "सा\u095dे": 0.5, "साढ\u093cे": 0.5, "साढे": 0.5, "सवा": 0.25, "पौने": -0.25,
};
const HUNDREDS = new Set(["hundred", "sau", "सौ"]);
const BIG: Record<string, number> = {
  thousand: 1e3, thousands: 1e3, hazaar: 1e3, hazar: 1e3, hajar: 1e3, "ह\u095bार": 1e3, "हज\u093cार": 1e3, "हजार": 1e3, lakh: 1e5, lakhs: 1e5, lac: 1e5, lacs: 1e5, "लाख": 1e5,
  million: 1e6, millions: 1e6, crore: 1e7, crores: 1e7, "करो\u095c": 1e7, "करोड\u093c": 1e7,
};

const W = "[\\p{L}\\p{M}\\p{N}_]";
export const oneOf = (words: Iterable<string>) => [...words].sort((a, b) => b.length - a.length).join("|");
const TOKEN = pattern(
  `(?<!${W})(?:${oneOf([...Object.keys(NUMBERS), ...Object.keys(PARTS), ...HUNDREDS, ...Object.keys(BIG)])})(?!${W})` +
    `|(?<![\\p{L}\\p{M}\\p{N}_,/-]|\\d\\.)\\d[\\d,]*(?:\\.\\d+)?(?!${W})`,
  "giu",
);
const GAP = /^(?:[\s-]+|,\s+)$/;
const GAP_AND = /^,?\s+(?:and|aur|और)\s+$/i; // only in front of a word, so "2 thousand and 500 rupees" stays apart

export interface Worded { start: number; end: number; value: number; digits: boolean; large: boolean }

/** Numbers of at least one word. A lone number in digits is left to the other rules. */
export function findWorded(plain: string): Worded[] {
  const tokens = [...plain.matchAll(TOKEN)];
  const found: Worded[] = [];
  for (let i = 0; i < tokens.length; ) {
    const start = tokens[i].index;
    let end = start;
    let total = 0; // finished groups: "two lakh"
    let group: number | null = null; // the group being read: "nine hundred ninety"
    let part = 0;
    let room = Infinity; // the next number must be smaller than this
    let top = Infinity; // the next big word must be smaller than this
    let digits = false;
    let words = false;
    let large = false;
    let j = i;
    for (; j < tokens.length; j++) {
      const word = tokens[j][0].toLowerCase();
      const isDigits = /^\d/.test(word);
      const gap = plain.slice(end, tokens[j].index);
      if (j > i && !GAP.test(gap) && (isDigits || !GAP_AND.test(gap))) break;
      const n = isDigits ? Number(word.replace(/,/g, "")) : NUMBERS[word];
      if (PARTS[word]) {
        if (group !== null || part) break;
        part = PARTS[word];
      } else if (n !== undefined) {
        if (n >= room) break;
        group = (group ?? 0) + n + part;
        part = 0;
        room = !isDigits && n >= 20 && n < 100 && n % 10 === 0 ? 10 : 0;
      } else if (HUNDREDS.has(word)) {
        if ((group ?? 1) >= 100) break;
        group = (group ?? 1 + part) * 100;
        part = 0;
        room = 100;
        large = true;
      } else {
        const size = BIG[word];
        if (size >= top) break;
        total += (group ?? 1 + part) * size;
        group = null;
        part = 0;
        room = top = size;
        large = true;
      }
      digits ||= isDigits;
      words ||= !isDigits;
      end = tokens[j].index + tokens[j][0].length;
    }
    const cut = /[\d.,]\s?$/.test(plain.slice(0, start)) && !/^\d/.test(tokens[i][0]); // "v1.5 lakh": the number was not read
    if (words && !part && !cut) found.push({ start, end, value: total + (group ?? 0), digits, large });
    i = Math.max(j, i + 1);
  }
  return found;
}
