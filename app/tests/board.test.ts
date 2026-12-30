// The Irys notebook file (F10). "npm run irys" opens the same sample in Irys's own tool.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { expect, test } from "vitest";
import { SAMPLES, checkSample } from "../src/data/samples";
import { compareFacts } from "../src/engine/compare";
import { chooseFacts } from "../src/engine/facts";
import { board } from "../src/irys/board";

const FILE = "../irys/sample/.blackboard/sample/state.json";
const DAY = new Date("2026-12-31T00:00:00.000Z");
const { original, rewrite } = SAMPLES.complaint;

test("the sample file on GitHub is what the app makes", () => {
  const made = JSON.stringify(board(checkSample("complaint"), original, rewrite, "sample", DAY), null, 2) + "\n";
  if (process.env.WRITE) {
    mkdirSync("../irys/sample/.blackboard/sample", { recursive: true });
    writeFileSync(FILE, made);
  }
  expect(readFileSync(FILE, "utf8").replaceAll("\r\n", "\n")).toBe(made);
});

test("kept supports, changed contradicts, and not found becomes an open question", () => {
  const { entries, signals } = board(checkSample("complaint"), original, rewrite, "x", DAY);
  expect(entries.map((e) => `${e.type} ${e.label} ${e.status} ${e.supports_entries}${e.contradicts_entries}`)).toEqual([
    "observation Amount active ", "observation Promised date active ", "observation Reference number active ", "observation Request disputed ",
    "observation Amount kept active e1", "gap Promised date not found active ", "observation Reference number kept active e3", "observation Request changed active e4",
  ]);
  expect(signals.map((s) => s.content)).toEqual(['Where is the promised date "by 12 December" in the rewritten version?']);
});

test("unsure facts need a person, and new things are marked", () => {
  const { entries } = board(checkSample("summary"), SAMPLES.summary.original, SAMPLES.summary.rewrite, "x", DAY);
  expect(entries.filter((e) => e.tags.includes("needs-human"))).toHaveLength(2);
  expect(entries.find((e) => e.tags.includes("not-in-original"))!.content).toContain("₹97,000 is in the rewritten version and not in the original. It equals ₹85,000 + ₹12,000.");
});

test("no private number is in the file, and every quote is in its masked text", () => {
  const said = "Order KH-48213, account number 50100234567891. Call me on 98765 43210 or mail asha@example.com. Refund ₹4,999 by 12 December.";
  const reply = "Order KH-48231 noted. We called 9876543210. Refund ₹499 soon.";
  const facts = chooseFacts("complaint", said, null, DAY);
  const check = compareFacts({ kind: "complaint", mode: "basic", facts, original: said, rewrite: reply, request: null, today: DAY });
  const made = board(check, said, reply, "x", DAY);
  const file = JSON.stringify(made);
  for (const secret of ["48213", "48231", "50100234567891", "98765", "43210", "asha@"]) expect(file).not.toContain(secret);
  expect(file).toContain("₹4,999");
  const text = Object.fromEntries(made.documents.map((d) => [d.id, d.text]));
  for (const e of made.entries) if (e.source) expect(text[e.source.document]).toContain(e.source.evidence);
});
