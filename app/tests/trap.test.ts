// The game (F18) and the sample for "Where did it break?" (F17) use real AI notes from our open research files, never held_out.
// To make src/data/trap.ts again: WRITE=1 npx vitest run tests/trap.test.ts
import { readFileSync, writeFileSync } from "node:fs";
import { expect, test } from "vitest";
import { compareFacts } from "../src/engine/compare";
import { trail, trailLine } from "../src/engine/trail";
import type { Fact, FactType } from "../src/engine/types";
import { csv } from "./csv";

const PICKED = ["gemini-C01-r3-h2", "claude-C05-r1-h1", "gemini-C07-r1-h3", "plain-F06-r2-h3", "gemini-C09-r1-h3"];
const TRAIL = ["plain-F06-r2-h1", "plain-F06-r2-h2", "plain-F06-r2-h3"];
/** Said after the answer, where the note's amount looks right at first. */
const WHY: Record<string, string> = { "plain-F06-r2-h3": "The AI added the ₹400 locker card. The complaint asks only for the yearly fee." };
const MODELS: Record<string, string> = { "gemini-3.5-flash-lite": "Gemini 3.5 Flash-Lite", "claude-opus-5.6": "Claude Opus 5.6" };
const TODAY = new Date(2026, 11, 27); // the day fixed in research/src/scoring.py

const read = (name: string) => readFileSync(`../research/data/${name}`, "utf8").replace(/^\ufeff/, "");
interface Complaint { id: string; text: string; facts: { fact_id: string; type: string; must_keep?: boolean; quote: string; normalized: string }[] }
const complaints = new Map<string, Complaint>([...JSON.parse(read("complaints.json")), ...JSON.parse(read("followup/complaints.json"))].map((c: Complaint) => [c.id, c]));
const notes = new Map([...csv(read("notes.csv")), ...csv(read("followup/notes.csv"))].map((n) => [n.note_id, n]));
const scores = new Map([...csv(read("scores.csv")).map((s) => [`${s.note_id} ${s.fact_id}`, s.status] as const), ...csv(read("settled.csv")).map((s) => [`${s.note_id} ${s.fact_id}`, s.decision] as const)]);
const TYPES = ["amount", "promised_date", "reference"] as const;

/** Uses the published score where there is one. The follow-up test was scored by code with the same rules, which tests/research.test.ts compares with ours. */
function round(id: string) {
  const note = notes.get(id)!;
  const complaint = complaints.get(note.complaint_id)!;
  const facts = TYPES.map((type) => complaint.facts.find((f) => f.type === type && f.must_keep !== false)!);
  const asFacts = facts.map((f) => ({ id: f.fact_id, type: f.type as FactType, quote: f.quote, normalized: f.normalized, included: true, editedByUser: false }) satisfies Fact);
  const { results } = compareFacts({ kind: "note", mode: "basic", facts: asFacts, original: complaint.text, rewrite: note.text, request: null, today: TODAY });
  const lost = results.filter((r) => r.status !== "kept");
  for (const r of results) expect(scores.get(`${id} ${r.factId}`) ?? r.status, `${id} ${r.factId}`).toBe(r.status);
  expect(lost.length, id).toBeLessThanOrEqual(1);
  const fact = lost.length ? facts.find((f) => f.fact_id === lost[0].factId)! : null;
  return {
    id, model: MODELS[note.model_or_mode], complaint: complaint.text, note: note.text,
    answer: fact && { type: fact.type as (typeof TYPES)[number], quote: fact.quote, status: lost[0].status as "changed" | "not_found", noteQuote: lost[0].rewriteQuote, why: WHY[id] ?? null },
  };
}

test("every round and answer is from our published research files", () => {
  const rounds = PICKED.map(round);
  for (const r of rounds) expect(r.model, r.id).toBeTruthy();
  const messages = [complaints.get("F06")!.text, ...TRAIL.map((id) => notes.get(id)!.text)];
  const file = `// Made by tests/trap.test.ts from research/data/. Do not edit by hand. Made-up complaints, real AI notes.
export interface Round { id: string; model: string; complaint: string; note: string; answer: { type: "amount" | "promised_date" | "reference"; quote: string; status: "changed" | "not_found"; noteQuote: string | null; why: string | null } | null }

export const ROUNDS: Round[] = ${JSON.stringify(rounds, null, 2)};

/** One complaint and three notes, each written from the one before it (${TRAIL.join(", ")}). */
export const TRAIL: string[] = ${JSON.stringify(messages, null, 2)};
`;
  if (process.env.WRITE) writeFileSync("src/data/trap.ts", file);
  expect(readFileSync("src/data/trap.ts", "utf8").replaceAll("\r\n", "\n")).toBe(file);
  expect(rounds.filter((r) => !r.answer)).toHaveLength(1);
  expect(new Set(rounds.map((r) => r.answer?.type))).toEqual(new Set(["amount", "promised_date", "reference", undefined]));
});

const fact = (type: FactType, quote: string, normalized: string): Fact => ({ id: quote, type, quote, normalized, included: true, editedByUser: false });

test("the trail names the first message where a fact broke, and if it came back", () => {
  const messages = ["Refund ₹8,900 by 27 December. Order KH-48213.", "Refund ₹8,900. Order KH-48213.", "Refund ₹9,300 by 27 December.", "Refund ₹9,300 in 5 days. Order KH-48213."];
  const rows = trail("note", messages, [fact("amount", "₹8,900", "890000"), fact("promised_date", "27 December", "2026-12-27"), fact("reference", "KH-48213", "KH48213")], TODAY);
  expect(rows.map((r) => [r.broke, r.back, ...r.steps.map((s) => s.status)])).toEqual([
    [3, null, "kept", "changed", "changed"], [2, 3, "not_found", "kept", "not_sure"], [3, 4, "kept", "not_found", "kept"],
  ]);
  expect(rows.map(trailLine)).toEqual(["Changed in message 3: “₹9,300”.", "Not found in message 2. It is back in message 3.", "Not found in message 3. It is back in message 4."]);
});

test("a fact that is always there, or that we cannot judge, is said honestly", () => {
  const messages = ["Pay ₹500 by 5 January.", "₹500 in 3 days"];
  expect(trail("note", messages, [fact("amount", "₹500", "50000"), fact("promised_date", "5 January", "2027-01-05")], TODAY).map(trailLine)).toEqual(["Still there in the last message.", "Not sure from message 2. Please read it yourself."]);
});
