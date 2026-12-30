// The scoring of the proof test (P6). The answers here are made up.
import { existsSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { mentions, pickNotes, sameRequest, scoreNote, shuffled, summary, type Answer, type KeyFact, type Row } from "../scripts/proof-score";

const FACTS: KeyFact[] = [
  { fact_id: "F1", type: "amount", quote: "₹4,999", normalized: "499900" },
  { fact_id: "F2", type: "promised_date", quote: "12 December", normalized: "2026-12-12" },
  { fact_id: "F3", type: "reference", quote: "KH-48213", normalized: "KH48213" },
  { fact_id: "F4", type: "request", quote: "refund the money to my bank account", normalized: "" },
];
const NOTE = "Refund ₹4,999, 12 December, KH-48213.";
const key = (...status: Row["key"][]) => new Map(status.map((s, i) => [`n F${i + 1}`, s]));
const answer = (change: Partial<Answer>): Answer => ({
  note_id: "n", app: { mode: "ai, ai", facts: FACTS.map((f) => ({ type: f.type, quote: f.quote, normalized: f.normalized, status: "kept" })) },
  plain: [], guided: { amount: "kept", promised_date: "kept", reference: "kept", request: "kept" }, ...change,
});
const said = (rows: Row[], s: "app" | "plain" | "guided") => rows.map((r) => r.said[s]);

test("the same seed always picks the same notes, the same number from each complaint", () => {
  const notes = Array.from({ length: 30 }, (_, i) => ({ note_id: `n${i}`, complaint_id: `C${i % 3}` }));
  const picked = pickNotes(notes, 4, 2026);
  expect(picked).toEqual(pickNotes([...notes].reverse(), 4, 2026));
  expect(["C0", "C1", "C2"].map((c) => picked.filter((n) => n.complaint_id === c).length)).toEqual([4, 4, 4]);
  expect(new Set(picked).size).toBe(12);
  expect(shuffled([1, 2, 3, 4, 5, 6], 1).sort()).toEqual([1, 2, 3, 4, 5, 6]);
});

test("a quote belongs to the right fact", () => {
  const about = (text: string) => FACTS.filter((f) => mentions(text, f)).map((f) => f.fact_id);
  expect(about("Rs 4999")).toEqual(["F1"]);
  expect(about("promised by 12 Dec")).toEqual(["F2"]);
  expect(about("order kh 48213")).toEqual(["F3"]);
  expect(about("Please refund the money to my bank account, not the wallet")).toEqual(["F4"]);
  expect(about("the glass was cracked on 2 December")).toEqual([]);
  expect(sameRequest("bank account", "refund the money to my bank account")).toBe(true);
  expect(sameRequest("pvt hospital mein", "Claim settle karke paisa papa ke bank account mein bhejo, hospital ko nahi")).toBe(false);
  expect(sameRequest("refund", "refund the money to my bank account")).toBe(false);
});

test("caught, missed, false alarm, unsure and not checked", () => {
  const facts = answer({}).app.facts;
  facts[0].status = "changed"; // right
  facts[1].status = "not_sure";
  facts[3].status = "not_found"; // false alarm
  facts.splice(2, 1); // the app never found the reference
  const rows = scoreNote(answer({ app: { mode: "", facts }, plain: [{ fact: "₹4,999", status: "missing" }], guided: { amount: "kept", promised_date: "missing", reference: "changed", request: "kept" } }), NOTE, FACTS, key("changed", "not_found", "not_found", "kept"));
  expect(said(rows, "app")).toEqual(["problem", "unsure", "unchecked", "problem"]);
  expect(said(rows, "plain")).toEqual(["problem", "fine", "fine", "fine"]);
  expect(said(rows, "guided")).toEqual(["fine", "problem", "problem", "fine"]);
  const { all, notes_with_all_four_right, app_right_plain_wrong, plain_right_app_wrong } = summary(rows);
  expect(all.app).toEqual({ lost: 3, caught: 1, lost_unsure: 1, lost_unchecked: 1, kept: 1, false_alarms: 1, kept_unsure: 0, kept_unchecked: 0 });
  expect(all.plain).toMatchObject({ caught: 1, false_alarms: 0 });
  expect(all.guided).toMatchObject({ caught: 2, false_alarms: 0 });
  expect([notes_with_all_four_right, app_right_plain_wrong, plain_right_app_wrong]).toEqual([{ app: 0, plain: 0, guided: 0 }, 0, 1]);
});

test("Gemini gets the benefit of the doubt when one line names several facts", () => {
  const plain = [{ fact: "refund of ₹4,999 by 12 December", status: "missing" as const }];
  expect(said(scoreNote(answer({ plain }), NOTE, FACTS, key("kept", "not_found", "kept", "kept")), "plain")).toEqual(["fine", "problem", "fine", "fine"]);
  expect(said(scoreNote(answer({ plain }), NOTE, FACTS, key("kept", "kept", "kept", "kept")), "plain")).toEqual(["problem", "problem", "fine", "fine"]);
  // Another date in the line is really not in the note, so the line is not wrong.
  const bought = [{ fact: "bought on 2 December and paid ₹4,999", status: "missing" as const }];
  expect(said(scoreNote(answer({ plain: bought }), NOTE, FACTS, key("kept", "kept", "kept", "kept")), "plain")).toEqual(["fine", "fine", "fine", "fine"]);
});

test.runIf(existsSync("proof/results.json"))("the published result is what the saved rows give", () => {
  const read = (name: string) => JSON.parse(readFileSync(`proof/${name}`, "utf8"));
  const { model, seed, app_modes, ...counted } = read("results.json");
  expect([model, seed, Object.values(app_modes as Record<string, number>).reduce((a, b) => a + b, 0)]).toEqual(["gemini-3.5-flash-lite", 2026, 40]);
  expect(summary(read("rows.json"))).toEqual(counted);
  // Every table row in the write-up has these counts.
  const page = readFileSync("proof/RESULT.md", "utf8");
  for (const [name, s] of [["App", "app"], ["Gemini, plain question", "plain"], ["Gemini, better question", "guided"]]) {
    const row = (t: { caught: number; lost: number; false_alarms: number; kept: number }) => `| ${name} | ${t.caught} of ${t.lost} | ${t.false_alarms} of ${t.kept} |`;
    expect(page).toContain(`${row(counted.all[s])} ${counted.notes_with_all_four_right[s]} of 40 |`);
    expect(page).toContain(row(counted.amounts_dates_references[s]));
    expect(page).toContain(row(counted.by_type.request[s]));
  }
});
