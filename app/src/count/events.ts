import { z } from "zod";

/** The only things we count. An event is one of these words and the time, never any text. */
export const eventRequest = z.strictObject({ event: z.enum(["check_finished", "correction_copied", "whatsapp_opened", "game_right", "game_wrong"]) });
export type CountedEvent = z.infer<typeof eventRequest>["event"];

/** Runs in the browser. If counting fails, nothing happens. */
export const count = (event: CountedEvent) =>
  void fetch("/api/event", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ event }), keepalive: true }).catch(() => {});
