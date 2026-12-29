import { z } from "zod";
import { KINDS } from "../engine/types";

export const MAX_TEXT = 3000;
const text = z.string().trim().min(1).max(MAX_TEXT);

export const factsRequest = z.object({ kind: z.enum(KINDS), maskedText: text });
export const requestCheckRequest = z.object({ request: text, maskedRewrite: text });

// What Gemini must answer
export const mustKeepAnswer = z.object({
  main_amount: z.string().nullable(),
  promised_date: z.string().nullable(),
  request: z.string().nullable(),
});
export const otherAnswer = z.object({ amounts: z.array(z.string()), request: z.string().nullable() });
export const requestAnswer = z.object({ status: z.enum(["kept", "changed", "not_found", "not_sure"]), quote: z.string().nullable() });

// What our routes answer. "basic" means: no AI, use the rules. waitSeconds is there when the free limit is used up.
const basic = z.object({ mode: z.literal("basic"), waitSeconds: z.number().optional() });
export const factsResponse = z.discriminatedUnion("mode", [
  z.object({ mode: z.literal("ai"), facts: z.array(z.object({ type: z.enum(["amount", "promised_date", "date", "time", "reference", "request"]), quote: z.string() })) }),
  basic,
]);
export const requestCheckResponse = z.union([requestAnswer, basic]);
