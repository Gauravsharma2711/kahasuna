"use client";

import { useEffect, useId, useRef, useState } from "react";
import { aiReadyAt, checkRewrite, findFacts } from "@/ai/client";
import { MAX_TEXT } from "@/ai/schemas";
import { count } from "@/count/events";
import { SAMPLES, checkSample } from "@/data/samples";
import { compareFacts, headline } from "@/engine/compare";
import { MAX_FACTS, typedFact, usesMustKeep } from "@/engine/facts";
import { confirmation, correction, type Tone } from "@/engine/messages";
import { KINDS, type CheckResult, type Fact, type FactResult, type FactType, type Kind, type Mode, type Status } from "@/engine/types";
import { aiIsOn, switchAi, useAi } from "./ai-switch";
import { Parrot } from "./art";
import { main } from "./buttons";
import { ArrowIcon, StatusIcon } from "./icons";
import { Keep } from "./keep";
import { KIND_WORDS, OPEN_KIND, STATUS_WORDS, TYPE_WORDS } from "./kinds";
import { Send } from "./send";

const PAPER: Record<FactType, string> = { amount: "bg-marigold", promised_date: "bg-lotus", date: "bg-lotus", time: "bg-lotus", reference: "bg-sky", request: "bg-[#c4e6c9]" };
const STATUS_PAPER: Record<Status, string> = { kept: "bg-[#d5efda] text-leaf", changed: "bg-marigold text-ink", not_found: "bg-beak text-white", not_sure: "bg-sky text-ink" };
const box = "w-full resize-y rounded-xl border border-ink/25 bg-paper/60 px-3.5 py-3 leading-relaxed placeholder:text-soft";

/**
 * Our rules answer at once. The AI then reads the same text: it is still reading, it agreed, it changed the list,
 * it has a different list but the user already edited ours, it could not help, or the user switched it off.
 */
type AiStep = "off" | "reading" | "agreed" | "changed" | "offer" | "failed" | "switched-off";
const clock = () => Date.now();
const sameFacts = (a: Fact[], b: Fact[]) => a.length === b.length && a.every((f, i) => f.type === b[i].type && f.quote === b[i].quote && f.included === b[i].included);

