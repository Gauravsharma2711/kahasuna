"use client";

import { useState } from "react";
import { SAMPLES } from "@/data/samples";
import { STUDY } from "@/data/study";
import type { Kind } from "@/engine/types";
import { DatePage, Letter, OrderTag, Parrot, Receipt } from "./art";
import { ArrowIcon } from "./icons";
import { CopyButton } from "./keep";
import { openKind } from "./kinds";

/** The exact sentence we tested (F21). */
export const SENTENCE = "Keep every amount, date, reference number and request.";
const PDF = "https://github.com/Gauravsharma2711/kahasuna/blob/main/research/report/Kahasuna-The-Clean-Note-Trap.pdf";

const HOW = [
  ["Paste your message", "The full text, in English, Hindi or Hinglish. We mark the amounts, dates, order numbers and the one thing you asked for."],
  ["Paste what came back", "A company's reply, an AI summary, a forwarded message. Any second version of the same thing."],
  ["See what survived", "Each fact is kept, changed, not found or not sure, with the exact words beside it. Then you send back a correction."],
];

export function HowItWorks() {
  const [open, setOpen] = useState(0);
  return (
    <section id="how" className="mx-auto grid max-w-[75rem] gap-10 px-4 py-20 sm:px-6 lg:grid-cols-[1.15fr_1fr] lg:py-28">
      <h2 className="text-5xl sm:text-6xl lg:col-span-2">Three steps.<br />No sign-up.</h2>
      <div className="grain relative grid min-h-[24rem] place-items-center overflow-hidden rounded-3xl bg-marigold p-6" aria-hidden="true">
        <svg viewBox="0 0 600 460" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full"><path d="M0 330C120 270 210 350 330 300S520 260 600 300V460H0Z" fill="#f0a63c" /><path d="M0 390C160 340 300 420 600 360V460H0Z" fill="#d3812a" /><circle cx="490" cy="92" r="60" fill="#fff1c4" /></svg>
        <Parrot className="absolute bottom-3 right-5 h-32 sm:h-40" />
        <div key={open} className="appear relative w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl">
          {open === 0 && <p className="leading-loose">Your agent promised that <mark className="rounded bg-marigold px-1">₹4,999</mark> would be refunded <mark className="rounded bg-lotus px-1">by 12 December</mark>.</p>}
          {open === 1 && <p className="leading-loose text-soft">Dear customer, we have noted your concern. A wallet credit of ₹4,999 will be processed soon.</p>}
          {open === 2 && <ul className="grid gap-2 font-semibold"><li className="rounded-lg bg-[#d5efda] px-3 py-2">✓ Kept: ₹4,999</li><li className="rounded-lg bg-beak px-3 py-2 text-white">✗ Not found: by 12 December</li></ul>}
        </div>
      </div>
      <ol className="grid content-start gap-3">
        {HOW.map(([name, text], i) => (
          <li key={name} className="rounded-2xl bg-white">
            <h3><button type="button" aria-expanded={open === i} aria-controls={`how-${i}`} onClick={() => setOpen(i)} className="flex w-full items-center gap-4 rounded-2xl px-5 py-4 text-left text-2xl sm:text-[1.75rem]">
              <span className={open === i ? "text-beak" : "text-soft"}>{i + 1}</span><span className="flex-1">{name}</span><span aria-hidden="true" className={`text-beak transition-transform ${open === i ? "rotate-45" : ""}`}>+</span>
            </button></h3>
            <p id={`how-${i}`} hidden={open !== i} className="px-5 pb-5 pl-14 text-soft">{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** 40 small notes. The marked ones had a wrong or missing fact. */
function Notes({ wrong, label }: { wrong: number; label: string }) {
  return (
    <div role="img" aria-label={label} className="grid grid-cols-10 gap-1.5 sm:gap-2">
      {Array.from({ length: 40 }, (_, i) => (
        <svg key={i} viewBox="0 0 24 30" aria-hidden="true">
          {i < wrong ? <><path d="M1 1H23V13L16 16L10 12L1 17Z" fill="#ff8f70" /><path d="M1 21L10 16L16 20L23 17V29H1Z" fill="#ff8f70" /></> : <><path d="M1 1H17L23 7V29H1Z" fill="#cfe9d3" /><path d="M6 12H18M6 17H18M6 22H13" stroke="#0b3d2e" strokeWidth="1.8" /></>}
        </svg>
      ))}
    </div>
  );
}


export function Research() {
  return (
    <section id="research" className="on-dark bg-leaf text-white">
      <div className="mx-auto max-w-[75rem] px-4 py-20 sm:px-6 lg:py-28">
        <h2 className="max-w-3xl text-5xl sm:text-6xl">One sentence saved the facts in our test.</h2>
        <p className="mt-5 max-w-2xl text-lg text-[#d7e6da]">We gave Gemini 3.5 Flash-Lite 20 made-up complaints and let it rewrite each one three times in a row, twice over. Then code checked the last notes for the amount, the promised date and the order number.</p>
        <div className="mt-12 grid gap-5 lg:grid-cols-2">
          <div className="rounded-3xl bg-leafy p-6 sm:p-8">
            <p className="font-display text-7xl tracking-tight">{STUDY.wrongWithout} of {STUDY.notes}</p>
            <p className="mb-6 mt-2 text-lg">final notes had a wrong or missing fact.</p>
            <Notes wrong={STUDY.wrongWithout} label={`${STUDY.wrongWithout} of ${STUDY.notes} notes had a wrong or missing fact`} />
          </div>
          <div className="rounded-3xl bg-leafy p-6 sm:p-8">
            <p className="font-display text-7xl tracking-tight">{STUDY.wrongWith} of {STUDY.notes}</p>
            <p className="mb-6 mt-2 text-lg">when we added the sentence below.</p>
            <Notes wrong={STUDY.wrongWith} label={`${STUDY.wrongWith} of ${STUDY.notes} notes had a wrong or missing fact`} />
          </div>
        </div>
        <div className="mt-5 rounded-3xl bg-marigold p-6 text-ink sm:p-8">
          <blockquote className="font-display text-3xl leading-tight tracking-tight sm:text-4xl">&ldquo;{SENTENCE}&rdquo;</blockquote>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3"><CopyButton text={SENTENCE} label="Copy the sentence" /><p className="max-w-2xl flex-1 basis-72">Add it when you ask an AI to shorten something. In our test of Gemini 3.5 Flash-Lite, {STUDY.wrongWithout} of {STUDY.notes} final notes had a wrong or missing fact without it and {STUDY.wrongWith} of {STUDY.notes} with it. 20 made-up complaints, two runs each. We tested it on one AI model.</p></div>
        </div>
        <p className="mt-6 max-w-3xl text-[#d7e6da]">This is one small AI model and complaints we made up, so it is not a rule for every AI. We chose this count after seeing the results. <a className="font-medium text-white underline underline-offset-4" href={PDF} target="_blank" rel="noopener noreferrer">Read the paper</a></p>
      </div>
    </section>
  );
}

const USES: { kind: Kind; title: string; text: string; look: string; art: React.ReactNode }[] = [
  { kind: "summary", title: "An AI summary", text: "Did the meeting summary keep both prices and both deadlines?", look: "bg-sky sm:col-span-2 lg:col-span-3", art: <Receipt className="h-36 rotate-6" /> },
  { kind: "notice", title: "A forwarded notice", text: "The group says 20 January. What did the college write?", look: "bg-lotus lg:col-span-2", art: <DatePage className="h-32 -rotate-6" /> },
  { kind: "note", title: "A support note", text: "Check the note before you save it, so the next person knows the promise.", look: "bg-marigold lg:col-span-2", art: <Letter className="h-28 rotate-3" /> },
  { kind: "other", title: "A price quote", text: "Compare what you agreed on the call with what they sent.", look: "bg-plum text-white on-dark sm:col-span-2 lg:col-span-3", art: <OrderTag className="h-24 -rotate-6" /> },
];

export function Uses() {
  return (
    <section id="uses" className="mx-auto max-w-[75rem] px-4 py-20 sm:px-6 lg:py-28">
      <h2 className="max-w-3xl text-5xl sm:text-6xl">Not only complaints.</h2>
      <p className="mt-4 max-w-xl text-lg text-soft">Anything that gets rewritten can lose a fact. Open one with a sample inside.</p>
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {USES.map(({ kind, title, text, look, art }) => (
          <a key={kind} href="#check" onClick={() => openKind(kind)} className={`group relative flex min-h-72 flex-col justify-between gap-6 overflow-hidden rounded-3xl p-6 transition-[border-radius] duration-300 hover:rounded-br-[5rem] sm:p-7 ${look}`}>
            <span className="self-end transition-transform duration-300 group-hover:-translate-y-1.5 group-hover:rotate-3">{art}</span>
            <span><span className="block font-display text-4xl leading-none tracking-tight">{title}</span><span className="mt-2.5 block max-w-xs">{text}</span><span className="mt-4 flex items-center gap-3 font-medium"><span className="mid">Try the sample</span> <ArrowIcon paper={kind === "note" ? "bg-white" : undefined} /></span></span>
            <span className="sr-only">{SAMPLES[kind].headline}</span>
          </a>
        ))}
      </div>
    </section>
  );
}
