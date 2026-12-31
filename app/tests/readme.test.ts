// The README's numbers about the app must be the ones in our result files.
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { SAMPLES } from "../src/data/samples";

const read = (path: string) => readFileSync(`../${path}`, "utf8");
const README = read("README.md");
const { all, by_type: { request } } = JSON.parse(read("app/proof/results.json"));

test.each([["**Kahasuna**", "app"], ["Gemini, plain question", "plain"], ["Gemini, careful question", "guided"]])("the row of %s", (name, who) => {
  expect(README).toContain(`| ${name} | ${all[who].caught} of ${all[who].lost} | ${all[who].false_alarms} of ${all[who].kept} | ${request[who].caught} of ${request[who].lost} |`);
});

test("the clip's description shows the real sample", () => {
  expect(README).toContain(SAMPLES.complaint.headline);
  for (const [, quote, status] of SAMPLES.complaint.expected) if (status !== "changed") expect(README).toContain(quote);
});

test("the Irys numbers", () => {
  const page = read("irys/FINDINGS.md");
  expect(page).toContain("7 facts with a different amount");
  expect(page).toContain("the notebook had the right amounts for six facts");
  expect(README).toContain("7 amounts do not match the company's own filing. For 6 of them, their notebook had the right amount");
});
