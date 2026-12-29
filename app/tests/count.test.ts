import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { EVENT_LIMIT, resetLimits, visitorWait } from "../src/ai/limit";
import { handleEvent } from "../src/count/route";

let sent: { url: string; body: string }[];
const post = (body: unknown, headers: Record<string, string> = {}) =>
  handleEvent(new Request("http://localhost/api/event", { method: "POST", body: JSON.stringify(body), headers: { "Content-Type": "application/json", "x-forwarded-for": "1.2.3.4", ...headers } }));

beforeEach(() => {
  sent = [];
  resetLimits();
  for (const [name, value] of [["SUPABASE_URL", "https://db.example/"], ["SUPABASE_SERVICE_KEY", "test"], ["VERCEL_ENV", "production"]]) vi.stubEnv(name, value);
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    sent.push({ url, body: String(init.body) });
    return new Response(null, { status: 201 });
  });
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

test("an event is saved as one word and nothing else", async () => {
  expect((await post({ event: "check_finished" })).status).toBe(204);
  expect(sent).toEqual([{ url: "https://db.example/rest/v1/events", body: '{"event":"check_finished"}' }]);
});

test.each([{ event: "check_finished", text: "my complaint" }, { event: "my complaint" }, {}, null, "check_finished"])("%j is refused", async (body) => {
  expect((await post(body)).status).toBe(400);
  expect(sent).toEqual([]);
});

test("another website cannot send events, and one visitor cannot flood the counter", async () => {
  expect((await post({ event: "check_finished" }, { "Content-Type": "text/plain" })).status).toBe(400);
  for (let i = 0; i < EVENT_LIMIT + 5; i++) expect((await post({ event: "check_finished" })).status).toBe(204);
  expect(sent).toHaveLength(EVENT_LIMIT);
  expect(visitorWait(new Request("http://localhost", { headers: { "x-forwarded-for": "1.2.3.4" } }))).toBe(0); // the AI limit is separate
});

test("our own tests, a missing database and a broken one never show a problem", async () => {
  vi.stubEnv("VERCEL_ENV", "");
  expect((await post({ event: "check_finished" })).status).toBe(204);
  vi.stubEnv("VERCEL_ENV", "production");
  vi.stubEnv("SUPABASE_URL", "");
  expect((await post({ event: "check_finished" })).status).toBe(204);
  expect(sent).toEqual([]);
  vi.stubEnv("SUPABASE_URL", "https://db.example");
  vi.stubGlobal("fetch", async () => { throw new Error("down"); });
  expect((await post({ event: "check_finished" })).status).toBe(204);
});
