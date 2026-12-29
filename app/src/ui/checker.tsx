"use client";

import { useEffect, useId, useRef, useState } from "react";
import { aiReadyAt, checkRewrite, findFacts } from "@/ai/client";
import { MAX_TEXT } from "@/ai/schemas";
import { SAMPLES, checkSample } from "@/data/samples";
import { compareFacts, headline } from "@/engine/compare";
import { typedFact } from "@/engine/facts";
import { correction, whatsAppLink } from "@/engine/messages";
import type { CheckResult, Fact, FactType, Kind, Mode, Status } from "@/engine/types";
import { Parrot } from "./art";
import { ArrowIcon, StatusIcon } from "./icons";
import { KIND_WORDS, OPEN_KIND, STATUS_WORDS, TYPE_WORDS } from "./kinds";

const PAPER: Record<FactType, string> = { amount: "bg-marigold", promised_date: "bg-lotus", date: "bg-lotus", time: "bg-lotus", reference: "bg-sky", request: "bg-[#c4e6c9]" };
const STATUS_PAPER: Record<Status, string> = { kept: "bg-[#d5efda] text-leaf", changed: "bg-marigold text-ink", not_found: "bg-beak text-white", not_sure: "bg-sky text-ink" };
const box = "w-full resize-y rounded-xl border border-ink/25 bg-paper/60 px-3.5 py-3 leading-relaxed placeholder:text-soft";
const main = "group inline-flex min-h-12 items-center justify-center gap-3 rounded-xl bg-beak py-1.5 pl-5 pr-1.5 font-medium text-white transition-colors hover:bg-[#b52f13] disabled:bg-[#6f7269] disabled:hover:bg-[#6f7269]";
const second = "inline-flex min-h-12 items-center justify-center rounded-xl border border-ink/30 bg-white px-5 font-medium transition-colors hover:bg-paper";

