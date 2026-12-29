// About 10 AI requests a minute for each visitor. Best effort: each server copy counts on its own and nothing is saved.
const LIMIT = 10;
const MINUTE = 60_000;
const seen = new Map<string, number[]>();

export function tooMany(request: Request, now = Date.now()): boolean {
  const visitor = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (seen.size > 5000) seen.clear();
  const recent = (seen.get(visitor) ?? []).filter((t) => now - t < MINUTE);
  if (recent.length >= LIMIT) return true;
  seen.set(visitor, [...recent, now]);
  return false;
}
