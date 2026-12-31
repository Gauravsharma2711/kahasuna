import captions from "./captions.json";
/** The tested sentence, each word with the moment it is said. */
const lines = captions.filter((l) => /^“Keep|^reference number and request/.test(l.map((w) => w.w).join(" ")));
export const SENTENCE_WORDS: [string, number][] = lines.flat().map((w) => [w.w, w.s]);
if (SENTENCE_WORDS.map(([w]) => w).join(" ") !== "“Keep every amount, date, reference number and request.”") throw new Error("The tested sentence is not exact.");