export function Checker() {
  const [kind, setKind] = useState<Kind>("complaint");
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [original, setOriginal] = useState(SAMPLES.complaint.original);
  const [rewrite, setRewrite] = useState(SAMPLES.complaint.rewrite);
  const [facts, setFacts] = useState<Fact[]>([]);
  const [ai, setAi] = useState<AiStep>("off");
  const [result, setResult] = useState<CheckResult | null>(null);
  const [shown, setShown] = useState(0); // counts the checks, so each result starts its own animation
  const [late, setLate] = useState(0); // how many seconds after the first result the AI answered about the request; Infinity while it reads
  const [offer, setOffer] = useState<Fact[]>([]); // the AI's list, when the user has already edited ours
  const [restUntil, setRestUntil] = useState(0);
  const turn = useRef(0); // goes up when the user moves on, so a late AI answer is dropped
  const edited = useRef(false); // the user changed the list, so the AI must not replace it without asking
  const began = useRef(0);
  const top = useRef<HTMLDivElement>(null);
  const id = useId();
  const words = KIND_WORDS[kind];
  const sample = SAMPLES[kind];
  const isSample = original === sample.original;
  const useSaved = isSample && rewrite === sample.rewrite; // a check of a sample is not counted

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
    turn.current++;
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

  const resting = () => setRestUntil(aiReadyAt() > Date.now() ? aiReadyAt() : 0);
  const find = async () => {
    const mine = ++turn.current;
    edited.current = false;
    if (!isSample && rewrite === sample.rewrite) setRewrite("");
    if (isSample) {
      setFacts(checkSample(kind).facts);
      setAi("off");
      return go(2);
    }
    const quick = await findFacts(kind, original, false);
    setFacts(quick.facts);
    setAi(aiIsOn() ? "reading" : "switched-off");
    setRestUntil(0);
    go(2);
    if (!aiIsOn()) return;
    const better = await findFacts(kind, original);
    if (mine !== turn.current) return;
    if (better.mode !== "ai") setAi("failed");
    else if (sameFacts(quick.facts, better.facts)) setAi("agreed");
    else if (edited.current) {
      setOffer(better.facts);
      setAi("offer");
    } else {
      setFacts(better.facts);
      setAi("changed");
    }
    resting();
  };
  const check = async () => {
    const mine = ++turn.current;
    setAi((now) => (now === "reading" ? "off" : now));
    setShown(mine);
    began.current = clock();
    const request = facts.find((f) => f.type === "request" && f.included);
    // The sample needs no AI: its answer about the request is saved.
    if (!useSaved) count("check_finished");
    if (useSaved && request?.quote === (sample.request ?? undefined)) {
      setResult(compareFacts({ kind, mode: "sample", facts, original, rewrite, request: sample.requestAnswer, today: new Date() }));
      setLate(0);
      return go(3);
    }
    // Code has compared everything except the request already. Only that one answer waits for the AI.
    setResult(await checkRewrite(kind, original, rewrite, facts, false));
    const askAi = !!request && aiIsOn();
    setLate(askAi ? Infinity : 0);
    go(3);
    if (!askAi) return resting();
    const full = await checkRewrite(kind, original, rewrite, facts);
    if (mine !== turn.current) return;
    setResult(full);
    answered();
    resting();
  };
  const answered = () => setLate((clock() - began.current) / 1000);
  const change = (fact: Fact) => {
    edited.current = true;
    setFacts((all) => all.map((f) => (f.id === fact.id ? fact : f)));
  };
  const add = (fact: Fact) => {
    edited.current = true;
    setFacts((all) => [...all, fact]);
  };
  /** With the user's own text, only the words on the page change. With a sample, the next sample opens. */
  const pickKind = (next: Kind) => (isSample || !original.trim() ? load(next) : setKind(next));
  const switched = (on: boolean) => {
    switchAi(on);
    if (on || step !== 2 || isSample) return;
    turn.current++; // an answer that is still on its way is dropped
    setAi("switched-off");
  };
  const back = (to: 1 | 2 | 3) => {
    turn.current++;
    setAi((now) => (now === "reading" ? "off" : now));
    setStep(to);
  };
  const ticked = facts.some((f) => f.included);

  return (
    <div ref={top} tabIndex={-1} id="check" data-card className="relative w-full scroll-mt-24 rounded-[1.75rem] border-[7px] border-white/50 bg-white bg-clip-padding shadow-[0_24px_60px_-18px_rgb(23_35_28/0.55)] outline-none">
      <ol className="flex gap-1 rounded-t-[1.3rem] bg-paper p-2 text-[0.95rem]">
        {[words.original, "Your facts", "What survived"].map((name, i) => {
          const n = (i + 1) as 1 | 2 | 3;
          return (
            <li key={i} className="flex-1">
              <button type="button" disabled={n > step} aria-current={n === step ? "step" : undefined} onClick={() => n !== step && back(n)}
                className={`h-full w-full rounded-lg px-2 py-2 leading-tight ${n === step ? "bg-white font-semibold shadow-sm" : n < step ? "text-ink hover:bg-white/70" : "text-soft"}`}>
                <span className="mid"><span aria-hidden="true">{n}. </span>{name}</span>
              </button>
            </li>
          );
        })}
      </ol>

      <div className="p-4 sm:p-6">
        {step === 1 ? (
          <div className="appear">
            <label className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="text-[0.95rem] text-soft">What are you checking?</span>
              <select value={kind} onChange={(e) => pickKind(e.target.value as Kind)} className="min-h-11 flex-1 rounded-lg border border-ink/25 bg-white px-3 font-medium">
                {KINDS.map((k) => <option key={k} value={k}>{KIND_WORDS[k].name}</option>)}
              </select>
            </label>
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
              <label htmlFor={`${id}-original`} className="text-lg font-semibold">{words.original}</label>
              {isSample
                ? <button type="button" className="font-medium text-beak underline underline-offset-4" onClick={() => { setOriginal(""); setRewrite(""); document.getElementById(`${id}-original`)?.focus(); }}>Use my own text</button>
                : <button type="button" className="font-medium text-beak underline underline-offset-4" onClick={() => load(kind)}>Show the sample</button>}
            </div>
            {isSample && <p className="mt-1.5"><span className="flag bg-sky">{words.sample}, made up</span></p>}
            <textarea id={`${id}-original`} className={`${box} mt-3 min-h-52`} value={original} onChange={(e) => setOriginal(e.target.value)} placeholder="Paste the full text here. English, Hindi or Hinglish." />
            <TooLong text={original} />
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <AiSwitch onChange={switched} />
              <button type="button" className={`${main} ml-auto`} disabled={!original.trim() || original.length > MAX_TEXT} onClick={find}><span className="mid">Find my facts</span> <ArrowIcon /></button>
            </div>
          </div>
        ) : step === 2 ? (
          <div className="appear">
            <h2 className="text-3xl">{facts.length ? "Is this what matters?" : ai === "reading" ? "Still looking" : "We found no facts here"}</h2>
            <p className="mt-2 text-soft">{facts.length ? "Untick what you don't need. Fix a fact if we read it wrong." : "We look for amounts, dates, times, reference numbers and one request. Go back and paste the full message, or type a fact yourself."}</p>
            {!usesMustKeep(kind) && facts.length > MAX_FACTS && <p className="mt-2 font-medium">We found {facts.length} facts and ticked {MAX_FACTS} of them. Tick the ones you care about.</p>}
            <AiLine ai={ai} restUntil={restUntil} onUse={() => { setFacts(offer); setAi("changed"); }} />
            <ul className="mt-4 grid gap-2">{facts.map((f) => <FactCard key={f.id} fact={f} onChange={change} onEdit={() => { edited.current = true; }} />)}</ul>
            <AddFact kind={kind} facts={facts} onAdd={add} />
            {facts.length > 0 && <>
              <label htmlFor={`${id}-rewrite`} className="mt-6 block text-lg font-semibold">{words.rewrite}</label>
              {isSample && rewrite === sample.rewrite && <p className="mt-1.5"><span className="flag bg-sky">Sample, made up</span></p>}
              <textarea id={`${id}-rewrite`} className={`${box} mt-2 min-h-32`} value={rewrite} onChange={(e) => setRewrite(e.target.value)} placeholder="Paste it here" />
              <TooLong text={rewrite} />
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3"><AiSwitch onChange={switched} /><button type="button" className={`${main} ml-auto`} disabled={!ticked || !rewrite.trim() || rewrite.length > MAX_TEXT} onClick={check}><span className="mid">{words.check}</span> <ArrowIcon /></button></div>
              {kind === "complaint" && ticked && (
                <details className="mt-5 border-t border-ink/15 pt-4">
                  <summary className="font-medium underline underline-offset-4">No reply yet? Ask them to confirm these facts</summary>
                  <Send kind={kind} title="Send this first" texts={[{ name: "Confirm", text: confirmation(facts)! }]} quiet counted={!isSample} />
                </details>
              )}
            </>}
          </div>
        ) : result && <Result key={shown} kind={kind} original={original} rewrite={rewrite} result={result} counted={!useSaved} late={late} onSkip={() => { turn.current++; answered(); }} restUntil={restUntil} />}
        <p className="mt-5 text-[0.95rem] text-soft">We check amounts, dates, times, reference numbers and one request. Please read the rest yourself.{kind !== "complaint" && " We tested this on complaints only. Do not use it for medical or legal documents."}</p>
      </div>
    </div>
  );
}

