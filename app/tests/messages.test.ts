import { expect, test } from "vitest";
import { checkSample } from "../src/data/samples";
import { confirmation, correction, phoneDigits, whatsAppLink } from "../src/engine/messages";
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

test("an unsure fact goes in only when the user marks it", () => {
  const { facts, results } = checkSample("complaint", today);
  const amount = results.find((r) => r.factId.startsWith("amount"))!;
  const unsure = (rewriteQuote: string | null) => ({ facts, results: [{ ...amount, status: "not_sure" as const, rewriteQuote }] });
  expect(correction("complaint", unsure(null))).toBeNull();
  expect(correction("complaint", unsure(null), new Set([amount.factId]))).toContain("- Not found in your reply: ₹4,999");
  expect(correction("complaint", unsure("₹499"), new Set([amount.factId]))).toContain('I said "₹4,999". Your reply says "₹499".');
  // A mark never changes a fact the code is sure about.
  expect(correction("complaint", { facts, results: [{ ...amount, status: "kept" }] }, new Set([amount.factId]))).toBeNull();
});

test("the please-confirm message has only the ticked facts, in a fixed order", () => {
  const { facts } = checkSample("complaint", today);
  expect(confirmation(facts)).toBe(`Please confirm these points so nothing is missed:
1. Amount: ₹4,999
2. Promised date: by 12 December
3. Reference: KH-48213
4. What I need: refund the money to my bank account, not as wallet credit`);
  expect(confirmation(facts.map((f) => ({ ...f, included: f.type === "reference" })))).toBe("Please confirm these points so nothing is missed:\n1. Reference: KH-48213");
  expect(confirmation(facts.map((f) => ({ ...f, included: false })))).toBeNull();
});

test("no message has a threat or a legal claim", () => {
  const { facts } = checkSample("complaint", today);
  for (const text of [confirmation(facts), ...KINDS.map((k) => correction(k, checkSample(k, today)))]) expect(text).not.toMatch(/court|legal|lawyer|police|consumer forum|regulator|sue\b/i);
});

test.each(["₹4,999 & 50% #KH-48213?\nरिफंड +1", ("₹&#%\nरिफंड ").repeat(300).slice(0, 3000)])("the WhatsApp link keeps the message exactly", (text) => {
  for (const number of ["", "919876543210"]) {
    const link = new URL(whatsAppLink(text, number));
    expect([link.origin, link.pathname, link.searchParams.get("text")]).toEqual(["https://wa.me", `/${number}`, text]);
  }
});

test.each([
  ["98765 43210", "919876543210"], ["+91 98765-43210", "919876543210"], ["09876543210", "919876543210"], ["0091 98765 43210", "919876543210"], ["(98765) 43210", "919876543210"],
  ["+65 9123 4567", "6591234567"], ["1800 123 4567", "18001234567"],
  ["12345", null], ["", null], ["call me", null], ["98765x43210", null], ["+", null], ["1234567890123456", null],
])("the phone number %s becomes %s", (typed, digits) => expect(phoneDigits(typed)).toBe(digits));

test("polite and firm have the same facts, and the facts alone can be copied too", () => {
  const result = checkSample("complaint", today);
  const [polite, firm, facts] = (["polite", "firm", "facts"] as const).map((tone) => correction("complaint", result, new Set(), tone)!);
  const points = (text: string) => text.split("\n").filter((line) => line.startsWith("- "));
  expect(points(firm)).toEqual(points(polite));
  expect(firm).toBe(`Your reply does not match what I reported.
${points(polite).join("\n")}
Please send the corrected details in writing and tell me the date by which this will be done.`);
  expect(facts).toBe("Please also include:\n- by 12 December\n- refund the money to my bank account, not as wallet credit, not A wallet credit of ₹4,999 will be processed soon");
  expect(firm).not.toMatch(/court|legal|lawyer|police|consumer|regulator|\bor else\b/i);
});
