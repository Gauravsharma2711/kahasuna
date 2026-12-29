// The tables in docs/TECH_SPEC.md, section 11. All text here is made up.
import { expect, test } from "vitest";
import { compareFacts, headline } from "../src/engine/compare";
import { chooseFacts, typedFact } from "../src/engine/facts";
import { compareRequestByRules, findRequest } from "../src/engine/request";
import type { Kind, RequestAnswer } from "../src/engine/types";

const TODAY = new Date(2026, 11, 27);

function check(original: string, rewrite: string, kind: Kind = "summary", request: RequestAnswer | null = null) {
  const facts = chooseFacts(kind, original, null, TODAY);
  const result = compareFacts({ kind, mode: "basic", facts, original, rewrite, request, today: TODAY });
  const show = Object.fromEntries(result.results.map((r) => [facts.find((f) => f.id === r.factId)!.quote, r.status]));
  return { ...result, show };
}

test.each([
  ["₹4,999", "Rs 4999", "kept"], ["₹4,999", "₹499", "changed"], ["₹4,999", "₹49 and ₹99", "not_sure"], ["₹1,50,000", "1.5 lakh", "kept"],
  ["₹4,999", "your amount", "not_found"], ["₹4,999", "4999 will come", "not_sure"],
  ["12 December", "12/12", "kept"], ["12 December", "21 December", "changed"], ["12 December", "in 5 days", "not_sure"], ["12 December", "soon", "not_found"],
  ["12 December", "kal", "not_sure"], ["12 December", "within 5-7 working days", "not_sure"], ["12 December", "in a polite way", "not_found"],
  ["12 December", "3 Dec and 4 Dec", "not_sure"], ["12 December 2024", "12 Dec", "kept"], ["12 December 2024", "12 Dec 2025", "changed"],
  ["KH-48213", "kh 48213", "kept"], ["KH-48213", "KH-48231", "changed"], ["KH-48213", "Ticket 9007712", "not_found"], ["KH-48213", "no number", "not_found"],
])("%s / %s is %s", (original, rewrite, expected) => {
  const { results } = check(original, rewrite);
  expect(results.map((r) => r.status)).toEqual([expected]);
  if (expected === "kept" || expected === "changed") expect(rewrite).toContain(results[0].rewriteQuote);
  else expect(results[0].rewriteQuote).toBeNull();
});

test.each([
  ["5:30 pm", "17:30", "kept"], ["5:30 pm", "6:30 pm", "changed"], ["6 baje", "6 pm", "kept"], ["5:30 pm", "in the evening", "not_found"], ["5 pm", "10 am or 11 am", "not_sure"],
  ["Friday", "on Friday", "kept"], ["Friday", "on Monday", "changed"], ["Friday", "2 January", "not_sure"], ["Friday", "soon", "not_found"],
  ["tomorrow", "tomorrow", "not_sure"], ["26 tarikh", "26 tarikh", "kept"], ["12 December", "on Monday", "not_sure"],
  ["I paid 850", "850 will be refunded", "kept"], ["I paid 850", "You paid 580", "changed"], ["$120", "₹120", "changed"],
])("%s / %s is %s", (original, rewrite, expected) => expect(check(original, rewrite).results.map((r) => r.status)).toEqual([expected]));

