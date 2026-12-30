"use client";

import { useId, useState } from "react";
import { MAX_TEXT } from "@/ai/schemas";
import { TRAIL } from "@/data/trap";
import { chooseFacts } from "@/engine/facts";
import { trail, trailLine, type Trail } from "@/engine/trail";
import { main, second } from "./buttons";
import { ArrowIcon, StatusIcon } from "./icons";
import { STATUS_WORDS } from "./kinds";

const SAMPLE = TRAIL.map((text) => text.replaceAll("**", ""));
const LOOK = { kept: "bg-[#d5efda] text-leaf", changed: "bg-marigold text-ink", not_found: "bg-beak text-white", not_sure: "bg-sky text-ink" };

/** F17: 2 to 6 messages in order. Only our own rules, so it sends nothing and uses none of the shared free AI. */
export function WhereItBroke() {
  const [messages, setMessages] = useState(SAMPLE);
  const [rows, setRows] = useState<Trail[] | null>(null);
  const id = useId();
  const sample = messages.every((m, i) => m === SAMPLE[i]) && messages.length === SAMPLE.length;
  const change = (next: string[]) => { setMessages(next); setRows(null); };
  const tooLong = messages.some((m) => m.length > MAX_TEXT);
  const find = () => { const today = new Date(); setRows(trail("note", messages, chooseFacts("complaint", messages[0], null, today), today)); };
  return (
    <section id="trail" className="bg-white">
      <div className="mx-auto max-w-[75rem] px-4 py-20 sm:px-6 lg:py-28">
        <h2 className="max-w-3xl text-5xl sm:text-6xl">Where did it break?</h2>
        <p className="mt-4 max-w-xl text-lg text-soft">A message that passed through many hands? Put them in order. We name the first one where each fact was lost.</p>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          {sample && <span className="flag bg-sky">Made-up complaint, real AI notes from our test</span>}
          <button type="button" className="py-1 font-medium text-beak underline underline-offset-4" onClick={() => change(sample ? ["", ""] : SAMPLE)}>{sample ? "Use my own messages" : "Show the sample"}</button>
        </div>
        <ol className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {messages.map((text, i) => (
            <li key={i} className="flex flex-col rounded-2xl bg-paper p-4">
              <span className="flex min-h-9 items-center justify-between gap-2"><label htmlFor={`${id}-${i}`} className="font-semibold">{i + 1}. {i ? `Message ${i + 1}` : "The first message"}</label>
                {messages.length > 2 && i > 0 && <button type="button" className="py-1 text-[0.95rem] underline underline-offset-4" aria-label={`Remove message ${i + 1}`} onClick={() => change(messages.filter((_, n) => n !== i))}>Remove</button>}</span>
              <textarea id={`${id}-${i}`} value={text} onChange={(e) => change(messages.map((m, n) => (n === i ? e.target.value : m)))} placeholder={i ? "Paste the next version" : "Paste the full text here"} className="mt-2 min-h-44 w-full flex-1 resize-y rounded-xl border border-ink/25 bg-white px-3 py-2.5 leading-relaxed placeholder:text-soft" />
            </li>
          ))}
        </ol>
        {tooLong && <p role="alert" className="mt-3 font-medium text-beak">One text is longer than {MAX_TEXT.toLocaleString("en-IN")} characters. Please keep only the part that matters.</p>}
        <div className="mt-5 flex flex-wrap gap-3">
          <button type="button" className={main} disabled={tooLong || messages.some((m) => !m.trim())} onClick={find}><span className="mid">Find where it broke</span> <ArrowIcon /></button>
          {messages.length < 6 && <button type="button" className={second} onClick={() => change([...messages, ""])}><span className="mid">Add a message</span></button>}
        </div>
        <div role="status">
          {rows && !rows.length && <p className="mt-6 text-lg">We found no facts in the first message. We look for amounts, dates, reference numbers and one request.</p>}
          {rows && rows.length > 0 && <div className="appear mt-8">
            <ul className="grid gap-3">
              {rows.map((row) => (
                <li key={row.fact.id} className="grid gap-3 rounded-2xl border border-ink/15 p-4 lg:grid-cols-[1fr_auto] lg:items-center">
                  <span><b className="font-semibold">{row.fact.quote}</b><span className="block text-soft">{trailLine(row)}</span></span>
                  <ol className="flex flex-wrap gap-2">{row.steps.map((s, i) => <li key={i} className={`inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-[0.9rem] font-semibold ${LOOK[s.status]}`}><StatusIcon status={s.status} /><span className="mid">{i + 2}<span className="sr-only">: {STATUS_WORDS[s.status]}</span></span></li>)}</ol>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-[0.95rem] text-soft">Every message is compared with the first one. Our own rules do this, without AI, and nothing leaves your browser. Please read the messages yourself too.</p>
          </div>}
        </div>
      </div>
    </section>
  );
}
