"use client";

import { useEffect, useState } from "react";
import { aiReadyAt, checkRewrite, findFacts } from "@/ai/client";
import { MAX_TEXT } from "@/ai/schemas";
import { headline } from "@/engine/compare";
import { mask } from "@/engine/mask";
import { KINDS, type CheckResult, type Fact, type Kind, type Mode } from "@/engine/types";

const KIND_NAMES: Record<Kind, string> = {
  complaint: "Complaint and reply", note: "Customer message and note", summary: "Text and AI summary", notice: "Notice and forward", other: "Anything else",
};
const TYPE_NAMES = { amount: "Amount", promised_date: "Promised date", date: "Date", time: "Time", reference: "Reference number", request: "Request" };
const STATUS_NAMES = { kept: "✓ Kept", changed: "≠ Changed", not_found: "✗ Not found", not_sure: "? Not sure" };
const box = "mt-1 w-full rounded border border-gray-500 p-2";
const button = "mt-3 rounded bg-black px-4 py-2 text-white disabled:opacity-60";

/** Counts down while the AI rests. The rules keep working, so nothing is blocked. */
function Resting({ until }: { until: number }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const left = Math.ceil((until - now) / 1000);
  return (
    <p className="mt-4 rounded border border-gray-500 p-3">
      {left > 0
        ? <>The free AI limit is used up for the moment, so our own rules did this check. The AI is back in <b>{left < 120 ? `${left} seconds` : `about ${Math.ceil(left / 60)} minutes`}</b>.</>
        : <>The AI is ready again. Press the button again to use it.</>}
    </p>
  );
}

export function Try() {
  const [kind, setKind] = useState<Kind>("complaint");
  const [useAi, setUseAi] = useState(true);
  const [original, setOriginal] = useState("");
  const [rewrite, setRewrite] = useState("");
  const [found, setFound] = useState<{ mode: Mode; facts: Fact[] } | null>(null);
  const [result, setResult] = useState<CheckResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [restUntil, setRestUntil] = useState(0);

  const clear = () => {
    setFound(null);
    setResult(null);
  };
  const run = async (work: () => Promise<void>) => {
    setBusy(true);
    await work();
    setRestUntil(useAi && aiReadyAt() > Date.now() ? aiReadyAt() : 0);
    setBusy(false);
  };
  const tick = (id: string) => {
    setResult(null);
    setFound((f) => f && { ...f, facts: f.facts.map((x) => (x.id === id ? { ...x, included: !x.included } : x)) });
  };

  return (
    <main className="mx-auto max-w-2xl px-4 py-8 [overflow-wrap:anywhere]">
      <h1 className="text-2xl font-bold">Kahasuna test page</h1>
      <p className="mt-2">For testing only. Please leave out real names. Phone, email, account and reference numbers are hidden before the AI sees the text. Nothing is saved.</p>

      <label className="mt-4 block">
        What are you checking?
        <select className={box} value={kind} disabled={busy} onChange={(e) => { setKind(e.target.value as Kind); clear(); }}>
          {KINDS.map((k) => <option key={k} value={k}>{KIND_NAMES[k]}</option>)}
        </select>
      </label>
      <label className="mt-3 block">
        <input type="checkbox" checked={useAi} disabled={busy} onChange={(e) => { setUseAi(e.target.checked); clear(); }} /> Use AI
      </label>
      <label className="mt-3 block">
        1. The original message
        <textarea className={box} rows={7} maxLength={MAX_TEXT} value={original} disabled={busy} onChange={(e) => { setOriginal(e.target.value); clear(); }} />
      </label>
      <button className={button} disabled={busy || !original.trim()} onClick={() => run(async () => { setResult(null); setFound(await findFacts(kind, original, useAi)); })}>
        {busy ? "Please wait" : "Find facts"}
      </button>

      {restUntil > 0 && !busy && useAi && <Resting key={restUntil} until={restUntil} />}

      {found && (
        <section className="mt-6">
          <h2 className="text-xl font-bold">Facts found ({found.mode === "ai" ? "with AI" : "without AI"})</h2>
          {found.facts.some((f) => !f.included) && <p>We ticked the main ones. Tick any other fact you want to check.</p>}
          {found.facts.length === 0 && <p>No fact found.</p>}
          <ul>
            {found.facts.map((f) => (
              <li key={f.id} className="mt-2">
                <label><input type="checkbox" checked={f.included} disabled={busy} onChange={() => tick(f.id)} /> <b>{TYPE_NAMES[f.type]}:</b> {f.quote}</label>
              </li>
            ))}
          </ul>
          {found.mode === "ai" && <details className="mt-3"><summary>What the AI saw</summary><p className="whitespace-pre-wrap">{mask(original)}</p></details>}
          <label className="mt-4 block">
            2. The reply or rewritten version
            <textarea className={box} rows={5} maxLength={MAX_TEXT} value={rewrite} disabled={busy} onChange={(e) => { setRewrite(e.target.value); setResult(null); }} />
          </label>
          <button className={button} disabled={busy || !rewrite.trim() || !found.facts.some((f) => f.included)}
            onClick={() => run(async () => setResult(await checkRewrite(kind, original, rewrite, found.facts, useAi)))}>
            {busy ? "Please wait" : "Check"}
          </button>
        </section>
      )}

      {result && found && (
        <section className="mt-6" aria-live="polite">
          <h2 className="text-xl font-bold">{headline(kind, result.keptCount, result.totalCount)}</h2>
          <ul>
            {result.results.map((r) => (
              <li key={r.factId} className="mt-3">
                <b>{STATUS_NAMES[r.status]}:</b> {found.facts.find((f) => f.id === r.factId)!.quote}
                <br />{r.reason}{r.rewriteQuote && <> It says: “{r.rewriteQuote}”</>}
              </li>
            ))}
          </ul>
          {result.added.map((a) => (
            <p key={a.type + a.quote} className="mt-3">
              <b>Not in the original:</b> {a.quote}{a.sumOf && <>. It equals {a.sumOf.join(" + ")}. They may have been added together.</>}
            </p>
          ))}
          <p className="mt-3">We check amounts, dates, times, reference numbers and one request. Please read the rest yourself.</p>
        </section>
      )}
    </main>
  );
}
