// The engine against our open research files. research/data/held_out/ is never read here (it is for P6).
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { compareFacts } from "../src/engine/compare";
import { chooseFacts } from "../src/engine/facts";
import type { Fact } from "../src/engine/types";
import { csv } from "./csv";

const TODAY = new Date(2026, 11, 27); // the day fixed in research/src/scoring.py
const read = (name: string) => readFileSync(new URL(`../../research/data/${name}`, import.meta.url), "utf8").replace(/^\ufeff/, "");

interface ResearchFact { fact_id: string; type: string; must_keep?: boolean; quote: string; normalized: string }
interface Complaint { id: string; text: string; facts: ResearchFact[] }
const first: Complaint[] = JSON.parse(read("complaints.json"));
const followUp: Complaint[] = JSON.parse(read("followup/complaints.json"));
const main = (c: Complaint, type: string) => c.facts.find((f) => f.type === type && f.must_keep !== false)!;

test("without AI, the facts of 25 made-up complaints are found", () => {
  const right = { amount: 0, promised_date: 0, reference: 0, request: 0 };
  for (const c of [...first, ...followUp]) {
    const facts = chooseFacts("complaint", c.text, null, TODAY);
    for (const fact of facts) expect(c.text).toContain(fact.quote);
    for (const type of ["amount", "promised_date", "reference"] as const)
      if (facts.find((f) => f.type === type)?.normalized === main(c, type).normalized) right[type]++;
    const request = facts.find((f) => f.type === "request")?.quote ?? "";
    const wanted = main(c, "request").quote.replace(/^Please /, "");
    if (request.includes(wanted) || wanted.includes(request)) right.request++;
  }
  // C07 is the one wrong amount: the advance is larger than the wrong charge. The user corrects it.
  expect(right).toEqual({ amount: 24, promised_date: 25, reference: 25, request: 25 });
});

test("amounts, dates and references get the same result as in our research", () => {
  const notes = new Map(csv(read("notes.csv")).map((n) => [n.note_id, n.text]));
  const complaints = new Map(first.map((c) => [c.id, c]));
  const different: string[] = [];
  let compared = 0;
  for (const score of csv(read("scores.csv")).filter((s) => s.scored_by === "code")) {
    const complaint = complaints.get(score.fact_id.slice(0, 3))!;
    const { type, quote, normalized } = complaint.facts.find((f) => f.fact_id === score.fact_id)!;
    const fact = { id: score.fact_id, type, quote, normalized, included: true, editedByUser: false } as Fact;
    const { results } = compareFacts({ kind: "note", mode: "basic", facts: [fact], original: complaint.text, rewrite: notes.get(score.note_id)!, request: null, today: TODAY });
    compared++;
    if (results[0].status !== score.status) different.push(`${score.note_id} ${score.fact_id}: research ${score.status}, app ${results[0].status}`);
  }
  expect(compared).toBeGreaterThan(400);
  expect(different).toEqual([]);
});
