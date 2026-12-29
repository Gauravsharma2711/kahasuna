// Server only. Every setting may be missing: the app then works without AI and without the counter.
export function readSettings(env: Record<string, string | undefined> = process.env) {
  return {
    geminiKey: env.GEMINI_API_KEY || null,
    geminiModel: env.GEMINI_MODEL || "gemini-3.5-flash-lite",
    supabaseUrl: env.SUPABASE_URL || null,
    supabaseKey: env.SUPABASE_SERVICE_KEY || null,
    live: env.VERCEL_ENV === "production", // set by Vercel on the public site only
  };
}