/** Never cut a text without telling: a fact could be in the part that is gone. */
function TooLong({ text }: { text: string }) {
  if (text.length <= MAX_TEXT) return null;
  return <p role="alert" className="mt-2 font-medium text-beak">This text has {text.length.toLocaleString("en-IN")} characters. We can check {MAX_TEXT.toLocaleString("en-IN")} at a time. Please keep only the part that matters.</p>;
}

function AiSwitch({ onChange }: { onChange: (on: boolean) => void }) {
  const on = useAi();
  return (
    <button type="button" role="switch" aria-checked={on} onClick={() => onChange(!on)} className="flex min-w-0 flex-1 basis-52 items-center gap-3 py-1 text-left text-[0.95rem] leading-snug">
      <span aria-hidden="true" className={`flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition-colors ${on ? "justify-end bg-leaf" : "bg-[#6f7269]"}`}><span className="size-5 rounded-full bg-white" /></span>
      <span><b className="font-semibold">AI help is {on ? "on" : "off"}</b><span className="block text-soft">{on ? "We hide private numbers from it." : "Your text stays in this browser."}</span></span>
    </button>
  );
}

const ADDABLE: FactType[] = ["amount", "promised_date", "date", "time", "reference", "request"];

/** For a fact we missed. Code must be able to read it. */
function AddFact({ kind, facts, onAdd }: { kind: Kind; facts: Fact[]; onAdd: (fact: Fact) => void }) {
  const [type, setType] = useState<FactType>("amount");
  const [words, setWords] = useState("");
  const [problem, setProblem] = useState(false);
  const types = ADDABLE.filter((t) => (t !== "promised_date" || usesMustKeep(kind)) && (t !== "request" || !facts.some((f) => f.type === "request"))); // we check one request
  const chosen = types.includes(type) ? type : "amount";
  const save = () => {
    const typed = typedFact(`added-${facts.length + 1}`, chosen, words, new Date());
    if (!typed) return setProblem(true);
    onAdd(typed);
    setWords("");
    setProblem(false);
  };
  return (
    <details className="mt-3">
      <summary className="py-1 font-medium underline underline-offset-4">Add a fact we missed</summary>
      <form className="mt-2 flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); save(); }}>
        <select aria-label="Kind of fact" value={chosen} onChange={(e) => { setType(e.target.value as FactType); setProblem(false); }} className="min-h-11 rounded-lg border border-ink/40 bg-white px-2.5">
          {types.map((t) => <option key={t} value={t}>{TYPE_WORDS[t]}</option>)}
        </select>
        <input aria-label="The fact" value={words} maxLength={300} onChange={(e) => { setWords(e.target.value); setProblem(false); }} className="min-h-11 min-w-0 flex-1 basis-36 rounded-lg border border-ink/40 bg-white px-3" />
        <button className="min-h-11 rounded-lg bg-ink px-4 font-medium text-white"><span className="mid">Add</span></button>
      </form>
      {problem && <Unreadable type={chosen} />}
    </details>
  );
}