export function Checker() {
  const [kind, setKind] = useState<Kind>("complaint");
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [original, setOriginal] = useState(SAMPLES.complaint.original);
  const [rewrite, setRewrite] = useState(SAMPLES.complaint.rewrite);
  const [facts, setFacts] = useState<Fact[]>([]);
  const [mode, setMode] = useState<Mode>("sample");
  const [result, setResult] = useState<CheckResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [restUntil, setRestUntil] = useState(0);
  const top = useRef<HTMLDivElement>(null);
  const id = useId();
  const words = KIND_WORDS[kind];
  const sample = SAMPLES[kind];
  const isSample = original === sample.original;

  const go = (next: 1 | 2 | 3) => {
    setStep(next);
    // Keep the start of the card in view on a phone, and tell screen readers that the step changed.
    requestAnimationFrame(() => {
      const card = top.current;
      if (!card) return;
      card.focus({ preventScroll: true });
      if (card.getBoundingClientRect().top < 0) card.scrollIntoView({ block: "start" });
    });
  };
  const load = (next: Kind) => {
    setKind(next);
    setOriginal(SAMPLES[next].original);
    setRewrite(SAMPLES[next].rewrite);
    setResult(null);
    setRestUntil(0);
    setStep(1);
  };
  useEffect(() => {
    const open = (e: Event) => load((e as CustomEvent<Kind>).detail);
    window.addEventListener(OPEN_KIND, open);
    return () => window.removeEventListener(OPEN_KIND, open);
  }, []);

  const run = async (work: () => Promise<void>) => {
    setBusy(true);
    await work();
    setRestUntil(aiReadyAt() > Date.now() ? aiReadyAt() : 0);
    setBusy(false);
  };
  const find = () => run(async () => {
    const found = isSample ? { mode: "sample" as const, facts: checkSample(kind).facts } : await findFacts(kind, original);
    setFacts(found.facts);
    setMode(found.mode);
    if (!isSample && rewrite === sample.rewrite) setRewrite("");
    go(2);
  });
  const check = () => run(async () => {
    // The sample needs no AI: its answer about the request is saved.
    const saved = isSample && rewrite === sample.rewrite && facts.find((f) => f.type === "request")?.quote === (sample.request ?? undefined);
    const checked = saved
      ? compareFacts({ kind, mode: "sample", facts, original, rewrite, request: sample.requestAnswer, today: new Date() })
      : await checkRewrite(kind, original, rewrite, facts);
    setResult(checked);
    setMode(checked.mode);
    go(3);
  });
  const change = (fact: Fact) => setFacts((all) => all.map((f) => (f.id === fact.id ? fact : f)));
  const ticked = facts.some((f) => f.included);

  return (
    <div ref={top} tabIndex={-1} id="check" data-card className="relative w-full scroll-mt-24 rounded-[1.75rem] border-[7px] border-white/50 bg-white bg-clip-padding shadow-[0_24px_60px_-18px_rgb(23_35_28/0.55)] outline-none">
      <ol className="flex gap-1 rounded-t-[1.3rem] bg-paper p-2 text-[0.95rem]">
        {[words.original, "Your facts", "What survived"].map((name, i) => {
          const n = (i + 1) as 1 | 2 | 3;
          const open = n < step || (n === step) ;
          return (
            <li key={i} className="flex-1">
              <button type="button" disabled={!open || busy} aria-current={n === step ? "step" : undefined} onClick={() => setStep(n)}
                className={`h-full w-full rounded-lg px-2 py-2 leading-tight ${n === step ? "bg-white font-semibold shadow-sm" : n < step ? "text-ink hover:bg-white/70" : "text-soft"}`}>
                <span className="mid"><span aria-hidden="true">{n}. </span>{name}</span>
              </button>
            </li>
          );
        })}
      </ol>

      <div className="p-4 sm:p-6">
        {busy ? <Reading /> : step === 1 ? (
          <div className="appear">
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
              <label htmlFor={`${id}-original`} className="text-lg font-semibold">{words.original}</label>
              {isSample
                ? <button type="button" className="font-medium text-beak underline underline-offset-4" onClick={() => { setOriginal(""); setRewrite(""); document.getElementById(`${id}-original`)?.focus(); }}>Use my own text</button>
                : <button type="button" className="font-medium text-beak underline underline-offset-4" onClick={() => load(kind)}>Show the sample</button>}
            </div>
            {isSample && <p className="mt-1.5"><span className="flag bg-sky">{words.sample}, made up</span></p>}
            <textarea id={`${id}-original`} className={`${box} mt-3 min-h-52`} maxLength={MAX_TEXT} value={original} onChange={(e) => setOriginal(e.target.value)} placeholder="Paste the full text here. English, Hindi or Hinglish." />
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-[0.95rem] text-soft">Private numbers are hidden before AI reads it.</p>
              <button type="button" className={main} disabled={!original.trim()} onClick={find}><span className="mid">Find my facts</span> <ArrowIcon /></button>
            </div>
          </div>
        ) : step === 2 ? (
          <div className="appear">
            <h2 className="text-3xl">{facts.length ? "Is this what matters?" : "We found no facts here"}</h2>
            <p className="mt-2 text-soft">{facts.length ? "Untick what you don't need. Fix a fact if we read it wrong." : "We look for amounts, dates, times, reference numbers and one request. Go back and paste the full message."}</p>
            <ModeLine mode={mode} restUntil={restUntil} />
            <ul className="mt-4 grid gap-2">{facts.map((f) => <FactCard key={f.id} fact={f} onChange={change} />)}</ul>
            {facts.length > 0 && <>
              <label htmlFor={`${id}-rewrite`} className="mt-6 block text-lg font-semibold">{words.rewrite}</label>
              {isSample && rewrite === sample.rewrite && <p className="mt-1.5"><span className="flag bg-sky">Sample, made up</span></p>}
              <textarea id={`${id}-rewrite`} className={`${box} mt-2 min-h-32`} maxLength={MAX_TEXT} value={rewrite} onChange={(e) => setRewrite(e.target.value)} placeholder="Paste it here" />
              <div className="mt-4 flex justify-end"><button type="button" className={main} disabled={!ticked || !rewrite.trim()} onClick={check}><span className="mid">{words.check}</span> <ArrowIcon /></button></div>
            </>}
          </div>
        ) : result && <Result kind={kind} original={original} rewrite={rewrite} result={result} restUntil={restUntil} />}
      </div>
    </div>
  );
}

function Reading() {
  return (
    <div role="status" className="grid min-h-72 place-items-center content-center gap-4 text-center">
      <Parrot className="h-24 motion-safe:animate-[float_0.7s_ease-in-out_infinite_alternate]" />
      <p className="font-display text-2xl">Reading every word&hellip;</p>
    </div>
  );
}

/** Says honestly who did the work. */
function ModeLine({ mode, restUntil }: { mode: Mode; restUntil: number }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!restUntil) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [restUntil]);
  if (mode !== "basic") return null;
  const left = Math.ceil((restUntil - now) / 1000);
  return (
    <p className="mt-3 rounded-xl bg-sky/45 px-3.5 py-2.5">
      {left > 0 ? <>The free AI is resting, so our own rules did this check. It is back in <b>{left < 120 ? `${left} seconds` : `about ${Math.ceil(left / 60)} minutes`}</b>.</> : restUntil ? "Our own rules did this check. The AI is ready again: go back one step to use it." : "The AI did not answer, so our own rules did this check. Please look at the facts with extra care."}
    </p>
  );
}

