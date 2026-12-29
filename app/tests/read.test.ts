// The reading rules, with the same cases as research/tests/test_scoring.py. All text here is made up.
import { expect, test } from "vitest";
import { findAmounts, findDates, findPlainNumbers, findReferences } from "../src/engine/read";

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
  ["PNR X7K9LM", ["X7K9LM"]], ["बुकिंग नंबर 4829103", ["4829103"]], ["order Hello2 all", ["HELLO2"]], ["order placed on time", []],
  ["नंबर DKV-441826 का", ["DKV441826"]], ["a 14-month-old fridge, 5-year warranty, 3000rs, 256GB, 1200W", []], ["order was late", []],
])("reads the reference in %s", (text, expected) => expect(values(findReferences(text, TODAY))).toEqual(expected));

test("quotes are exact parts of the text, also with Hindi digits", () => {
  const text = "मैंने ₹४,९९९ दिए, order KH-48213, १२ दिसंबर तक";
  const all = [...findAmounts(text), ...findDates(text, TODAY), ...findReferences(text, TODAY)];
  expect(all.map((f) => f.quote)).toEqual(["₹४,९९९", "१२ दिसंबर", "KH-48213"]);
  for (const f of all) expect(text.slice(f.start, f.end)).toBe(f.quote);
});

test("plain numbers are kept apart from amounts", () => {
  expect(findAmounts("bill 4,999")).toEqual([]);
  expect(values(findPlainNumbers("bill 4,999", TODAY))).toEqual(["499900"]);
});
