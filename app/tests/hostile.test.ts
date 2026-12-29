// Text made to be slow or strange. Nothing may crash, and nothing may hang the page.
import { expect, test } from "vitest";
import { compareFacts } from "../src/engine/compare";
import { chooseFacts } from "../src/engine/facts";
import { mask } from "../src/engine/mask";
import { compareRequestByRules } from "../src/engine/request";
import { KINDS } from "../src/engine/types";

const PIECES = ["1", "9 ", "1,", "1.", "₹", "₹1 ", "a", "A1", "A-", "A_1-", "@", "a@", "a.", "+91 ", "0-", "(", "/", "1/", "12/12/", "\n", " ", "\t", "Rs. ", "lakh ", "one ", "hundred ", "by ", "by 12 ", "12 December ", "kal ", "tak ", "please refund ", "।", "₹१,", "मेरा ", "😀", "<b>", "{}", "\\", "\u0000", "\u200b", "order no ", "6 am ", "6:", "baje ", "to ", "1-2-", "1e", "_", "<script>alert(1)</script>"];
const today = new Date(2026, 11, 30);

test.each(KINDS)("3,000 characters of the same piece are read quickly as a %s", (kind) => {
  for (const piece of PIECES) for (const end of ["", "x", "1", "refund"]) {
    const text = piece.repeat(3000).slice(0, 3000 - end.length) + end;
    const start = performance.now();
    mask(text, new Map());
    const facts = chooseFacts(kind, text, null, today).map((f) => ({ ...f, included: true }));
    const { results, keptCount, totalCount } = compareFacts({ kind, mode: "basic", facts, original: text, rewrite: text, request: compareRequestByRules("refund the money", text), today });
    expect(performance.now() - start, JSON.stringify(piece) + end).toBeLessThan(1000); // about 40 ms on our computer
    expect(results).toHaveLength(totalCount);
    expect(keptCount).toBeLessThanOrEqual(totalCount);
    for (const f of facts) expect(text).toContain(f.quote);
  }
});
