// Saves a check in the notebook format of Irys (F10), so their tool can open it: @iqidis/blackboard-mcp 0.2.4, .blackboard/<id>/state.json.
// Rules: docs/TECH_SPEC.md, section 10. Private numbers are hidden. A test compares this with Irys's own code.
import { mask, type Tokens } from "../engine/mask";
import type { CheckResult, FactType, Status } from "../engine/types";

const NAME: Record<FactType, string> = { amount: "Amount", promised_date: "Promised date", date: "Date", time: "Time", reference: "Reference number", request: "Request" };
const LABEL: Record<Status, string> = { kept: "kept", changed: "changed", not_found: "not found", not_sure: "not sure" };

/** Fixed values, not chances. Code compared the values; an AI or simple rules looked for the request; a person must decide when we are not sure. */
export const CONFIDENCE = { code: 1, request: 0.7, notSure: 0.5 };

export interface NewEntry {
  type: "observation" | "gap";
  label: string;
  content: string;
  source: { document: string; section: string; evidence: string } | null;
  confidence: number;
  tags: string[];
  opens_questions: string[];
  supports_entries: string[];
  contradicts_entries: string[];
}

/** What we found, as entries. e1 to en are the facts; each answer comes after them and points back to its fact. */
export function findings(check: CheckResult, original: string, rewrite: string): { original: string; rewrite: string; entries: NewEntry[] } {
  const tokens: Tokens = new Map();
  const texts = { original: mask(original, tokens), rewrite: mask(rewrite, tokens) };
  // A quote alone does not show that a number is private, so the numbers hidden in the texts are hidden here first.
  const hidden = [...tokens].sort((a, b) => b[1].length - a[1].length);
  const hide = (text: string) => mask(hidden.reduce((t, [token, words]) => t.replaceAll(words, token), text), tokens);
  const entry = (e: Partial<NewEntry> & Pick<NewEntry, "type" | "label" | "content" | "confidence">): NewEntry => ({
    source: null, tags: [], opens_questions: [], supports_entries: [], contradicts_entries: [], ...e,
  });
  const from = (document: string, words: string) => ({ document, section: "", evidence: hide(words) });

  const shown = check.results.map((r) => ({ ...r, fact: check.facts.find((f) => f.id === r.factId)! }));
  const facts = shown.map(({ fact }) =>
    entry({ type: "observation", label: NAME[fact.type], content: `${NAME[fact.type]} in the original: ${hide(fact.quote)}`, source: from("doc_1", fact.quote), confidence: CONFIDENCE.code, tags: ["fact", fact.type] }));
  const answers = shown.map(({ fact, status, reason, rewriteQuote }, i) => {
    const id = `e${i + 1}`;
    const about = { label: `${NAME[fact.type]} ${LABEL[status]}`, tags: [status, fact.type], confidence: fact.type === "request" ? CONFIDENCE.request : CONFIDENCE.code };
    const said = `${NAME[fact.type]} "${hide(fact.quote)}" (${id}): ${LABEL[status]}. ${hide(reason)}`;
    if (status === "not_found") return entry({ ...about, type: "gap", content: said, opens_questions: [`Where is the ${NAME[fact.type].toLowerCase()} "${hide(fact.quote)}" in the rewritten version?`] });
    if (status === "not_sure") return entry({ ...about, type: "gap", content: said, confidence: CONFIDENCE.notSure, tags: [...about.tags, "needs-human"], source: rewriteQuote ? from("doc_2", rewriteQuote) : null });
    return entry({ ...about, type: "observation", content: said, source: from("doc_2", rewriteQuote!), [status === "kept" ? "supports_entries" : "contradicts_entries"]: [id] });
  });
  const added = check.added.map((a) =>
    entry({
      type: "observation", label: `${NAME[a.type]} not in the original`, confidence: CONFIDENCE.code, tags: ["not-in-original", a.type], source: from("doc_2", a.quote),
      content: `${hide(a.quote)} is in the rewritten version and not in the original.${a.sumOf ? ` It equals ${a.sumOf.join(" + ")}.` : ""} New things can be correct.`,
    }));
  return { ...texts, entries: [...facts, ...answers, ...added] };
}

/** The whole file. The changes to status, confidence and questions are the ones Irys's tool makes when it adds the same entries. */
export function board(check: CheckResult, original: string, rewrite: string, id: string, now: Date) {
  const { entries, ...texts } = findings(check, original, rewrite);
  const saved = entries.map((e, i) => ({
    id: `e${i + 1}`, ...e, status: "active" as "active" | "disputed", created_by: "kahasuna", iteration: 0, supersedes_entries: [] as string[], addresses_signals: [] as string[],
  }));
  for (const e of saved) {
    for (const target of saved.filter((t) => e.supports_entries.includes(t.id))) target.confidence = Math.min(1, target.confidence + 0.05);
    for (const target of saved.filter((t) => e.contradicts_entries.includes(t.id))) Object.assign(target, { status: "disputed", confidence: Math.max(0, target.confidence - 0.15) });
  }
  const signals = saved.flatMap((e) => e.opens_questions.map((content) => ({ content, origin_entry: e.id })))
    .filter((s, i, all) => all.findIndex((o) => o.content.toLowerCase() === s.content.toLowerCase()) === i)
    .map((s, i) => ({ id: `s${i + 1}`, type: "question", ...s, priority: "medium", status: "open", addressed_by: null, iteration_created: 0 }));
  const document = (n: number, name: string, text: string) => ({ id: `doc_${n}`, name, text, sections: [], sections_read: [], read_status: "fully_read" });
  const time = now.toISOString();
  return {
    id, task: "Kahasuna check: which facts of the original are still in the rewritten version?", iteration: 0, entries: saved, signals,
    documents: [document(1, "Original", texts.original), document(2, "Rewritten version", texts.rewrite)],
    metadata: { made_by: "kahasuna", kind: check.kind, mode: check.mode, kept: check.keptCount, total: check.totalCount },
    created_at: time, updated_at: time,
  };
}
