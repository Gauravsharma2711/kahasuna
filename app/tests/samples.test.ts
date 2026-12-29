import { expect, test } from "vitest";
import { checkSample, SAMPLES } from "../src/data/samples";
import { headline } from "../src/engine/compare";
import { KINDS } from "../src/engine/types";

// Different days, because a date without a year depends on today.
const days = [new Date(2026, 11, 29), new Date(2027, 0, 1), new Date(2027, 6, 15)];

test.each(KINDS)("the %s sample gives the saved result with no AI", (kind) => {
  const sample = SAMPLES[kind];
  for (const today of days) {
    const result = checkSample(kind, today);
    expect(result.results.map((r, i) => [result.facts[i].type, result.facts[i].quote, r.status, r.rewriteQuote])).toEqual(sample.expected);
    expect(result.added.map(({ quote, sumOf }) => ({ quote, sumOf }))).toEqual(sample.added);
    expect(headline(kind, result.keptCount, result.totalCount)).toBe(sample.headline);
  }
  for (const [, quote, , found] of sample.expected) {
    expect(sample.original).toContain(quote);
    if (found) expect(sample.rewrite).toContain(found);
  }
});