// Gaurav's first test on 29 December: only the booking number was found. These messages are made up in the same way.
const ALL: [Kind, string, string[]][] = [
  ["complaint", "Uber charged me 640 instead of 410 on 27th Dec at around 9:20 in the night. Trip id UB-88213X. please correct the fare", ["640", "UB-88213X", "27th Dec", "9:20 in the night", "correct the fare"]],
  ["complaint", "gym ne 6000 liye the, ab bol rahe class band. receipt no 3341. monday ko milne gaya tha", ["6000", "3341", "monday"]],
  ["complaint", "My salary for November, 32000, has not come. HR said by 5th January. Employee ID EMP00417.", ["32000", "by 5th January", "EMP00417"]],
  ["complaint", "I booked a cab for tomorrow 5:30 pm, booking ID CRN5521904. I paid 850 and the driver cancelled. Refund my money.", ["850", "CRN5521904", "tomorrow", "5:30 pm", "Refund my money"]],
  ["complaint", "My flight PNR X7K9LM on 28 December at 6:45 AM was cancelled. I paid 6500 for the ticket.", ["6500", "X7K9LM", "28 December", "6:45 AM"]],
  ["complaint", "Order ID 407-1234567-8901234. Delivered on 25 December, the phone is dead. It cost me 12,999.", ["12,999", "407-1234567-8901234", "25 December"]],
  ["complaint", "Hotel booking HTL-99821 cost $120. They said they would pay on Monday.", ["$120", "Monday", "HTL-99821"]],
  ["complaint", "Bhai order id OD43091234 ka 2499 kat gaya, 26 tarikh ko delivery thi sham 6 baje tak. paisa wapas karo", ["2499", "OD43091234", "26 tarikh", "sham 6 baje", "paisa wapas karo"]],
  ["other", "Meeting on Friday at 4:30 pm, booking ref MTG-20931. Entry fee 500 per person.", ["500", "Friday", "4:30 pm", "MTG-20931"]],
  ["notice", "Train 12951 leaves at 17:00 on 30-12-2026. Reach by 4:15 pm. Ticket no 8821993. Fare 1450.", ["1450", "30-12-2026", "17:00", "4:15 pm", "12951", "8821993"]],
];
test.each(ALL)("everything is found in a %s: %s", (kind, text, expected) =>
  expect(chooseFacts(kind, text, null, TODAY).filter((f) => f.included).map((f) => f.quote)).toEqual(expected));

test("with a promised date, the other facts are listed but not ticked", () => {
  const facts = chooseFacts("complaint", "I paid ₹4,999 on 2 December at 5 pm and got a ₹200 coupon. You promised it by 12 December.", null, TODAY);
  expect(facts.map((f) => [f.quote, f.included])).toEqual([["₹4,999", true], ["by 12 December", true], ["₹200", false], ["2 December", false], ["5 pm", false]]);
});

test("a complaint's other amounts and dates are not a change", () => {
  const text = "I paid ₹4,999 on 2 December and got a ₹200 coupon. You promised it by 12 December.";
  expect(check(text, "You have a ₹200 coupon from 2 December.", "complaint").show).toEqual({ "₹4,999": "not_found", "by 12 December": "not_found" });
  expect(check(text, "You will get ₹4,900 by 21 December.", "complaint").show).toEqual({ "₹4,999": "changed", "by 12 December": "changed" });
});

test.each([
  ["₹8,900 and ₹400", "₹400", { "₹8,900": "not_found", "₹400": "kept" }, []],
  ["₹8,900 and ₹400", "₹9,300", { "₹8,900": "not_sure", "₹400": "not_sure" }, [{ type: "amount", quote: "₹9,300", sumOf: ["₹8,900", "₹400"] }]],
  ["₹8,900 and ₹400", "₹9,301", { "₹8,900": "not_sure", "₹400": "not_sure" }, [{ type: "amount", quote: "₹9,301", sumOf: null }]],
  ["₹18,000 and ₹6,000", "₹18,000 and ₹9,000", { "₹18,000": "kept", "₹6,000": "changed" }, []],
])("several amounts: %s / %s", (original, rewrite, show, added) => {
  const result = check(original, rewrite);
  expect(result.show).toEqual(show);
  expect(result.added).toEqual(added);
});

test("several references", () => {
  const two = "Orders KH-48213 and ZX-99107.";
  expect(check(two, "KH-48213 and ZX-99170").show).toEqual({ "KH-48213": "kept", "ZX-99107": "changed" });
  expect(check(two, "KH-48213, ticket 9007712").show).toEqual({ "KH-48213": "kept", "ZX-99107": "not_found" });
});

test("the added-up check uses the fewest amounts and only 2 to 6 of them", () => {
  expect(check("₹100, ₹200, ₹300, ₹400", "₹500").added[0].sumOf).toEqual(["₹200", "₹300"]);
  expect(check("₹1, ₹2, ₹4, ₹8, ₹16, ₹32, ₹64", "₹3").added[0].sumOf).toBeNull();
});

