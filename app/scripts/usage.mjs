// Counts what people did on the live site since we shared the link: npm run usage -- "2026-12-31 14:00" (Indian time)
// It reads only the event names and times in Supabase, and saves the totals in usage.json. A check is not a person: one person can do many.
import { writeFileSync } from "node:fs";

const since = new Date(`${process.argv[2]?.replace(" ", "T")}:00+05:30`);
if (Number.isNaN(+since)) throw new Error('Give the time you shared the link: npm run usage -- "2026-12-31 14:00"');
const { SUPABASE_URL: url, SUPABASE_SERVICE_KEY: key } = process.env;
if (!url || !key) throw new Error("SUPABASE_URL and SUPABASE_SERVICE_KEY are missing in .env.");
const until = new Date();

const total = async (event) => {
  const query = `event=eq.${event}&created_at=gte.${since.toISOString()}&created_at=lt.${until.toISOString()}`;
  const answer = await fetch(`${url.replace(/\/+$/, "")}/rest/v1/events?select=event&limit=1&${query}`, { headers: { apikey: key, Prefer: "count=exact" }, signal: AbortSignal.timeout(10_000) });
  if (!answer.ok) throw new Error(`Supabase answered ${answer.status}.`);
  return [event, Number(answer.headers.get("content-range").split("/")[1])];
};
const counts = Object.fromEntries(await Promise.all(["check_finished", "correction_copied", "whatsapp_opened", "game_right", "game_wrong"].map(total)));
writeFileSync("usage.json", `${JSON.stringify({ since: since.toISOString(), until: until.toISOString(), counts }, null, 2)}\n`);
console.log(`Since ${since.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}, Indian time`);
console.table(counts);
