"use client";

import { useState } from "react";
import { headline } from "@/engine/compare";
import { reminderDay, reminderFile } from "@/engine/calendar";
import { factStrip } from "@/engine/messages";
import type { CheckResult } from "@/engine/types";
import { board } from "@/irys/board";
import { second } from "./buttons";
import { drawCard } from "./card";

/** A file made in this browser. Nothing is sent anywhere. */
function save(name: string, file: Blob) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
}

export function CopyButton({ text, label }: { text: string; label: string }) {
  const [did, setDid] = useState<{ text: string; ok: boolean } | null>(null);
  const now = did?.text === text ? did.ok : null;
  const copy = () => navigator.clipboard.writeText(text).then(() => setDid({ text, ok: true }), () => setDid({ text, ok: false }));
  return (
    <>
      <button type="button" className={second} onClick={copy}><span className="mid">{now ? "Copied" : label}</span></button>
      {now === false && <span role="status">Your browser did not let us copy. Please select the words and copy them yourself.</span>}
    </>
  );
}

/** Small extras under a result: the facts in one line, a reminder, a card without the user's words, and a file for Irys. */
export function Keep({ result, original, rewrite, sample }: { result: CheckResult; original: string; rewrite: string; sample: boolean }) {
  const [saved, setSaved] = useState("");
  const strip = factStrip(result.facts);
  const [when] = useState(() => reminderDay(result.kind, result.facts, new Date()));
  const done = (what: string) => setSaved(`${what} is in your downloads.`);
  const irys = () => {
    const id = crypto.randomUUID().slice(0, 8);
    save(`kahasuna-${id}.json`, new Blob([JSON.stringify(board(result, original, rewrite, id, new Date()), null, 2)], { type: "application/json" }));
    done("The Irys file");
  };
  const card = async () => {
    const picture = await drawCard(headline(result.kind, result.keptCount, result.totalCount), result.keptCount, result.totalCount, sample);
    if (!picture) return setSaved("Your browser could not make the picture.");
    save("kahasuna-card.png", picture);
    done("The card");
  };
  return (
    <details className="mt-5 border-t border-ink/15 pt-4">
      <summary className="py-1 font-medium underline underline-offset-4">Save or share this check</summary>
      {strip && <>
        <h3 className="mt-3 font-sans text-base font-semibold tracking-normal">Your facts in one line</h3>
        <p className="mb-2.5 mt-1.5 select-all rounded-lg bg-paper p-3">{strip}</p>
        <CopyButton text={strip} label="Copy the line" />
      </>}
      <ul className="mt-5 grid gap-4">
        {when && <li><button type="button" className={second} onClick={() => { save("kahasuna-reminder.ics", new Blob([reminderFile(when, new Date())], { type: "text/calendar" })); done("The reminder"); }}><span className="mid">Remind me on {when.toLocaleDateString("en-IN", { day: "numeric", month: "long" })}</span></button><p className="mt-1.5 text-[0.95rem] text-soft">A calendar file for the promised date. Open it to add it.</p></li>}
        <li><button type="button" className={second} onClick={card}><span className="mid">Picture with the score</span></button><p className="mt-1.5 text-[0.95rem] text-soft">It shows only the numbers. None of your words are on it.</p></li>
        <li><button type="button" className={second} onClick={irys}><span className="mid">File for Irys</span></button><p className="mt-1.5 text-[0.95rem] text-soft">For people who use Irys&rsquo;s Blackboard tool. Phone, email, account and reference numbers are hidden. Your other words are in it.</p></li>
      </ul>
      <p role="status" className="mt-3 font-medium">{saved}</p>
    </details>
  );
}
