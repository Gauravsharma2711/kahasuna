import { expect, test } from "vitest";
import { readSettings } from "../src/settings";

test("the app has safe settings when all four are missing or empty", () => {
  const none = { geminiKey: null, geminiModel: "gemini-3.5-flash-lite", supabaseUrl: null, supabaseKey: null, live: false };
  expect(readSettings({})).toEqual(none);
  expect(readSettings({ GEMINI_API_KEY: "", GEMINI_MODEL: "", SUPABASE_URL: "", SUPABASE_SERVICE_KEY: "" })).toEqual(none);
});
