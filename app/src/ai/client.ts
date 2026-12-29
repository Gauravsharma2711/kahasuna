// Runs in the browser. It hides private numbers, asks our own routes, and falls back to the rules when they cannot help.
import { compareFacts } from "../engine/compare";
import { chooseFacts, realQuotes } from "../engine/facts";
import { mask, unmask, type Tokens } from "../engine/mask";
import { compareRequestByRules } from "../engine/request";
import type { CheckResult, Fact, Kind, Mode, RequestAnswer } from "../engine/types";
import { factsResponse, requestCheckResponse } from "./schemas";

async function ask(path: string, body: object): Promise<unknown> {
  const response = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: AbortSignal.timeout(10_000) });
  return response.ok ? response.json() : null;
}

export async function findFacts(kind: Kind, original: string, useAi = true, today = new Date()): Promise<{ mode: Mode; facts: Fact[] }> {
  if (useAi) {
    try {
      const tokens: Tokens = new Map();
      const answer = factsResponse.parse(await ask("/api/facts", { kind, maskedText: mask(original, tokens) }));
      if (answer.mode === "ai") {
        const real = answer.facts.map((f) => ({ ...f, quote: unmask(f.quote, tokens) }));
        return { mode: "ai", facts: chooseFacts(kind, original, real, today) };
      }
    } catch {
      // fall through to the rules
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
  try {
    const tokens: Tokens = new Map();
    const answer = requestCheckResponse.parse(await ask("/api/request-check", { request: mask(request, tokens), maskedRewrite: mask(rewrite, tokens) }));
    if ("mode" in answer) return null;
    const quote = answer.quote && unmask(answer.quote, tokens);
    return { status: answer.status, quote: quote && realQuotes([{ quote }], rewrite).length ? quote : null };
  } catch {
    return null;
  }
}
