// Checks the real Gemini on made-up complaints. Run it by hand: npm run test:live. It uses about 40 of the 500 free requests a day
// and takes about 2 minutes, because the free limit is 15 requests a minute.
// It reads research/data/ but never held_out/, which is kept for P6. These 25 complaints helped us build the rules, so this is not a fair test.
import { existsSync, readFileSync } from "node:fs";
import { expect, test, vi } from "vitest";
import { checkRewrite, findFacts } from "../src/ai/client";
import { handleFacts, handleRequestCheck } from "../src/ai/routes";
import { SAMPLES } from "../src/data/samples";
import type { Fact, Kind, Status } from "../src/engine/types";

if (existsSync("../.env")) process.loadEnvFile("../.env");
const read = (name: string) => readFileSync(`../research/data/${name}`, "utf8").replace(/^\ufeff/, "");
const pause = (seconds: number) => new Promise((done) => setTimeout(done, seconds * 1000));
const TODAY = new Date(2026, 11, 27);

// Made-up replies with one clear answer each
const REPLIES: [Status, string, string][] = [
  ["kept", "return my deposit to my bank account", "Tenant wants the ₹42,000 deposit paid back to her bank. Five emails sent, no answer."],
  ["kept", "Mera plan cancel karke poora paisa wapas kar dijiye", "Customer is asking to cancel the plan and get a full refund."],
  ["kept", "cancel the second ticket only", "We have cancelled only your duplicate ticket. The first one is still valid."],
  ["changed", "replace the table with one that is not damaged", "Our carpenter will visit your home and repair the leg of the table."],
  ["changed", "refund the yearly fee", "We have moved your membership to our other branch at no extra cost."],
  ["changed", "Mera kharab pump badalkar naya pump de dijiye", "Mechanic kal aakar aapka pump repair kar dega."],
  ["not_found", "reverse the joining fee and close the card", "Your complaint is registered. Our team will contact you soon."],
  ["not_found", "send my suitcase to my flat", "We are sorry for the trouble. Your concern has been noted and forwarded to the airport team."],
  ["not_found", "bring back the old bus stop in our lane", "The driver changed the route on 26 November. The parent spoke to the transport office."],
  ["not_found", "refund to my UPI account", "Refund pending since 18 December. Customer has chatted three times."],
];

const real = globalThis.fetch;
const times: number[] = [];
let visitor = 0;
vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
  if (url.includes("/rpc/")) return real(url, init); // the shared limit in Supabase
  if (!url.startsWith("/api/")) {
    const start = Date.now();
    const answer = await real(url, init);
    times.push(Date.now() - start);
    if (!answer.ok) console.log("Gemini answered", answer.status);
    return answer;
  }
  const request = new Request("http://localhost" + url, { method: "POST", body: String(init.body), headers: { "x-forwarded-for": `v${visitor++}` } });
  return url === "/api/facts" ? handleFacts(request) : handleRequestCheck(request);
});

test("live", async () => {
  const complaints = [...JSON.parse(read("complaints.json")), ...JSON.parse(read("followup/complaints.json"))];
  const right: Record<string, number> = { ai: 0, amount: 0, promised_date: 0, reference: 0, request: 0 };
  const facts = async (c: (typeof complaints)[number]) => {
    const found = await findFacts("complaint", c.text, true, TODAY);
    if (found.mode === "ai") right.ai++;
    for (const type of ["amount", "promised_date", "reference", "request"]) {
      const want = c.facts.find((f: { type: string; must_keep?: boolean }) => f.type === type && f.must_keep !== false);
      const got = found.facts.find((f) => f.type === type);
      const words = want.quote.replace(/^Please /, "");
      const ok = type === "request" ? !!got && (got.quote.includes(words) || words.includes(got.quote)) : got?.normalized === want.normalized;
      if (ok) right[type]++;
      else console.log(c.id, type, "| wanted:", want.quote, "| got:", got?.quote ?? "nothing");
    }
  };
  const request = async (name: string, kind: Kind, original: string, rewrite: string, quote: string, want: string) => {
    const fact: Fact = { id: "r", type: "request", quote, normalized: quote, included: true, editedByUser: false };
    const { mode, results } = await checkRewrite(kind, original, rewrite, [fact], true, TODAY);
    console.log(results[0].status === want ? "same     " : "DIFFERENT", name, "| wanted:", want, "| got:", mode, results[0].status, "|", results[0].rewriteQuote ?? "");
  };

  if (!process.env.ONLY_REQUESTS) {
    await Promise.all(complaints.slice(0, 14).map(facts));
    await pause(61);
    await Promise.all(complaints.slice(14).map(facts));
    console.log("25 complaints, right:", JSON.stringify(right));
    await pause(61);
  }
  await Promise.all([
    ...(["complaint", "note", "summary", "notice"] as const).map((kind) => {
      const s = SAMPLES[kind];
      return request(`sample ${kind}`, kind, s.original, s.rewrite, s.request!, s.requestAnswer!.status);
    }),
    ...REPLIES.map(([want, asked, reply]) => request(asked, "complaint", asked, reply, asked, want)),
  ]);
  times.sort((a, b) => a - b);
  console.log("Gemini calls:", times.length, "| middle time:", times[times.length >> 1], "ms | slowest:", times.at(-1), "ms");
  expect(times.length).toBeGreaterThan(0);
}, 240_000);
