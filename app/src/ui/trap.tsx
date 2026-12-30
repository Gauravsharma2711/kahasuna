"use client";

import { useRef, useState } from "react";
import { count } from "@/count/events";
import { ROUNDS } from "@/data/trap";
import { main } from "./buttons";
import { ArrowIcon } from "./icons";

type Choice = "amount" | "promised_date" | "reference" | "nothing";
const CHOICES: [Choice, string][] = [["amount", "The amount"], ["promised_date", "The promised date"], ["reference", "The reference number"], ["nothing", "Nothing is lost"]];
const NAMES = Object.fromEntries(CHOICES) as Record<Choice, string>;

/** The text, without the ** of the AI's bold, and with one quote marked after the answer. */
function Paper({ text, quote, look }: { text: string; quote: string | null; look: string }) {
  const plain = text.replaceAll("**", "");
  const at = quote ? plain.indexOf(quote) : -1;
  return <p className="whitespace-pre-wrap leading-relaxed">{at < 0 ? plain : <>{plain.slice(0, at)}<mark className={`rounded px-1 text-ink ${look}`}>{quote}</mark>{plain.slice(at + quote!.length)}</>}</p>;
}

/** F18: five made-up complaints with real AI notes. The answers are our published scores. */
export function SpotTheTrap() {
  const [at, setAt] = useState(0);
  const [picked, setPicked] = useState<Choice | null>(null);
  const [right, setRight] = useState(0);
  const top = useRef<HTMLDivElement>(null);
  const over = at === ROUNDS.length;
  const { model, complaint, note, answer } = ROUNDS[Math.min(at, ROUNDS.length - 1)];
  const correct: Choice = answer?.type ?? "nothing";

  const pick = (choice: Choice) => {
    if (picked) return;
    setPicked(choice);
    if (choice === correct) setRight(right + 1);
    count(choice === correct ? "game_right" : "game_wrong");
  };
  const show = (next: number) => {
    if (next === 0) setRight(0);
    setPicked(null);
    setAt(next);
    requestAnimationFrame(() => { top.current?.focus({ preventScroll: true }); top.current?.scrollIntoView({ block: "start" }); });
  };

  return (
    <section id="game" className="mx-auto max-w-[75rem] px-4 pt-20 sm:px-6 lg:pt-28">
      <h2 className="max-w-3xl text-5xl sm:text-6xl">Can you spot the lost fact?</h2>
      <p className="mt-4 max-w-xl text-lg text-soft">An AI turned each complaint into a short note. Compare the amount, the promised date and the reference number.</p>
      <div ref={top} tabIndex={-1} className="mt-10 scroll-mt-24 rounded-3xl bg-lotus p-4 outline-none sm:p-7">
        {over ? (
          <div className="grid justify-items-start gap-5 p-2 sm:p-4">
            <p className="font-display text-5xl tracking-tight sm:text-6xl">You got {right} of {ROUNDS.length}.</p>
            <p className="max-w-xl text-lg">A clean note is easy to trust. That is why we built a checker.</p>
            <div className="flex flex-wrap items-center gap-5"><a href="#check" className={main}><span className="mid">Check your own message</span> <ArrowIcon /></a><button type="button" className="py-2 font-medium underline underline-offset-4" onClick={() => show(0)}>Play again</button></div>
          </div>
        ) : <>
          <p className="mb-4 font-medium">Round {at + 1} of {ROUNDS.length}</p>
          <div className="grid items-start gap-4 lg:grid-cols-2">
            <article className="rounded-2xl bg-white p-5"><h3 className="mb-2 text-2xl">The complaint</h3><Paper text={complaint} quote={picked && answer ? answer.quote : null} look="bg-marigold" /></article>
            <article className="rounded-2xl bg-white p-5"><h3 className="mb-2 text-2xl">The AI&rsquo;s note</h3><Paper text={note} quote={picked && answer ? answer.noteQuote : null} look="bg-marigold" />
              <p className="mt-4 border-t border-ink/15 pt-3 text-[0.95rem] text-soft">{model}. Made-up complaint. Real AI note from our test.</p></article>
          </div>
          <fieldset className="mt-5">
            <legend className="text-lg font-semibold">Which fact changed or is not found in the note?</legend>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {CHOICES.map(([choice, name]) => (
                <button key={choice} type="button" disabled={!!picked} aria-pressed={picked === choice} onClick={() => pick(choice)}
                  className={`min-h-13 rounded-xl border-2 px-4 py-2 font-medium ${!picked ? "border-transparent bg-white hover:border-ink" : choice === correct ? "border-leaf bg-[#d5efda] text-leaf" : choice === picked ? "border-beak bg-white" : "border-transparent bg-white/60"}`}><span className="mid">{name}</span></button>
              ))}
            </div>
          </fieldset>
          <div role="status">
            {picked && <div className="appear mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white p-5">
              <p className="max-w-2xl"><b className="font-semibold">{picked === correct ? "Right." : `Not this time. The answer: ${NAMES[correct].toLowerCase()}.`}</b>{" "}
                {!answer ? "The amount, the promised date and the reference number are all in the note." : answer.noteQuote ? <>The complaint says &ldquo;{answer.quote}&rdquo;. The note says &ldquo;{answer.noteQuote}&rdquo;. {answer.why}</> : <>The complaint says &ldquo;{answer.quote}&rdquo;. It is not found in the note.</>}</p>
              <button type="button" className={main} onClick={() => show(at + 1)}><span className="mid">{at + 1 < ROUNDS.length ? "Next round" : "See my score"}</span> <ArrowIcon /></button>
            </div>}
          </div>
        </>}
      </div>
    </section>
  );
}