const Unreadable = ({ type }: { type: FactType }) => (
  <p role="alert" className="mt-1.5 font-medium">We can&rsquo;t read {type === "amount" ? "an amount" : `a ${TYPE_WORDS[type].toLowerCase()}`} here. Please write it another way.</p>
);

/** What the AI did with the list of facts. */
function AiLine({ ai, restUntil, onUse }: { ai: AiStep; restUntil: number; onUse: () => void }) {
  if (ai === "off") return null;
  if (ai === "failed" || ai === "switched-off") return <ModeLine mode="basic" restUntil={restUntil} />;
  return (
    <p role="status" className="mt-3 flex items-center gap-3 rounded-xl bg-sky/45 px-3.5 py-2.5">
      {ai === "reading" && <Parrot className="h-9 shrink-0 motion-safe:animate-[float_0.7s_ease-in-out_infinite_alternate]" />}
      <span>{ai === "offer" ? <>The AI made a different list. We kept yours. <button type="button" className="font-medium underline underline-offset-4" onClick={onUse}>Use the AI&rsquo;s list</button></> : ai === "reading" ? "Our own rules look first. The AI is reading your text too. You can carry on." : ai === "agreed" ? "The AI read it too, and agrees with this list." : "The AI read it too, and changed this list. Please look again."}</span>
    </p>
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
  const on = useAi();
  if (mode !== "basic") return null;
  if (!on) return <p className="mt-3 rounded-xl bg-sky/45 px-3.5 py-2.5">AI is off. Your text stays in this browser. Our own rules did this check, so please look at the facts with extra care.</p>;
  const left = Math.ceil((restUntil - now) / 1000);
  return (
    <p className="mt-3 rounded-xl bg-sky/45 px-3.5 py-2.5">
      {left > 0 ? <>The free AI is resting, so our own rules did this check. It is back in <b>{left < 120 ? `${left} seconds` : `about ${Math.ceil(left / 60)} minutes`}</b>.</> : restUntil ? "Our own rules did this check. The AI is ready again: go back one step to use it." : "The AI did not take part, so our own rules did this check. Please look at the facts with extra care."}
    </p>
  );
}

function FactCard({ fact, onChange, onEdit }: { fact: Fact; onChange: (fact: Fact) => void; onEdit: () => void }) {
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
          <button type="button" className="px-1 py-2 text-[0.95rem] font-medium underline underline-offset-4" onClick={() => { onEdit(); setDraft(fact.quote); }} aria-label={`Fix ${name}: ${fact.quote}`}>Fix</button>
        </div>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); save(); }}>
          <label className="block text-[0.95rem]">{name}
            <input autoFocus className="mt-1 w-full rounded-lg border border-ink/40 bg-white px-3 py-2 font-semibold" value={draft} onChange={(e) => { setDraft(e.target.value); setProblem(false); }} />
          </label>
          {problem && <Unreadable type={fact.type} />}
          <div className="mt-2 flex gap-4"><button className="rounded-lg bg-ink px-4 py-1.5 font-medium text-white">Save</button><button type="button" className="font-medium underline underline-offset-4" onClick={() => { setDraft(null); setProblem(false); }}>Cancel</button></div>
        </form>
      )}
    </li>
  );
}

