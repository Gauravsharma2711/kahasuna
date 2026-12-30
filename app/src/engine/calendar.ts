// The calendar reminder (F22): a whole-day event on the promised date, with none of the user's text.
import type { Fact, Kind } from "./types";

const day = (date: Date) => `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, "0")}${String(date.getDate()).padStart(2, "0")}`;

/** The promised date, only when it is certain and not over. "Friday" or "tomorrow" gives null. */
export function reminderDay(kind: Kind, facts: Fact[], today: Date): Date | null {
  const promised = kind === "complaint" ? facts.find((f) => f.included && f.type === "promised_date" && /^\d{4}-\d\d-\d\d$/.test(f.normalized)) : undefined;
  if (!promised) return null;
  const [year, month, date] = promised.normalized.split("-").map(Number);
  const when = new Date(year, month - 1, date);
  return day(when) >= day(today) ? when : null;
}

export function reminderFile(when: Date, now: Date): string {
  const next = new Date(when.getFullYear(), when.getMonth(), when.getDate() + 1);
  const stamp = now.toISOString().replace(/[-:]|\.\d+/g, "");
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Kahasuna//EN", "BEGIN:VEVENT", `UID:${stamp}-${day(when)}@kahasuna`, `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${day(when)}`, `DTEND;VALUE=DATE:${day(next)}`, "SUMMARY:Check: was my complaint resolved?", "END:VEVENT", "END:VCALENDAR", ""].join("\r\n");
}
