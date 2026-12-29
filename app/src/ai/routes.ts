// What the two AI routes do. Rules: docs/TECH_SPEC.md, section 6. Never log a request body here.
import type { z } from "zod";
import { realQuotes, type Suggestion } from "../engine/facts";
import { askGemini } from "./gemini";
import { geminiWait, visitorWait } from "./limit";
import { factsPrompt, requestPrompt } from "./prompts";
import { factsRequest, mustKeepAnswer, requestAnswer, otherAnswer, requestCheckRequest } from "./schemas";

/** The browser uses the rules. If the free limit is used up, it also learns when the AI is back. */
const basic = (wait = geminiWait()) => Response.json(wait ? { mode: "basic", waitSeconds: Math.ceil(wait / 1000) } : { mode: "basic" });
/** The shared limit comes first, so a request that cannot run is not counted for the visitor. */
const waiting = (request: Request) => geminiWait() || visitorWait(request);

async function read<T>(request: Request, schema: z.ZodType<T>): Promise<T | null> {
  const body = await request.json().catch(() => null);
  return schema.safeParse(body).data ?? null;
}

const badRequest = () => Response.json({ error: "Please send up to 3,000 characters of text." }, { status: 400 });
const marker = () => crypto.randomUUID().slice(0, 8);

export async function handleFacts(request: Request): Promise<Response> {
  const input = await read(request, factsRequest);
  if (!input) return badRequest();
  const wait = waiting(request);
  if (wait) return basic(wait);
  const { kind, maskedText } = input;
  const prompt = factsPrompt(kind, maskedText, marker());

  const found: Suggestion[] = [];
  const add = (type: Suggestion["type"], quote: string | null) => {
    if (quote) found.push({ type, quote: quote.trim() });
  };
  if (kind === "complaint" || kind === "note") {
    const answer = await askGemini(prompt, mustKeepAnswer);
    if (!answer) return basic();
    add("amount", answer.main_amount);
    add("promised_date", answer.promised_date);
    add("request", answer.request);
  } else {
    const answer = await askGemini(prompt, otherAnswer);
    if (!answer) return basic();
    for (const amount of answer.amounts) add("amount", amount);
    add("request", answer.request);
  }
  return Response.json({ mode: "ai", facts: realQuotes(found, maskedText) });
}

export async function handleRequestCheck(request: Request): Promise<Response> {
  const input = await read(request, requestCheckRequest);
  if (!input) return badRequest();
  const wait = waiting(request);
  if (wait) return basic(wait);
  const answer = await askGemini(requestPrompt(input.request, input.maskedRewrite, marker()), requestAnswer);
  if (!answer) return basic();
  const quote = answer.quote?.trim() || null;
  const real = quote !== null && input.maskedRewrite.includes(quote);
  if (answer.status === "kept" || answer.status === "changed")
    return Response.json(real ? { status: answer.status, quote } : { status: "not_sure", quote: null });
  return Response.json({ status: answer.status, quote: null });
}