interface Mark { quote: string; status: Status | "reading"; delay: number }

/** The text with its facts marked. A fact that is not kept fades out, one by one, and leaves a pale crossed-out gap. */
function Marked({ text, marks, fade }: { text: string; marks: Mark[]; fade: boolean }) {
  const parts: React.ReactNode[] = [];
  let at = 0;
  const placed = marks.map((m) => ({ ...m, start: text.indexOf(m.quote) })).filter((m) => m.start >= 0).sort((a, b) => a.start - b.start);
  for (const m of placed) {
    if (m.start < at) continue; // two facts share the same words
    parts.push(text.slice(at, m.start));
    const lost = fade && (m.status === "changed" || m.status === "not_found");
    parts.push(
      <mark key={m.start} style={lost ? { animation: `fade-fact 1.1s ${m.delay}s both` } : undefined}
        className={`rounded-md box-decoration-clone px-1 py-0.5 text-inherit ${lost ? "border border-dashed border-beak bg-transparent text-[#6a6255] line-through decoration-beak" : m.status === "changed" ? "bg-marigold" : m.status === "not_sure" ? "bg-sky" : m.status === "reading" ? "bg-sky motion-safe:animate-pulse" : "bg-[#d5efda]"}`}>{m.quote}</mark>,
    );
    at = m.start + m.quote.length;
  }
  parts.push(text.slice(at));
  return <p className="whitespace-pre-wrap leading-[1.75]">{parts}</p>;
}

interface ResultProps { kind: Kind; original: string; rewrite: string; result: CheckResult; counted: boolean; late: number; onSkip: () => void; restUntil: number }

