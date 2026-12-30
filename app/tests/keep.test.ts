// The small things to keep: the fact strip (F20) and the calendar reminder (F22).
import { expect, test } from "vitest";
import { SAMPLES, checkSample } from "../src/data/samples";
import { reminderDay, reminderFile } from "../src/engine/calendar";
import { chooseFacts } from "../src/engine/facts";
import { factStrip } from "../src/engine/messages";

const { facts } = checkSample("complaint");
const DAY = new Date(2026, 11, 1);

test("the strip has only the ticked facts, in one order", () => {
  expect(factStrip([...facts].reverse())).toBe(`₹4,999 | by 12 December | KH-48213 | ${SAMPLES.complaint.request}`);
  expect(factStrip(facts.map((f) => ({ ...f, included: f.type === "amount" })))).toBe("₹4,999");
  expect(factStrip(facts.map((f) => ({ ...f, included: false })))).toBeNull();
});

test("a reminder is offered only for a complaint with a certain date that is not over", () => {
  const promised = (text: string, today = DAY) => reminderDay("complaint", chooseFacts("complaint", text, null, today), today);
  expect(promised("They promised a refund of ₹500 by 12 December.")).toEqual(new Date(2026, 11, 12));
  expect(promised("They promised a refund of ₹500 by 12 December.", new Date(2026, 11, 12))).toEqual(new Date(2026, 11, 12));
  expect(promised("They promised a refund of ₹500 by 12 December 2026.", new Date(2026, 11, 13))).toBeNull();
  expect(promised("They promised a refund of ₹500 by Friday.")).toBeNull();
  expect(reminderDay("note", chooseFacts("note", "Refund promised by 12 December.", null, DAY), DAY)).toBeNull();
});

test("the calendar file is a whole day, with none of the user's text", () => {
  const file = reminderFile(new Date(2026, 11, 31), new Date("2026-12-01T10:20:30.123Z"));
  expect(file).toBe("BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Kahasuna//EN\r\nBEGIN:VEVENT\r\nUID:20261201T102030Z-20261231@kahasuna\r\nDTSTAMP:20261201T102030Z\r\nDTSTART;VALUE=DATE:20261231\r\nDTEND;VALUE=DATE:20270101\r\nSUMMARY:Check: was my complaint resolved?\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n");
});