function FactCard({ fact, onChange }: { fact: Fact; onChange: (fact: Fact) => void }) {
  const [draft, setDraft] = useState<string | null>(null);
  const [problem, setProblem] = useState(false);
  const save = () => {
    const typed = typedFact(fact.id, fact.type, draft ?? "", new Date());
    if (!typed) return setProblem(true);
    onChange(typed);
    setDraft(null);
    setProblem(false);
  };
  const name = TYPE_WORDS[fact.type];
  return (
    <li className={`rounded-xl px-3.5 py-2.5 transition-colors ${fact.included ? PAPER[fact.type] : "bg-paper"}`}>
      {draft === null ? (
        <div className="flex items-start gap-3">
          <label className="flex min-w-0 flex-1 cursor-pointer items-start gap-3">
            <input type="checkbox" className="mt-1.5 size-5 shrink-0 accent-leaf" checked={fact.included} onChange={() => onChange({ ...fact, included: !fact.included })} />
            <span className="min-w-0"><span className="block text-[0.9rem] leading-tight">{name}</span><span className="font-semibold">{fact.quote}</span></span>
          </label>
          <button type="button" className="px-1 py-2 text-[0.95rem] font-medium underline underline-offset-4" onClick={() => setDraft(fact.quote)} aria-label={`Fix ${name}: ${fact.quote}`}>Fix</button>
        </div>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); save(); }}>
          <label className="block text-[0.95rem]">{name}
            <input autoFocus className="mt-1 w-full rounded-lg border border-ink/40 bg-white px-3 py-2 font-semibold" value={draft} onChange={(e) => { setDraft(e.target.value); setProblem(false); }} />
          </label>
          {problem && <p role="alert" className="mt-1.5 font-medium">We can&rsquo;t read {fact.type === "amount" ? "an amount" : `a ${name.toLowerCase()}`} here. Please write it another way.</p>}
          <div className="mt-2 flex gap-4"><button className="rounded-lg bg-ink px-4 py-1.5 font-medium text-white">Save</button><button type="button" className="font-medium underline underline-offset-4" onClick={() => { setDraft(null); setProblem(false); }}>Cancel</button></div>
        </form>
      )}
    </li>
  );
}

interface Mark { quote: string; status: Status; order: number }

/** The text with its facts marked. A fact that is not kept fades out, one by one, and leaves a pale crossed-out gap. */
function Marked({ text, marks, fade }: { text: string; marks: Mark[]; fade: boolean }) {
  const parts: React.ReactNode[] = [];
  let at = 0;
  const placed = marks.map((m) => ({ ...m, start: text.indexOf(m.quote) })).filter((m) => m.start >= 0).sort((a, b) => a.start - b.start);
  for (const m of placed) {
    if (m.start < at) continue; // two facts share the same words
    parts.push(text.slice(at, m.start));
    const lost = fade && m.status !== "kept" && m.status !== "not_sure";
    parts.push(
      <mark key={m.start} style={lost ? { animation: `fade-fact 1.1s ${0.5 + m.order * 0.7}s both` } : undefined}
        className={`rounded-md box-decoration-clone px-1 py-0.5 text-inherit ${lost ? "border border-dashed border-beak bg-transparent text-[#6a6255] line-through decoration-beak" : m.status === "changed" ? "bg-marigold" : m.status === "not_sure" ? "bg-sky" : "bg-[#d5efda]"}`}>{m.quote}</mark>,
    );
    at = m.start + m.quote.length;
  }
  parts.push(text.slice(at));
  return <p className="whitespace-pre-wrap leading-[1.75]">{parts}</p>;
}