function Result({ kind, original, rewrite, result, counted, late, onSkip, restUntil }: ResultProps) {
  const words = KIND_WORDS[kind];
  const theirs = words.rewrite[0].toLowerCase() + words.rewrite.slice(1);
  const [marked, setMarked] = useState<ReadonlySet<string>>(new Set());
  const waiting = late === Infinity; // the AI is still reading the reply for the request
  const fact = new Map(result.facts.map((f) => [f.id, f]));
  const isRequest = (r: FactResult) => fact.get(r.factId)!.type === "request";
  const isLost = (r: FactResult) => r.status === "not_found" || r.status === "changed";
  // The facts fade one by one while the AI is still reading. The request goes last, and then the score appears.
  const lost = result.results.filter((r) => isLost(r) && !isRequest(r));
  const requestAt = Math.max(0.2, 0.5 + lost.length * 0.7 - late);
  const requestLost = result.results.some((r) => isLost(r) && isRequest(r));
  const wait = requestLost ? requestAt + 1.1 : lost.length ? Math.max(0.2, 0.9 + lost.length * 0.7 - late) : 0.2;
  const later = { animationDelay: `${wait}s` };
  const marks = result.results.map((r) => ({ quote: fact.get(r.factId)!.quote, status: waiting && isRequest(r) ? ("reading" as const) : r.status, delay: isRequest(r) ? requestAt : 0.5 + lost.indexOf(r) * 0.7 }));
  const replyMarks = result.results.filter((r) => r.rewriteQuote).map((r) => ({ quote: r.rewriteQuote!, status: r.status, delay: 0 }));
  const tones: [Tone, string][] = kind === "complaint" ? [["polite", "Polite"], ["firm", "Firm"], ["facts", "Only the facts"]] : [["facts", "Facts"]];
  const messages = tones.flatMap(([tone, name]) => { const text = correction(kind, result, marked, tone); return text ? [{ name, text }] : []; });
  const counts = (["kept", "changed", "not_found", "not_sure"] as const).map((s) => [s, result.results.filter((r) => r.status === s).length] as const).filter(([, n]) => n);
  const mark = (id: string) => setMarked((old) => { const next = new Set(old); if (!next.delete(id)) next.add(id); return next; });
  return (
    <div>
      <div className="appear rounded-xl bg-paper p-4"><p className="mb-1.5 font-semibold">{words.original}</p><Marked text={original} marks={marks} fade /></div>
      {waiting && (
        <div role="status" className="appear mt-5 flex items-center gap-4">
          <Parrot className="h-16 shrink-0 motion-safe:animate-[float_0.7s_ease-in-out_infinite_alternate]" />
          <p>The AI is looking for your request in {theirs}. <button type="button" className="font-medium text-beak underline underline-offset-4" onClick={onSkip}>Show the result now</button></p>
        </div>
      )}
      {!waiting && <div role="status" className="appear mt-5" style={later}>
        <h2 className="text-[2.35rem] sm:text-5xl">{headline(kind, result.keptCount, result.totalCount)}</h2>
        <p className="mt-2 text-soft">{counts.map(([s, n]) => `${n} ${STATUS_WORDS[s].toLowerCase()}`).join(", ")}</p>
      </div>}
      {!waiting && <div className="appear" style={later}>
        <ModeLine mode={result.mode} restUntil={restUntil} />
        <ul className="mt-4 grid gap-2">
          {result.results.map((r) => (
            <li key={r.factId} className="flex flex-col items-start gap-1.5 sm:flex-row sm:gap-3 rounded-xl border border-ink/15 p-3">
              <span className={`mt-0.5 inline-flex h-7 shrink-0 items-center gap-1.5 rounded-md px-2 text-[0.9rem] font-semibold ${STATUS_PAPER[r.status]}`}><StatusIcon status={r.status} /><span className="mid">{STATUS_WORDS[r.status]}</span></span>
              <span className="min-w-0"><b className="font-semibold">{fact.get(r.factId)!.quote}</b><span className="block text-[0.98rem] text-soft">{r.reason}{r.rewriteQuote && r.status === "changed" && <> It says: &ldquo;{r.rewriteQuote}&rdquo;</>}</span>
                {r.status === "not_sure" && <label className="mt-1 flex cursor-pointer items-start gap-2.5 py-1"><input type="checkbox" className="mt-1 size-5 shrink-0 accent-leaf" checked={marked.has(r.factId)} onChange={() => mark(r.factId)} />{r.rewriteQuote ? "It is different. Add it to my message." : "It is not there. Add it to my message."}</label>}
              </span>
            </li>
          ))}
        </ul>
        {result.added.length > 0 && (
          <div className="mt-4 rounded-xl border border-dashed border-ink/40 p-3">
            <h3 className="font-sans text-base font-semibold tracking-normal">Not in the original</h3>
            <ul className="mt-1 grid gap-1">
              {result.added.map((a) => <li key={a.type + a.quote}>{a.sumOf ? <><b className="font-semibold">{a.quote}</b> equals {a.sumOf.join(" + ")}. They may have been added together.</> : <><b className="font-semibold">{a.quote}</b> ({TYPE_WORDS[a.type].toLowerCase()})</>}</li>)}
            </ul>
            <p className="mt-1 text-[0.95rem] text-soft">New things can be correct. This does not change the score.</p>
          </div>
        )}
        <details className="mt-4"><summary className="font-medium underline underline-offset-4">See {theirs}</summary><div className="mt-2 rounded-xl bg-paper p-4"><Marked text={rewrite} marks={replyMarks} fade={false} /></div></details>
        {messages.length ? <Send kind={kind} title={kind === "complaint" ? "Your correction is ready" : kind === "note" ? "Before you save this, add:" : "Put the facts back"} texts={messages} original={original} counted={counted} /> : <p className="mt-5 rounded-xl bg-[#d5efda] p-4 font-semibold">{result.keptCount === result.totalCount ? "All your facts are there. Nothing to correct." : "Nothing is clearly missing. Please read the unsure ones yourself."}</p>}
        <Keep result={result} original={original} rewrite={rewrite} sample={!counted} />
      </div>}
    </div>
  );
}
