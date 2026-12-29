import { expect, test } from "vitest";
import { mask, unmask, type Tokens } from "../src/engine/mask";
import { PRIVATE_PARTS, PRIVATE_TEXT } from "./private-text";

test("private numbers are hidden, amounts and dates stay", () => {
  const masked = mask(PRIVATE_TEXT);
  for (const part of PRIVATE_PARTS) expect(masked).not.toContain(part);
  for (const kept of ["₹4,999", "2 December", "12/12", "[REF_1]", "[PHONE_1]", "[EMAIL_1]", "[ACCOUNT_1]"]) expect(masked).toContain(kept);
});

test("Hindi digits are hidden too", () => expect(mask("फोन ९८७६५४३२१० है")).toBe("फोन [PHONE_1] है"));

test("unmasking gives back the exact text", () => {
  for (const text of [PRIVATE_TEXT, "I typed [REF_1] myself, order KH-48213", "KH-48213 and kh 48213 and KH-48213", ""]) {
    const tokens: Tokens = new Map();
    expect(unmask(mask(text, tokens), tokens)).toBe(text);
  }
});

test("the same number gets the same token in both texts", () => {
  const tokens: Tokens = new Map();
  expect([mask("Order KH-48213", tokens), mask("About KH-48213", tokens)]).toEqual(["Order [REF_1]", "About [REF_1]"]);
});
