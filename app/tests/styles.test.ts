// Many ways of writing the same fact, each inside several sentences. Made up. Started after Gaurav's test on 29 December.
import { expect, test } from "vitest";
import { chooseFacts } from "../src/engine/facts";
import { compareFacts } from "../src/engine/compare";
import { mask } from "../src/engine/mask";
import { compareRequestByRules } from "../src/engine/request";
import type { FactType } from "../src/engine/types";

const TODAY = new Date(2026, 11, 29);
const IDS = [
  "DLD_12509", "DLD-12509", "DLD/12509", "DLD12509", "dld_12509", "DLD_2026_12509", "OD-2026-12509", "KH.48213", "KH–48213", "#48213", "48213", "4821", "AB12", "A1B2C3",
  "407-1234567-8901234", "X7K9LM", "TXN_9f3a21", "INV/2026/0412", "SR#20933", "UB-88213X", "PAY_10231_B", "123456789012",
];
const ID_SENTENCES = [
  "The booking ID was {}. Nothing came.", "Booking ID: {}", "booking id {} hai", "My order number is {}, please check", "Order no. {} not delivered", "ticket no {}",
  "PNR number - {}", "Order ID = {}", "mera order id {} abhi tak nahi aaya", "(Ref no: {})", "reference number is *{}*",
];
const AMOUNTS = [
  "₹100", "Rs 100", "Rs.100", "100 rs", "100 Rs.", "INR 100", "100 rupees", "₹ 1,250", "1250/-", "Rs. 1250.50", "2k", "1.5 lakh", "₹1.2L", "1,25,000", "850", "1250", "$20", "20 dollars", "₹12,500.00",
];
const AMOUNT_SENTENCES = [
  "The milk was priced at {}.", "I paid {} for it.", "It cost {} and broke", "price is {}", "The price was {}.", "Total amount: {}", "charged {} extra", "refund of {} is pending",
  "maine {} diye the", "{} kat gaya", "They took {} from me", "Fee - {}", "bill amount is {}", "I was billed {}", "I sent {} by UPI", "It was worth {}", "MRP {}", "I got it for {}",
];
const DATES = ["27 December 2026", "27 Dec", "27th December", "Dec 27", "December 27, 2026", "27/12/2026", "27-12-2026", "27/12", "27.12.2026", "2026-12-27", "27 Dec 26", "27 Dec '26", "27-Dec-2026", "27th of December"];
const DATE_SENTENCES = ["The booking date was {}.", "Delivery date is {}", "on {} it broke", "{} ko aaya tha", "date: {}", "from {} onwards", "({})", "I ordered it on {}, at home"];
const TIMES = ["5:30 pm", "5:30PM", "5.30 pm", "5 pm", "17:30", "5:30 p.m.", "5 baje", "sham 5 baje", "5:30 in the evening", "5 o'clock"];
const TIME_SENTENCES = ["The slot was at {}.", "Time: {}", "come by {} please", "{} tak aana tha", "between {} and later"];