function Result({ kind, original, rewrite, result, restUntil }: { kind: Kind; original: string; rewrite: string; result: CheckResult; restUntil: number }) {
  const words = KIND_WORDS[kind];
  const quote = (factId: string) => result.facts.find((f) => f.id === factId)!;
  const lost = result.results.filter((r) => r.status === "not_found" || r.status === "changed");
  const wait = lost.length ? 0.9 + lost.length * 0.7 : 0.2; // the score comes after the last fact has faded
  const later = { animationDelay: `${wait}s` };
  const marks = result.results.map((r) => ({ quote: quote(r.factId).quote, status: r.status, order: Math.max(0, lost.indexOf(r)) }));
  const replyMarks = result.results.filter((r) => r.rewriteQuote).map((r) => ({ quote: r.rewriteQuote!, status: r.status, order: 0 }));
  const message = correction(kind, result);
  const counts = (["kept", "changed", "not_found", "not_sure"] as const).map((s) => [s, result.results.filter((r) => r.status === s).length] as const).filter(([, n]) => n);
  return (
    <div>
      <div className="appear rounded-xl bg-paper p-4"><p className="mb-1.5 font-semibold">{words.original}</p><Marked text={original} marks={marks} fade /></div>
      <div role="status" className="appear mt-5" style={later}>
        <h2 className="text-[2.35rem] sm:text-5xl">{headline(kind, result.keptCount, result.totalCount)}</h2>
        <p className="mt-2 text-soft">{counts.map(([s, n]) => `${n} ${STATUS_WORDS[s].toLowerCase()}`).join(", ")}</p>
      </div>
      <div className="appear" style={later}>
        <ModeLine mode={result.mode} restUntil={restUntil} />
        <ul className="mt-4 grid gap-2">
          {result.results.map((r) => (
            <li key={r.factId} className="flex flex-col items-start gap-1.5 sm:flex-row sm:gap-3 rounded-xl border border-ink/15 p-3">
              <span className={`mt-0.5 inline-flex h-7 shrink-0 items-center gap-1.5 rounded-md px-2 text-[0.9rem] font-semibold ${STATUS_PAPER[r.status]}`}><StatusIcon status={r.status} /><span className="mid">{STATUS_WORDS[r.status]}</span></span>
              <span className="min-w-0"><b className="font-semibold">{quote(r.factId).quote}</b><span className="block text-[0.98rem] text-soft">{r.reason}{r.rewriteQuote && r.status === "changed" && <> It says: &ldquo;{r.rewriteQuote}&rdquo;</>}</span></span>
            </li>
          ))}
        </ul>
        {result.added.map((a) => <p key={a.type + a.quote} className="mt-3"><b>Not in the original:</b> {a.quote}{a.sumOf && <>. It equals {a.sumOf.join(" + ")}. They may have been added together.</>}</p>)}
        <details className="mt-4"><summary className="font-medium underline underline-offset-4">See {words.rewrite.toLowerCase()}</summary><div className="mt-2 rounded-xl bg-paper p-4"><Marked text={rewrite} marks={replyMarks} fade={false} /></div></details>
        {message ? <Message kind={kind} text={message} /> : <p className="mt-5 rounded-xl bg-[#d5efda] p-4 font-semibold">{result.keptCount === result.totalCount ? "All your facts are there. Nothing to correct." : "Nothing is clearly missing. Please read the unsure ones yourself."}</p>}
        <p className="mt-5 text-[0.95rem] text-soft">We check amounts, dates, times, reference numbers and one request. Please read the rest yourself.{kind !== "complaint" && " We tested this on complaints only. Do not use it for medical or legal documents."}</p>
      </div>
    </div>
  );
}

function Message({ kind, text }: { kind: Kind; text: string }) {
  const [copied, setCopied] = useState<"copy" | "whatsapp" | "failed" | null>(null);
  const copy = async (then: "copy" | "whatsapp") => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(then);
    } catch {
      setCopied("failed");
    }
  };
  return (
    <section className="mt-6 rounded-xl bg-leaf p-4 text-white on-dark sm:p-5">
      <h3 className="text-2xl">{kind === "complaint" ? "Your correction is ready" : kind === "note" ? "Before you save this, add:" : "Put the facts back"}</h3>
      <p className="mt-3 select-all whitespace-pre-wrap rounded-lg bg-white p-3.5 text-ink">{text}</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <a className={`${main} on-dark`} href={whatsAppLink(text)} target="_blank" rel="noopener noreferrer" onClick={() => void copy("whatsapp")}><span className="mid">Send to WhatsApp</span> <ArrowIcon /></a>
        <button type="button" className={`${second} text-ink`} onClick={() => copy("copy")}><span className="mid">{copied === "copy" ? "Copied" : "Copy"}</span></button>
      </div>
      <p role="status" className="mt-3 text-[0.95rem]">
        {copied === "whatsapp" ? `Copied. Now choose ${kind === "complaint" ? "the chat where you complained" : "who to send it to"}, check the message and press send. If the message box is empty, paste it there.`
          : copied === "failed" ? "Your browser did not let us copy. Press and hold the message above to copy it yourself."
          : "WhatsApp opens with your message in it. You choose the chat and press send. We do not keep a copy."}
      </p>
    </section>
  );
}
