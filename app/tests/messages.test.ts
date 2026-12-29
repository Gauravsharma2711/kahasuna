import { expect, test } from "vitest";
import { checkSample } from "../src/data/samples";
import { correction, whatsAppLink } from "../src/engine/messages";
import { KINDS, type CheckResult } from "../src/engine/types";

const today = new Date(2026, 11, 29);

test("the complaint sample gives the polite correction", () => {
  expect(correction("complaint", checkSample("complaint", today))).toBe(
    `Thank you for your reply. These points need correcting:
- Not found in your reply: by 12 December
- Different in your reply: I said "refund the money to my bank account, not as wallet credit". Your reply says "A wallet credit of ₹4,999 will be processed soon".
Please confirm the corrected details in writing.`);
});

test.each(KINDS)("a %s message has every wrong fact and never an unsure one", (kind) => {
  const result = checkSample(kind, today);
  const text = correction(kind, result);
  for (const r of result.results) {
    const { quote } = result.facts.find((f) => f.id === r.factId)!;
    if (r.status === "not_found" || r.status === "changed") expect(text).toContain(quote);
    else expect((text ?? "").split("\n").some((line) => line === `- ${quote}`)).toBe(false);
  }
  const unsure = { ...result, results: result.results.map((r) => ({ ...r, status: "not_sure" })) } as CheckResult;
  expect(correction(kind, unsure)).toBeNull();
});

test("the WhatsApp link keeps the message exactly", () => {
  const text = "₹4,999 & 50% #KH-48213?\nरिफंड";
  expect(new URL(whatsAppLink(text)).searchParams.get("text")).toBe(text);
});