test("a new ticket number is listed as added and does not change the score", () => {
  const plain = check("Order KH-48213, ₹4,999", "Order KH-48213, ₹4,999");
  const ticket = check("Order KH-48213, ₹4,999", "Order KH-48213, ₹4,999. New ticket 9007712.");
  expect(ticket.added).toEqual([{ type: "reference", quote: "9007712", sumOf: null }]);
  expect([ticket.keptCount, ticket.totalCount]).toEqual([plain.keptCount, plain.totalCount]);
});

test("the reference after a word such as PNR comes before a flight number", () => {
  expect(Object.keys(check("Flight 6E-2345, PNR X7K9LM.", "x", "complaint").show)).toEqual(["X7K9LM"]);
});

test("unticked facts are not counted, and what the user typed is used", () => {
  const original = "I paid ₹4,999 on order KH-48213.";
  const facts = chooseFacts("complaint", original, null, TODAY).map((f) => (f.type === "reference" ? { ...f, included: false } : f));
  facts[0] = typedFact(facts[0].id, "amount", "4500", TODAY)!;
  const result = compareFacts({ kind: "complaint", mode: "basic", facts, original, rewrite: "Rs 4,500", request: null, today: TODAY });
  expect(result).toMatchObject({ keptCount: 1, totalCount: 1, added: [] });
  expect(typedFact("x", "promised_date", "soon", TODAY)).toBeNull();
  expect(typedFact("x", "reference", "12", TODAY)).toBeNull();
});

test("the request: an answer without a real quote is not trusted", () => {
  const original = "Please refund the money to my bank account.";
  const reply = "We will add a wallet credit.";
  const status = (request: RequestAnswer | null) => check(original, reply, "complaint", request).results[0].status;
  expect(status({ status: "changed", quote: "wallet credit" })).toBe("changed");
  expect(status({ status: "kept", quote: "refund to your bank" })).toBe("not_sure");
  expect(status({ status: "not_found", quote: null })).toBe("not_found");
  expect(status(null)).toBe("not_sure");
});

test.each([
  ["refund to my bank", "wallet credit", "not_sure"], ["refund to my bank", "We will refund to your bank.", "kept"],
  ["refund to my bank", "We cannot refund this.", "not_sure"], ["refund to my bank", "The refund goes to your wallet.", "not_sure"],
  ["replace the table", "We will repair it.", "not_sure"],
])("without AI, %s / %s is %s", (request, reply, expected) => expect(compareRequestByRules(request, reply).status).toBe(expected));

test("without AI, the request is found in English and Hinglish", () => {
  expect(findRequest("I paid ₹900. Please cancel the plan and refund me. I do not want a coupon.")).toBe("cancel the plan and refund me");
  expect(findRequest("Bijli bill galat hai. Bill correct kar do bhai")).toBe("Bill correct kar do bhai");
  expect(findRequest("The weather is nice today.")).toBeNull();
});

test("more than 8 facts: 8 are ticked, the request among them", () => {
  const text = Array.from({ length: 12 }, (_, i) => `₹${(i + 1) * 111}`).join(", ") + ". Please send the bill.";
  const facts = chooseFacts("summary", text, null, TODAY);
  expect([facts.length, facts.filter((f) => f.included).length, facts.at(-1)!.included]).toEqual([13, 8, true]);
});

test("odd input does not break anything", () => {
  for (const text of ["", " ", "a".repeat(3000), "मेरा ऑर्डर नहीं आया, कृपया पैसे वापस करें।", "₹", "[REF_1] ₹₹ //--"]) {
    expect(() => check(text, "")).not.toThrow();
    expect(() => check("₹4,999 by 12 December", text, "complaint")).not.toThrow();
  }
  const started = performance.now();
  check("1 ".repeat(1500), "a-1".repeat(1000));
  expect(performance.now() - started).toBeLessThan(1000);
});

test("the headline uses the singular for one", () => {
  expect(headline("complaint", 0, 1)).toBe("You said 1 thing. Their reply has 0.");
  expect(headline("summary", 3, 6)).toBe("The original has 6 facts. The summary has 3.");
});
