// Runs in the browser. It hides private numbers, asks our own routes, and falls back to the rules when they cannot help.
import type { z } from "zod";
import { compareFacts } from "../engine/compare";
import { chooseFacts, realQuotes } from "../engine/facts";
import { mask, unmask, type Tokens } from "../engine/mask";
import { compareRequestByRules, hasEveryAction } from "../engine/request";
import type { CheckResult, Fact, Kind, Mode, RequestAnswer } from "../engine/types";
import { factsResponse, requestCheckResponse } from "./schemas";

let readyAt = 0; // when the AI may be asked again
const answers = new Map<string, unknown>(); // the last AI answers, in this tab only, so the same question is not asked twice

/** When the AI is back after the free limit was used up, as a time in milliseconds. 0 or a past time means it is ready. */
export const aiReadyAt = () => readyAt;

/** For tests. */
export function forgetAi() {
  readyAt = 0;
  answers.clear();
}

/** Our server's answer, or null when the rules must do it. During a cooldown no request is sent. */
async function ask<T extends object>(path: string, body: object, schema: z.ZodType<T>): Promise<Exclude<T, { mode: "basic" }> | null> {
  const question = path + JSON.stringify(body);
  const known = answers.get(question);
  if (known) return known as Exclude<T, { mode: "basic" }>;
  if (Date.now() < readyAt) return null;
  try {
    const response = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: AbortSignal.timeout(10_000) });
    if (!response.ok) return null;
    const answer = schema.parse(await response.json());
    if ("mode" in answer && answer.mode === "basic") {
      if ("waitSeconds" in answer) readyAt = Date.now() + Number(answer.waitSeconds) * 1000;
      return null;
    }
    if (answers.size >= 20) answers.delete(answers.keys().next().value!);
    answers.set(question, answer);
    return answer as Exclude<T, { mode: "basic" }>;
  } catch {
    return null;
  }
}

export async function findFacts(kind: Kind, original: string, useAi = true, today = new Date()): Promise<{ mode: Mode; facts: Fact[] }> {
  if (useAi) {
    const tokens: Tokens = new Map();
    const answer = await ask("/api/facts", { kind, maskedText: mask(original, tokens) }, factsResponse);
    if (answer) {
      const real = answer.facts.map((f) => ({ ...f, quote: unmask(f.quote, tokens) }));
      return { mode: "ai", facts: chooseFacts(kind, original, real, today) };
    }
  }
  return { mode: "basic", facts: chooseFacts(kind, original, null, today) };
}

export async function checkRewrite(kind: Kind, original: string, rewrite: string, facts: Fact[], useAi = true, today = new Date()): Promise<CheckResult> {
  const wanted = facts.find((f) => f.type === "request" && f.included);
  let mode: Mode = useAi ? "ai" : "basic";
  let request: RequestAnswer | null = null;
  if (wanted && rewrite.trim()) {
    if (useAi) request = await askAboutRequest(wanted.quote, rewrite);
    if (!request) {
      mode = "basic";
      request = compareRequestByRules(wanted.quote, rewrite);
    }
  }
  return compareFacts({ kind, mode, facts, original, rewrite, request, today });
}

async function askAboutRequest(request: string, rewrite: string): Promise<RequestAnswer | null> {
  const tokens: Tokens = new Map();
  const answer = await ask("/api/request-check", { request: mask(request, tokens), maskedRewrite: mask(rewrite, tokens) }, requestCheckResponse);
  if (!answer) return null;
  if (answer.status === "not_found" && hasEveryAction(request, rewrite)) return { status: "not_sure", quote: null };
  const quote = answer.quote && unmask(answer.quote, tokens);
  return { status: answer.status, quote: quote && realQuotes([{ quote }], rewrite).length ? quote : null };
}
