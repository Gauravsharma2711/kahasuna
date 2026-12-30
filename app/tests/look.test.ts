import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { SAMPLES } from "../src/data/samples";
import { STUDY } from "../src/data/study";

test("the research numbers on the page come from the results file", () => {
  const { plain, reminder } = JSON.parse(readFileSync("../research/output/followup.json", "utf8")).counted_after_seeing_the_results;
  expect(STUDY).toEqual({
    notes: plain.notes,
    wrongWithout: plain.notes - plain.kept_amount_promised_date_and_reference,
    wrongWith: reminder.notes - reminder.kept_amount_promised_date_and_reference,
  });
  expect(reminder.notes).toBe(plain.notes);
});

test("the sentence people can copy is exactly the one we tested", () => {
  expect(readFileSync("src/ui/sections.tsx", "utf8")).toContain('SENTENCE = "Keep every amount, date, reference number and request."');
  expect(readFileSync("../research/src/followup.py", "utf8")).toContain("Keep every amount, date, reference number and request.");
});

test("the pictures and the small demo use the sample's own facts", () => {
  for (const said of ["₹4,999", "by 12 December", "KH-48213"]) expect(SAMPLES.complaint.original).toContain(said);
});

/** The colour pairs on the page, against the 4.5:1 rule. */
const css = readFileSync("src/app/globals.css", "utf8");
const hex = (name: string) => (name.startsWith("#") ? name : css.match(new RegExp(`--color-${name}:\\s*(#\\w{6})`))![1]);
const light = (name: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex(name).slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
test.each([
  ["ink", "paper"], ["soft", "paper"], ["soft", "#ffffff"], ["beak", "#ffffff"], ["#ffffff", "leaf"], ["#d7e6da", "leaf"], ["#ffffff", "leafy"],
  ["ink", "marigold"], ["ink", "sky"], ["ink", "lotus"], ["leaf", "#d5efda"], ["#ffffff", "plum"], ["#ecd9e2", "plum"], ["#6a6255", "paper"], ["#ffffff", "#6f7269"],
])("%s on %s is easy to read", (a, b) => {
  const [x, y] = [light(a), light(b)].sort((p, q) => q - p);
  expect((x + 0.05) / (y + 0.05)).toBeGreaterThanOrEqual(4.5);
});
