// The reading rules, with the same cases as research/tests/test_scoring.py. All text here is made up.
import { expect, test } from "vitest";
import { findAmounts, findDates, findOpenDays, findPlainNumbers, findReferences, findTimes } from "../src/engine/read";

const TODAY = new Date(2026, 11, 27);
const values = (found: { value: string }[]) => [...new Set(found.map((f) => f.value))];

test.each([
  ["₹4,999", 499900], ["₹4999", 499900], ["₹ 4,999", 499900], ["Rs 4999", 499900], ["Rs. 4,999.00", 499900], ["Rs.4999", 499900],
  ["INR 4999", 499900], ["4999 rupees", 499900], ["rupees 4999", 499900], ["4999 rs", 499900], ["4999rs", 499900], ["**₹4,999**.", 499900],
  ["₹4,999/day", 499900], ["4999/-", 499900], ["₹4,999 का", 499900], ["4999 रुपये", 499900], ["₹४,९९९", 499900], ["5k", 500000],
  ["₹10k", 1000000], ["6.5K ka", 650000], ["1.5 lakh", 15000000], ["2 hazaar", 200000], ["₹1,50,000", 15000000], ["1.2 crore", 1200000000],
])("reads the amount in %s", (text, paise) => expect(values(findAmounts(text))).toEqual([String(paise)]));

test.each(["3AC", "14M old", "18km away", "5-year", "67yo", "class 11", "ZVK-748213", "PTG6620518", "4x", "4 rooms"])("%s is not an amount", (text) =>
  expect(findAmounts(text)).toEqual([]));

test.each([
  "18 December", "December 18", "Dec. 18", "Dec 18", "18 Dec", "18 Dec.", "18 dec", "18th December", "18th of December", "18th of Dec.", "18-Dec",
  "18 December 2026", "Dec 18, 2026", "December 18th", "18/12", "18/12/2026", "18-12-26", "2026-12-18", "**18 Dec**", "18 दिसंबर", "18 दिसम्बर",
  "१८ दिसंबर", "(Dec. 18)", "18 Decmeber",
])("reads the date in %s", (text) => expect(values(findDates(text, TODAY))).toEqual(["2026-12-18"]));

test.each([["4th of Jan", "2027-01-04"], ["Jan. 9", "2027-01-09"], ["28th of Nov.", "2026-11-28"], ["14 नवंबर", "2026-11-14"]])(
  "%s gets the nearest year", (text, day) => expect(values(findDates(text, TODAY))).toEqual([day]));

test.each(["24/7", "decision by 3 people", "5 declined", "Jane 5", "31 Nov", "may 5 people come", "Ticket #1", "3-4 times"])("%s is not a date", (text) =>
  expect(findDates(text, TODAY)).toEqual([]));

test.each([
  ["Policy #NHC-2071946", ["NHC2071946"]], ["Policy No: NHC-2071946.", ["NHC2071946"]], ["(SR: SHV81527)", ["SHV81527"]], ["ticket number 903417", ["903417"]],
  ["order number is 48213", ["48213"]], ["Order 403-7781234-5678901", ["40377812345678901"]], ["invoice no. KH/2026/0412", ["KH20260412"]],
  ["PNR X7K9LM", ["X7K9LM"]], ["receipt no 3341", ["3341"]], ["Admission no 2024/118.", ["2024118"]], ["order 3341", []], ["बुकिंग नंबर 4829103", ["4829103"]], ["order Hello2 all", []], ["a 5-star booking", []], ["order 24/7", []], ["order placed on time", []],
  ["नंबर DKV-441826 का", ["DKV441826"]], ["a 14-month-old fridge, 5-year warranty, 3000rs, 256GB, 1200W", []], ["order was late", []],
])("reads the reference in %s", (text, expected) => expect(values(findReferences(text, TODAY))).toEqual(expected));

test("quotes are exact parts of the text, also with Hindi digits", () => {
  const text = "मैंने ₹४,९९९ दिए, order KH-48213, १२ दिसंबर तक";
  const all = [...findAmounts(text), ...findDates(text, TODAY), ...findReferences(text, TODAY)];
  expect(all.map((f) => f.quote)).toEqual(["₹४,९९९", "१२ दिसंबर", "KH-48213"]);
  for (const f of all) expect(text.slice(f.start, f.end)).toBe(f.quote);
});

test("plain numbers are kept apart from amounts", () => {
  expect(findAmounts("box 4999")).toEqual([]);
  expect(values(findPlainNumbers("box 4999", TODAY))).toEqual(["499900"]);
});

test.each([
  ["I paid 850 and left", ["85000"]], ["It cost me 12,999.", ["1299900"]], ["Hotel charged me 3200 extra", ["320000"]], ["Entry fee 500 per person", ["50000"]],
  ["Fare: 1450", ["145000"]], ["2499 kat gaya", ["249900"]], ["bill of 3,200", ["320000"]], ["850 will be refunded", ["85000"]], ["640 instead of 410", ["41000"]], ["deposit 55,000, notice", ["5500000"]], ["AMC of 5,499 expired", ["549900"]], ["1,200 people", []],
  ["$120", ["usd:12000"]], ["120 dollars", ["usd:12000"]], ["€45.50", ["eur:4550"]],
  ["Train 12951", []], ["order 407712 ka", []], ["paid 20 times", []], ["paid on 25 December", []], ["costs 5 tickets", []], ["bill number 265093", []], ["paid at 5:30 pm", []],
])("money words: %s", (text, expected) => expect(values(findAmounts(text))).toEqual(expected));

test.each([
  ["5:30 pm", ["17:30"]], ["at 6:45 AM", ["06:45"]], ["2 PM", ["14:00"]], ["17:00", ["17:00"]], ["4.30 p.m.", ["16:30"]], ["12 am", ["00:00"]], ["12 pm", ["12:00"]],
  ["6 baje", ["06:00?"]], ["sham 6 baje", ["18:00"]], ["subah 9 baje", ["09:00"]], ["10 baje subah", ["10:00"]], ["9:20 in the night", ["21:20"]], ["शाम 6 बजे", ["18:00"]], ["10 am to 5 pm.", ["10:00", "17:00"]],
  ["₹4.50", []], ["4.50", []], ["25:10", []], ["score 3", []], ["5 pmo", []],
])("clock times: %s", (text, expected) => expect(values(findTimes(text))).toEqual(expected));

test.each([
  ["on Friday", ["week:5"]], ["tomorrow", ["word:tomorrow"]], ["26 tarikh ko", ["day:26"]], ["by the 18th", ["day:18"]], ["somvar ko", ["week:1"]],
  ["Friday, 2 January", []], ["2 January (Friday)", []], ["till today", []], ["aaj tak nahi aaya", []], ["18th December", []], ["Mondays", []],
])("days without a date: %s", (text, expected) => expect(values(findOpenDays(text, TODAY))).toEqual(expected));
