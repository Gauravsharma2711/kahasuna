// Keeps us inside Gemini's free limit of 15 requests a minute, which all visitors share, and gives each visitor a fair part of it.
// Every answer is a waiting time in milliseconds; 0 means "go ahead". Only times and visitor addresses are kept, in memory.
// Vercel runs several copies of the server, so the exact count is in Supabase (scripts/counter.sql). Without it, each copy counts on its own.
// Google's own "too many requests" (429) also starts the cooldown.
import { readSettings } from "../settings";

export const GEMINI_LIMIT = 15;
export const VISITOR_LIMIT = 10;
export const EVENT_LIMIT = 30; // counted events a minute from one visitor
const WINDOW = 61_000; // a minute, and a second for the trip to Google
const LONGEST = 3_600_000;

interface State { sent: number[]; blockedUntil: number; visitors: Map<string, number[]> }
const fresh = (): State => ({ sent: [], blockedUntil: 0, visitors: new Map() });
// The two routes may be bundled apart. On globalThis they still share one count.
const shared = globalThis as typeof globalThis & { kahasunaLimit?: State };
const state = () => (shared.kahasunaLimit ??= fresh());

/** How long until one more request fits into the last minute. */
function wait(times: number[], limit: number, now: number) {
  while (times.length && now - times[0] >= WINDOW) times.shift();
  return times.length < limit ? 0 : times[times.length - limit] + WINDOW - now;
}

export function geminiWait(now = Date.now()): number {
  const { sent, blockedUntil } = state();
  return Math.max(wait(sent, GEMINI_LIMIT, now), blockedUntil - now, 0);
}

export const countGemini = (now = Date.now()) => void state().sent.push(now);

/** Call this right before each request to Gemini, also for a second try. False means the limit is full, and the cooldown has started. */
export async function takePlace(): Promise<boolean> {
  if (geminiWait()) return false;
  countGemini(); // before the first "await", so two requests in this copy cannot take the same place
  const ms = await sharedWait();
  if (ms > 0) restGemini(ms);
  return ms <= 0;
}

/** Asks Supabase for a place among all server copies. If Supabase is missing, slow or broken, this copy's own count decides. */
async function sharedWait(): Promise<number> {
  const { supabaseUrl, supabaseKey } = readSettings();
  if (!supabaseUrl || !supabaseKey) return 0;
  try {
    const response = await fetch(`${supabaseUrl.replace(/\/+$/, "")}/rest/v1/rpc/take_ai_place`, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: supabaseKey },
      body: JSON.stringify({ most: GEMINI_LIMIT }),
      signal: AbortSignal.timeout(1500),
      cache: "no-store",
    });
    const ms: unknown = response.ok ? await response.json() : 0;
    return typeof ms === "number" ? ms : 0;
  } catch {
    return 0;
  }
}

/** Google said "too many requests". Rest for as long as it asks. */
export function restGemini(ms: number, now = Date.now()) {
  const s = state();
  s.blockedUntil = Math.max(s.blockedUntil, now + Math.min(Math.max(ms, 1000), LONGEST));
}

/** Counts this request and returns 0, or returns how long this visitor must wait. AI requests and counted events have their own limits. */
export function visitorWait(request: Request, use: "ai" | "event" = "ai", now = Date.now()): number {
  const { visitors } = state();
  const visitor = `${use} ` + (request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown");
  if (visitors.size > 5000) for (const [name, times] of visitors) if (wait(times, 1, now) === 0) visitors.delete(name);
  const times = visitors.get(visitor) ?? [];
  const ms = wait(times, use === "ai" ? VISITOR_LIMIT : EVENT_LIMIT, now);
  if (!ms) visitors.set(visitor, [...times, now]);
  return ms;
}

/** For tests. */
export const resetLimits = () => void (shared.kahasunaLimit = fresh());
