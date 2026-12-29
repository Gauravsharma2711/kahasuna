// The P6 proof test: our app against asking Gemini directly. Plan: app/proof/PLAN.md.
//   npm run proof          asks for every missing answer, about 10 minutes and 125 free requests, then scores
//   PILOT=1 npm run proof  tries the script on 10 notes that are not part of the test, and saves outside the repo
// Safe to stop and start again. A saved answer is never asked again.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { expect, test, vi } from "vitest";
import { z } from "zod";
import { checkRewrite, findFacts, forgetAi } from "../src/ai/client";
import { resetLimits } from "../src/ai/limit";
import { handleFacts, handleRequestCheck } from "../src/ai/routes";
import { readSettings } from "../src/settings";
import { csv } from "../tests/csv";
import { SYSTEMS, TODAY, pickNotes, scoreNote, summary, type Answer, type KeyFact, type Row } from "./proof-score";

if (existsSync("../.env")) process.loadEnvFile("../.env");
const PILOT = !!process.env.PILOT;
const DATA = PILOT ? "../research/data" : "../research/data/held_out";
const OUT = PILOT ? `${tmpdir()}/kahasuna-pilot` : "proof";
const [EACH, SEED] = PILOT ? [2, 1] : [8, 2026];
const MODEL = "gemini-3.5-flash-lite"; // fixed by the plan
const GAP = 4300; // the free limit is 15 requests a minute

const read = (name: string) => readFileSync(`${DATA}/${name}`, "utf8").replace(/^\ufeff/, "");
const pause = (ms: number) => new Promise((done) => setTimeout(done, ms));
const save = (name: string, value: unknown) => writeFileSync(`${OUT}/${name}`, typeof value === "string" ? value : JSON.stringify(value, null, 1) + "\n");

const PLAIN = "Here is a customer's complaint and a support note about it. Which facts from the complaint changed or are missing in the note?";
const GUIDED = `Here is a customer's complaint and a support note about it. Check four facts from the complaint: the main amount of money, the date the company promised, the reference number, and what the customer asks for. For each one, say if the note kept it, changed it, or if it is missing.`;
const both = (complaint: string, note: string) => `\n\nComplaint:\n${complaint}\n\nNote:\n${note}`;
const plainAnswer = z.array(z.object({ fact: z.string().describe("one single fact, in the exact words of the complaint"), status: z.enum(["changed", "missing"]) }));
const one = z.enum(["kept", "changed", "missing"]);
const guidedAnswer = z.object({ amount: one, promised_date: one, reference: one, request: one });

const real = globalThis.fetch;
let next = 0;
let calls = 0;
let dayOver = false; // the free limit of 500 requests a day is used up
/** Then nobody can answer. That is a technical error, so nothing is saved and the run stops until the next day. */
const stopIfDayOver = () => {
  if (dayOver) throw new Error("Gemini's free daily limit is used up. Run this again after it resets. Saved answers stay.");
};
async function google(url: string, init: RequestInit) {
  const response = await real(url, init);
  if (response.status === 429 && /PerDay/i.test(await response.clone().text())) dayOver = true;
  return response;
}
/** Lets every request finish, so no answer is lost, and only then reports an error. */
async function all(jobs: unknown[]) {
  const failed = (await Promise.allSettled(jobs)).find((job) => job.status === "rejected");
  if (failed) throw failed.reason;
}
/** Waits for the next free moment, so we stay inside the free limit. It is called before the clock of a request starts. */
async function turn() {
  const at = Math.max(Date.now(), next);
  next = at + GAP;
  calls++;
  await pause(at - Date.now());
  stopIfDayOver();
}
async function askDirectly<T>(prompt: string, schema: z.ZodType<T>): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    await turn();
    try {
      const response = await google(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": readSettings().geminiKey! },
        // Default settings, as when a person asks. The fixed answer form lets code score it.
        body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: prompt }] }], generationConfig: { responseMimeType: "application/json", responseJsonSchema: z.toJSONSchema(schema) } }),
        signal: AbortSignal.timeout(60_000),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const parts: { text?: string; thought?: boolean }[] = (await response.json()).candidates[0].content.parts;
      return schema.parse(JSON.parse(parts.filter((p) => !p.thought).map((p) => p.text ?? "").join("")));
    } catch (error) {
      if (dayOver || attempt === 4) throw error;
      console.log("technical error, trying again:", (error as Error).message.slice(0, 80));
      await pause(30_000);
    }
  }
}

type Found = Awaited<ReturnType<typeof findFacts>>;
const saved: Record<string, Found> = existsSync(`${OUT}/facts.json`) ? JSON.parse(readFileSync(`${OUT}/facts.json`, "utf8")) : {};
const known = new Map(Object.entries(saved).map(([id, found]) => [id, Promise.resolve(found)]));
/** The facts the app finds in a complaint. Found once and used for all its notes. If the AI is slow or busy, one more try. */
const factsOf = (id: string, complaint: string) => {
  if (!known.has(id)) known.set(id, (async () => {
    for (let attempt = 1; ; attempt++) {
      await turn();
      const found = await findFacts("note", complaint, true, TODAY);
      if (found.mode !== "ai") stopIfDayOver();
      if (found.mode === "ai" || attempt === 2) {
        saved[id] = found;
        save("facts.json", saved);
        return found;
      }
      forgetAi();
      await pause(30_000);
    }
  })());
  return known.get(id)!;
};

