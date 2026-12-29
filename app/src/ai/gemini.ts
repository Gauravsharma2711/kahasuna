// The only file that talks to Gemini. Server only. It never logs text, and every failure returns null: the app then uses its rules.
import { z } from "zod";
import { readSettings } from "../settings";
import { countGemini, geminiWait, restGemini } from "./limit";

const TIMEOUT_MS = 8000;

const envelope = z.object({
  candidates: z.array(z.object({ content: z.object({ parts: z.array(z.object({ text: z.string().optional(), thought: z.boolean().optional() })) }) })).min(1),
});

export async function askGemini<T>(prompt: { system: string; user: string }, schema: z.ZodType<T>): Promise<T | null> {
  const { geminiKey, geminiModel } = readSettings();
  if (!geminiKey || geminiWait()) return null;
  try {
    const signal = AbortSignal.timeout(TIMEOUT_MS); // for both tries together
    const send = () => {
      countGemini();
      return fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(geminiModel)}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": geminiKey },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: prompt.system }] },
          contents: [{ role: "user", parts: [{ text: prompt.user }] }],
          generationConfig: { temperature: 0, responseMimeType: "application/json", responseJsonSchema: z.toJSONSchema(schema) },
        }),
        signal,
        cache: "no-store",
      });
    };
    let response = await send();
    if (response.status === 503) {
      await new Promise((done) => setTimeout(done, 700)); // Google was busy; one more try
      if (geminiWait()) return null;
      response = await send();
    }
    if (response.status === 429) restGemini(restTime(await response.json().catch(() => null)));
    if (!response.ok) return null;
    const parts = envelope.parse(await response.json()).candidates[0].content.parts;
    return schema.parse(JSON.parse(parts.filter((p) => !p.thought).map((p) => p.text ?? "").join("")));
  } catch {
    return null;
  }
}

const refusal = z.object({ error: z.object({ details: z.array(z.object({ retryDelay: z.string().optional(), violations: z.array(z.object({ quotaId: z.string().optional() })).optional() })) }) });

/** How long Google asks us to rest, in milliseconds. A used-up day is tried again after an hour; without a clear answer, after a minute. */
export function restTime(body: unknown): number {
  const details = refusal.safeParse(body).data?.error.details ?? [];
  if (details.some((d) => d.violations?.some((v) => /PerDay/i.test(v.quotaId ?? "")))) return 3_600_000;
  const seconds = Number(/^([\d.]+)s$/.exec(details.find((d) => d.retryDelay)?.retryDelay ?? "")?.[1]);
  return seconds > 0 ? Math.ceil(seconds * 1000) : 60_000;
}
