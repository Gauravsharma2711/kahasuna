// Saves one word and the time in Supabase. Server only. Rules: docs/TECH_SPEC.md, section 6.
import { visitorWait } from "../ai/limit";
import { readBody } from "../body";
import { readSettings } from "../settings";
import { eventRequest } from "./events";

export async function handleEvent(request: Request): Promise<Response> {
  const input = await readBody(request, eventRequest);
  if (!input) return new Response(null, { status: 400 });
  const { supabaseUrl, supabaseKey, live } = readSettings();
  // Only the live site counts, so our own tests do not make the number bigger.
  if (live && supabaseUrl && supabaseKey && !visitorWait(request, "event")) {
    await fetch(`${supabaseUrl.replace(/\/+$/, "")}/rest/v1/events`, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: supabaseKey, Prefer: "return=minimal" },
      body: JSON.stringify({ event: input.event }),
      signal: AbortSignal.timeout(3000),
      cache: "no-store",
    }).catch(() => {});
  }
  return new Response(null, { status: 204 });
}