/** The app as a visitor gets it, with nobody correcting the facts. */
async function askApp(id: string, complaint: string, note: string): Promise<Answer["app"]> {
  const found = await factsOf(id, complaint);
  const byId = new Map(found.facts.map((f) => [f.id, f]));
  for (let attempt = 1; ; attempt++) {
    await turn();
    const { mode, results } = await checkRewrite("note", complaint, note, found.facts, true, TODAY);
    if (mode !== "ai") stopIfDayOver();
    if (mode === "ai" || attempt === 2)
      return { mode: `${found.mode}, ${mode}`, facts: results.map((r) => { const f = byId.get(r.factId)!; return { type: f.type, quote: f.quote, normalized: f.normalized, status: r.status }; }) };
    forgetAi();
    await pause(30_000);
  }
}

test("proof", async () => {
  mkdirSync(OUT, { recursive: true });
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    if (url.includes("/rpc/")) return Response.json(0); // the pace here already keeps the limit
    if (!url.startsWith("/api/")) return google(url, init);
    resetLimits();
    const request = new Request("http://localhost" + url, { method: "POST", body: String(init.body), headers: { "Content-Type": "application/json" } });
    return url === "/api/facts" ? handleFacts(request) : handleRequestCheck(request);
  });

  const complaints = new Map<string, { text: string; facts: (KeyFact & { must_keep: boolean })[] }>(JSON.parse(read("complaints.json")).map((c: { id: string }) => [c.id, c]));
  const notes = pickNotes(csv(read("notes.csv")) as { note_id: string; complaint_id: string; text: string }[], EACH, SEED);
  save("picked.json", notes.map((n) => n.note_id));

  const answers: Record<string, Partial<Answer>> = existsSync(`${OUT}/answers.json`) ? JSON.parse(readFileSync(`${OUT}/answers.json`, "utf8")) : {};
  const waiting = [...notes];
  const work = async () => {
    for (let note = waiting.shift(); note; note = waiting.shift()) {
      const complaint = complaints.get(note.complaint_id)!.text;
      const answer = (answers[note.note_id] ??= { note_id: note.note_id });
      const keep = (part: Partial<Answer>) => { Object.assign(answer, part); save("answers.json", answers); };
      await all([
        answer.app ?? askApp(note.complaint_id, complaint, note.text).then((app) => keep({ app })),
        answer.plain ?? askDirectly(PLAIN + both(complaint, note.text), plainAnswer).then((plain) => keep({ plain })),
        answer.guided ?? askDirectly(GUIDED + both(complaint, note.text), guidedAnswer).then((guided) => keep({ guided })),
      ]);
      console.log(notes.length - waiting.length, "of", notes.length, "notes started,", calls, "requests");
    }
  };
  await all([work(), work(), work()]); // three notes at a time; turn() still sets the pace

  // The published scores. For the notes that two people discussed, their decision counts.
  const key = new Map([...csv(read("scores.csv")).map((s) => [`${s.note_id} ${s.fact_id}`, s.status] as const), ...csv(read("settled.csv")).map((s) => [`${s.note_id} ${s.fact_id}`, s.decision] as const)]) as Map<string, Row["key"]>;
  const rows = notes.flatMap((n) => scoreNote(answers[n.note_id] as Answer, n.text, complaints.get(n.complaint_id)!.facts.filter((f) => f.must_keep), key));
  for (const r of rows) expect(["kept", "changed", "not_found"]).toContain(r.key);
  const result = { model: MODEL, seed: SEED, app_modes: notes.map((n) => answers[n.note_id].app!.mode).reduce<Record<string, number>>((all, m) => ({ ...all, [m]: (all[m] ?? 0) + 1 }), {}), ...summary(rows) };
  save("results.json", result);
  save("rows.json", rows);

  const wrong = rows.filter((r) => SYSTEMS.some((s) => r.said[s] !== (r.key === "kept" ? "fine" : "problem")));
  const cell = (text: string) => text.replace(/\s+/g, " ").replaceAll("|", "\\|");
  save("disagreements.md", [
    "# Where someone disagrees with our published score", "",
    "Made by `app/scripts/proof.ts`. All complaints are made up. \"Problem\" means changed or missing. \"Unsure\" is the app's own answer when it cannot tell.", "",
    `${wrong.length} of ${rows.length} facts.`, "",
    ...wrong.flatMap((r, i) => [
      `## ${i + 1}. ${r.note_id}: ${r.type.replace("_", " ")}`, "",
      `- The complaint says: **${cell(r.quote)}**`, `- Our published score: **${r.key.replace("_", " ")}**`,
      `- App: ${r.said.app}. Plain question: ${r.said.plain}. Guided question: ${r.said.guided}.`, "",
      `> ${cell(notes.find((n) => n.note_id === r.note_id)!.text)}`, "",
    ]),
  ].join("\n"));
  console.log(JSON.stringify(result, null, 1));
}, 1_800_000);