const inside = (words: string) => words.replace(/^#/, "").replace(/\.$/, "");
const grid: [FactType, string[], string[]][] = [["reference", IDS, ID_SENTENCES], ["amount", AMOUNTS, AMOUNT_SENTENCES], ["date", DATES, DATE_SENTENCES], ["time", TIMES, TIME_SENTENCES]];

test.each(grid)("every way of writing a %s is found, with no AI", (type, ways, sentences) => {
  const missed: string[] = [];
  for (const way of ways)
    for (const sentence of sentences) {
      const text = sentence.replace("{}", way);
      const found = chooseFacts("other", text, null, TODAY).filter((f) => f.type === type).map((f) => f.quote.replace(/\.$/, ""));
      if (found.length !== 1 || found[0] !== inside(way)) missed.push(`${text}  ->  ${JSON.stringify(found)}`);
    }
  expect(missed).toEqual([]);
});

test("every way of writing an ID is hidden before the AI step", () => {
  const seen = IDS.flatMap((id) => ID_SENTENCES.map((s) => s.replace("{}", id)).filter((text) => mask(text).includes(inside(id))));
  expect(seen).toEqual([]);
});

test("ordinary words and small numbers are not taken for reference numbers", () => {
  const plain = [
    "My order for 2 shirts is late", "The booking was for 4 people", "order 3 pizzas", "I bought an iPhone 15 and a PS5", "It is a 5-star hotel on MG Road", "The ticket is for 2 adults",
    "Open 24/7, call us", "no. 1 choice", "We ordered 12 plates and 500 ml milk", "The milk was 1 litre", "covid-19 rules", "form 16 is needed", "The trip was in 2026", "the order was placed on 27/12/2026",
    "booking is for 15 January 2027", "invoice for ₹12,500", "payment of 1250 failed", "the application was at 10:30", "Please reply on Twitter @brand", "request no reply",
  ];
  const wrong = plain.flatMap((text) => chooseFacts("other", text, null, TODAY).filter((f) => f.type === "reference").map((f) => `${text}  ->  ${f.quote}`));
  expect(wrong).toEqual([]);
});

// Gaurav's own test message
const MILK =
  "The milk I got was 1 litre, which was priced at ₹100. The booking ID was DLD_12509. The booking date was 27 December 2026 and the delivery date is 15 January 2027. " +
  "Also make sure if delivery is not possible, you refund into my wallet, which is UPI_XYZ123_@234.";

test("the milk message: price, booking ID, both dates, UPI ID and the request are found, with no AI", () => {
  const quotes = (kind: "other" | "complaint") => chooseFacts(kind, MILK, null, TODAY).map((f) => f.quote);
  for (const kind of ["other", "complaint"] as const)
    for (const quote of ["₹100", "DLD_12509", "27 December 2026", "15 January 2027", "UPI_XYZ123_@234"]) expect(quotes(kind)).toContain(quote);
  const complaint = chooseFacts("complaint", MILK, null, TODAY);
  expect(complaint.find((f) => f.type === "request")?.quote).toMatch(/refund/);
  expect(complaint.find((f) => f.quote === "UPI_XYZ123_@234")).toMatchObject({ included: false });
  expect(complaint.find((f) => f.quote === "DLD_12509")).toMatchObject({ included: true });
});

test("the same ID written with another joiner is kept, another ID is changed", () => {
  const original = "The booking ID was DLD_12509.";
  const facts = chooseFacts("other", original, null, TODAY);
  const status = (rewrite: string) => compareFacts({ kind: "other", mode: "basic", facts, original, rewrite, request: null, today: TODAY }).results[0].status;
  expect(["Booking ID DLD-12509", "Booking ID: DLD12509", "Booking ID DLD 12509", "Booking ID DLD_12508", "Thank you"].map(status)).toEqual(["kept", "kept", "kept", "changed", "not_found"]);
});

test("many ways of asking are found as a request, with no AI", () => {
  const asks = [
    "Please refund my money", "I want a refund", "I would like a refund", "I'd like a replacement", "Can you replace it?", "Could you send a new one?", "You should refund me", "You must cancel the order", "make sure you refund me",
    "Ensure that it is delivered", "Refund my money", "I need my money back", "I am asking for a refund", "refund chahiye", "paise wapas kar do", "mera paisa wapas karo", "Kindly arrange a refund", "पैसे वापस चाहिए",
  ];
  const quotes = asks.filter((ask) => !chooseFacts("complaint", `The milk was bad. ${ask}. Thanks`, null, TODAY).some((f) => f.type === "request"));
  expect(quotes).toEqual([]);
  const none = ["You refunded me yesterday.", "The refund came. Thank you.", "My order was delivered late."];
  expect(none.filter((text) => chooseFacts("complaint", text, null, TODAY).some((f) => f.type === "request"))).toEqual([]);
});

test("a refund into the wallet is kept when the person asked for the wallet", () => {
  expect(compareRequestByRules("refund into my wallet", "We will refund it into your wallet").status).toBe("kept");
  expect(compareRequestByRules("refund to my bank", "We will refund it into your wallet").status).toBe("not_sure");
});
