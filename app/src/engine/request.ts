// Finds and compares the request without AI, by looking for action words. It is careful: when in doubt it says "not sure".
import type { RequestAnswer } from "./types";

const ACTIONS: Record<string, RegExp> = {
  refund: /refund|give (?:it|my money|the money) back|reimburs|money back|pay (?:me|us) back|\b(?:return|send back)\b[^.]*\b(?:money|deposit|advance|amount|fee|payment)|(?:paisa|paise|payment|advance|deposit|ek)\b[^.]*\b(?:wapas|bhej)|रिफंड|पैसे? वापस/i,
  replace: /replac|exchange|badal|\b(?:naya|nayi|new)\b[^.]*\b(?:de do|dijiye|dedo|chahiye)|बदल/i,
  repair: /repair|\bfix(?:ed|ing)?\b|theek kar|thik kar|working condition|lens dobara|ठीक कर/i,
  cancel: /cancel|\bclose the\b|band kar|रद्द/i,
  correct: /\bcorrect|rectif|sahi kar|sudhar|सुधार/i,
  reverse: /revers/i,
  reconnect: /reconnect|restor|bring back|chalu kar|चालू कर/i,
  callback: /call (?:me |us )?back|call me\b/i,
  send: /\bsen[dt]\b|\bsending\b|deliver|bhej|pahuncha|भेज/i,
  submit: /submit|jama kar|जमा/i,
  check: /\b(?:check|test|inspect)\b (?:kar|the meter)|जांच|जाँच/i,
  release: /releas/i,
  confirm: /\bconfirm|\breply\b|\bshare\b/i,
};
const ASK = /\b(?:please|pls|plz|kindly|make sure|ensure|(?:can|could|will|would) you|you (?:should|must|have to|need to|refund|replace|repair|return|cancel)|i(?:'d| would) like|i am asking|i'm asking|arrange|request you|want you to|i want|i need|we need|need|give (?:it|me)|wants?|chahiye|dijiye|dijiyega|kijiye|kar ?do|de ?do|karo|karao|karwao|karwa ?do|bhejo|kripya|lagaiye)\b|कृपया|दीजिए|चाहिए|करें/i;
const IMPERATIVE = /^(?:refund|return|replace|repair|fix|cancel|correct|reverse|restore|send|deliver|submit|confirm|share|call|close|bring|pay)\b/i;
const REFUSE = /\b(?:not looking for|do not want|don'?t want|not asking for|nahi chahiye|nahin chahiye|mat)\b/i;
const NEGATIVE = /\b(?:not|cannot|can'?t|unable|won'?t|declin\w*|reject\w*|nahi|nahin|refus\w*)\b|नहीं/i;
const WALLET = /\b(?:wallet|coupon|voucher|credit note|store credit|points)\b/i;

const actionsIn = (text: string) => Object.keys(ACTIONS).filter((name) => ACTIONS[name].test(text));

/** Sentences with their place kept, so each one is still an exact part of the text. */
export function sentences(text: string): string[] {
  return text
    .split(/(?<=[!?।\n]|(?<!\b(?:rs|nos?|mr|mrs|ms|dr|smt|i\.e|e\.g|vs|approx|pvt|ltd))\.)(?=\s|$)/iu)
    .map((s) => s.trim())
    .filter(Boolean);
}

/** The sentence that most looks like a request, or null. */
export function findRequest(text: string): string | null {
  let best: { score: number; quote: string } | null = null;
  for (const sentence of sentences(text)) {
    const actions = actionsIn(sentence).length;
    const starts = IMPERATIVE.test(sentence);
    const asks = ASK.test(sentence) || starts;
    if (!asks || !actions) continue;
    const score = 2 + (/\b(?:please|pls|plz|kindly)\b/i.test(sentence) || starts ? 1 : 0) - (REFUSE.test(sentence) ? 1.5 : 0);
    const please = /\b(?:please|pls|plz|kindly)\s+/i.exec(sentence);
    let quote = please ? sentence.slice(please.index + please[0].length) : sentence;
    quote = quote.replace(/[\s.!।]+$/u, "");
    if (quote.length >= 4 && (!best || score >= best.score)) best = { score, quote };
  }
  return best?.quote ?? null;
}

/** "kept" only when the same action word is in the rewrite. Anything else needs a person. */
export function compareRequestByRules(request: string, rewrite: string): RequestAnswer {
  const wanted = actionsIn(request);
  for (const sentence of sentences(rewrite)) {
    const same = actionsIn(sentence).some((action) => wanted.includes(action));
    const otherWay = WALLET.test(sentence) && !WALLET.test(request) && !/\bnot\b/i.test(sentence); // a wallet credit is not a bank refund
    const refused = NEGATIVE.test(sentence) && !NEGATIVE.test(request);
    if (same && !otherWay && !refused) return { status: "kept", quote: sentence };
  }
  return { status: "not_sure", quote: null };
}

/** The person asked for two or more things, and one sentence of the rewrite has them all. Then an AI answer of "not there" is doubtful. */
export function hasEveryAction(request: string, rewrite: string): boolean {
  const wanted = actionsIn(request);
  return wanted.length > 1 && sentences(rewrite).some((s) => (!NEGATIVE.test(s) || NEGATIVE.test(request)) && wanted.every((action) => ACTIONS[action].test(s)));
}
