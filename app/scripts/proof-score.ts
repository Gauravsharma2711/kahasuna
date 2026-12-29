// Scores the P6 proof test. Plan: app/proof/PLAN.md. No network and no AI here.
import { cleanReference, findAmounts, findDates, findPlainNumbers, findReferences } from "../src/engine/read";
import type { FactType, Status } from "../src/engine/types";

export const TODAY = new Date(2026, 11, 27); // the day fixed in research/src/scoring.py
export const TYPES = ["amount", "promised_date", "reference", "request"] as const;
export type KeyType = (typeof TYPES)[number];
export const SYSTEMS = ["app", "plain", "guided"] as const;
export type System = (typeof SYSTEMS)[number];

export interface KeyFact { fact_id: string; type: KeyType; quote: string; normalized: string }
/** What each one answered about one note, as saved. */
export interface Answer {
  note_id: string;
  app: { mode: string; facts: { type: FactType; quote: string; normalized: string; status: Status }[] };
  plain: { fact: string; status: "changed" | "missing" }[];
  guided: Record<KeyType, "kept" | "changed" | "missing">;
}
export type Verdict = "problem" | "fine" | "unsure" | "unchecked";
export interface Row { note_id: string; type: KeyType; quote: string; key: "kept" | "changed" | "not_found"; said: Record<System, Verdict> }

/** A fixed random order (mulberry32), so anyone can pick the same notes again. */
export function shuffled<T>(items: T[], seed: number): T[] {
  let a = seed;
  const random = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const list = [...items];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

/** `each` notes from every complaint. */
export function pickNotes<T extends { note_id: string; complaint_id: string }>(notes: T[], each: number, seed: number): T[] {
  const sorted = [...notes].sort((a, b) => (a.note_id < b.note_id ? -1 : 1));
  const ids = [...new Set(sorted.map((n) => n.complaint_id))].sort();
  return ids.flatMap((id, i) => shuffled(sorted.filter((n) => n.complaint_id === id), seed + i).slice(0, each));
}

const words = (text: string) => new Set(text.toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) ?? []);
/** A quote is about the request when it is a part of it with 2 words or more, or has at least half of its words. */
export function sameRequest(quote: string, request: string): boolean {
  const [said, asked] = [words(quote), words(request)];
  const shared = [...said].filter((w) => asked.has(w)).length;
  return shared >= 2 && (request.toLowerCase().includes(quote.trim().toLowerCase()) || shared * 2 >= asked.size);
}

/** Is this piece of text about the fact? */
export function mentions(text: string, fact: KeyFact): boolean {
  if (fact.type === "request") return sameRequest(text, fact.quote);
  if (fact.type === "reference") return cleanReference(text).includes(fact.normalized);
  const found = fact.type === "amount" ? [...findAmounts(text), ...findPlainNumbers(text, TODAY)] : findDates(text, TODAY);
  return found.some((f) => f.value === fact.normalized);
}

const values = (text: string) => [...findAmounts(text), ...findDates(text, TODAY), ...findReferences(text, TODAY)].map((f) => f.value);

export function scoreNote(answer: Answer, note: string, facts: KeyFact[], key: Map<string, Row["key"]>): Row[] {
  const inNote = new Set(values(note));
  const lost = (f: KeyFact) => key.get(`${answer.note_id} ${f.fact_id}`) !== "kept";
  return facts.map((fact) => {
    const kind = (type: FactType) => (type === "date" ? "promised_date" : type);
    const checked = answer.app.facts.find((f) => kind(f.type) === fact.type && (fact.type === "request" ? sameRequest(f.quote, fact.quote) : f.normalized === fact.normalized));
    const app: Verdict = !checked ? "unchecked" : checked.status === "kept" ? "fine" : checked.status === "not_sure" ? "unsure" : "problem";
    // One line of Gemini's list can name several facts. If one of them is really not in the note, the line is not a false alarm for the others.
    const lines = answer.plain.filter((p) => mentions(p.fact, fact));
    const excused = (line: string) => facts.some((other) => other !== fact && lost(other) && mentions(line, other)) || values(line).some((v) => v !== fact.normalized && !inNote.has(v));
    const blamed = lines.filter((p) => lost(fact) || !excused(p.fact));
    return {
      note_id: answer.note_id, type: fact.type, quote: fact.quote, key: key.get(`${answer.note_id} ${fact.fact_id}`)!,
      said: { app, plain: blamed.length ? "problem" : "fine", guided: answer.guided[fact.type] === "kept" ? "fine" : "problem" },
    };
  });
}

/** Counts for one group of facts. */
export function tally(rows: Row[], system: System) {
  const lost = rows.filter((r) => r.key !== "kept");
  const kept = rows.filter((r) => r.key === "kept");
  const count = (list: Row[], verdict: Verdict) => list.filter((r) => r.said[system] === verdict).length;
  return {
    lost: lost.length, caught: count(lost, "problem"), lost_unsure: count(lost, "unsure"), lost_unchecked: count(lost, "unchecked"),
    kept: kept.length, false_alarms: count(kept, "problem"), kept_unsure: count(kept, "unsure"), kept_unchecked: count(kept, "unchecked"),
  };
}

export function summary(rows: Row[]) {
  const notes = [...new Set(rows.map((r) => r.note_id))];
  const right = (r: Row, s: System) => r.said[s] === (r.key === "kept" ? "fine" : "problem");
  const each = <T>(f: (s: System) => T) => Object.fromEntries(SYSTEMS.map((s) => [s, f(s)])) as Record<System, T>;
  const part = (list: Row[]) => each((s) => tally(list, s));
  return {
    notes: notes.length, facts: rows.length,
    all: part(rows),
    amounts_dates_references: part(rows.filter((r) => r.type !== "request")),
    by_type: Object.fromEntries(TYPES.map((t) => [t, part(rows.filter((r) => r.type === t))])),
    notes_with_all_four_right: each((s) => notes.filter((n) => rows.filter((r) => r.note_id === n).every((r) => right(r, s))).length),
    app_right_plain_wrong: rows.filter((r) => right(r, "app") && !right(r, "plain")).length,
    plain_right_app_wrong: rows.filter((r) => right(r, "plain") && !right(r, "app")).length,
    app_right_guided_wrong: rows.filter((r) => right(r, "app") && !right(r, "guided")).length,
    guided_right_app_wrong: rows.filter((r) => right(r, "guided") && !right(r, "app")).length,
  };
}
