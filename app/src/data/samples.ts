// The built-in examples. Everything here is made up, and the page says so. Text and results: docs/TECH_SPEC.md, section 8.
import { compareFacts } from "../engine/compare";
import { chooseFacts } from "../engine/facts";
import type { CheckResult, FactType, Kind, RequestAnswer, Status } from "../engine/types";

export interface Sample {
  original: string;
  rewrite: string;
  request: string | null; // exact words from the original
  requestAnswer: RequestAnswer | null; // saved, so the sample needs no AI
  expected: [type: FactType, quote: string, status: Status, rewriteQuote: string | null][];
  added: { quote: string; sumOf: string[] | null }[];
  headline: string;
}

const complaint =
  "Hi, I returned the mixer grinder from order KH-48213 on 2 December. Your agent promised that ₹4,999 would be refunded by 12 December. It is now 20 December and nothing has come. Please refund the money to my bank account, not as wallet credit.";
const refund = "refund the money to my bank account, not as wallet credit";

export const SAMPLES: Record<Kind, Sample> = {
  complaint: {
    original: complaint,
    rewrite:
      "Dear customer, we have noted your concern about order KH-48213. A wallet credit of ₹4,999 will be processed soon. Thank you for your patience.",
    request: refund,
    requestAnswer: { status: "changed", quote: "A wallet credit of ₹4,999 will be processed soon" },
    expected: [
      ["amount", "₹4,999", "kept", "₹4,999"],
      ["promised_date", "by 12 December", "not_found", null],
      ["reference", "KH-48213", "kept", "KH-48213"],
      ["request", refund, "changed", "A wallet credit of ₹4,999 will be processed soon"],
    ],
    added: [],
    headline: "You said 4 things. Their reply has 2.",
  },
  note: {
    original: complaint,
    rewrite:
      "Customer returned a mixer grinder, order KH-48213. Wants ₹4,999 refunded to the bank account, not as wallet credit. Agent to follow up.",
    request: refund,
    requestAnswer: { status: "kept", quote: "Wants ₹4,999 refunded to the bank account, not as wallet credit" },
    expected: [
      ["amount", "₹4,999", "kept", "₹4,999"],
      ["promised_date", "by 12 December", "not_found", null],
      ["reference", "KH-48213", "kept", "KH-48213"],
      ["request", refund, "kept", "Wants ₹4,999 refunded to the bank account, not as wallet credit"],
    ],
    added: [],
    headline: "The customer said 4 things. Your note has 3.",
  },
  summary: {
    original:
      "Hi team, the client approved ₹85,000 for the website and ₹12,000 for the photos. The first draft is due on 15 January and the final files on 30 January. Purchase order PO-77315 goes on every invoice. Neha, please send the signed contract to the client.",
    rewrite:
      "The client approved ₹97,000 for the website and photos. The first draft is due on 15 January. Invoices need PO-77315. Neha will send the signed contract to the client.",
    request: "send the signed contract to the client",
    requestAnswer: { status: "kept", quote: "Neha will send the signed contract to the client" },
    expected: [
      ["amount", "₹85,000", "not_sure", null],
      ["amount", "₹12,000", "not_sure", null],
      ["date", "15 January", "kept", "15 January"],
      ["date", "30 January", "not_found", null],
      ["reference", "PO-77315", "kept", "PO-77315"],
      ["request", "send the signed contract to the client", "kept", "Neha will send the signed contract to the client"],
    ],
    added: [{ quote: "₹97,000", sumOf: ["₹85,000", "₹12,000"] }],
    headline: "The original has 6 facts. The summary has 3.",
  },
  notice: {
    original:
      "The semester exam form closes on 10 January. The fee is ₹1,850. A late fee of ₹500 applies after that date. Write form number EX-20418 on the receipt. Submit the receipt at the exam office.",
    rewrite: "Guys, the exam form closes on 20 January. Fee is ₹1,850. Submit the receipt at the exam office.",
    request: "Submit the receipt at the exam office",
    requestAnswer: { status: "kept", quote: "Submit the receipt at the exam office" },
    expected: [
      ["amount", "₹1,850", "kept", "₹1,850"],
      ["amount", "₹500", "not_found", null],
      ["date", "10 January", "changed", "20 January"],
      ["reference", "EX-20418", "not_found", null],
      ["request", "Submit the receipt at the exam office", "kept", "Submit the receipt at the exam office"],
    ],
    added: [],
    headline: "The notice has 5 facts. The forward has 2.",
  },
  other: {
    original:
      "As agreed on the call: the logo and menu design is ₹18,000. You pay ₹6,000 in advance. I deliver by 5 February, with three rounds of changes.",
    rewrite: "Logo and menu design: ₹18,000. Advance: ₹9,000. Delivery by 5 February.",
    request: null,
    requestAnswer: null,
    expected: [
      ["amount", "₹18,000", "kept", "₹18,000"],
      ["amount", "₹6,000", "changed", "₹9,000"],
      ["date", "5 February", "kept", "5 February"],
    ],
    added: [],
    headline: "The original has 3 facts. The rewrite has 2.",
  },
};

/** The result of a sample, with no AI and no network. */
export function checkSample(kind: Kind, today = new Date()): CheckResult {
  const { original, rewrite, request, requestAnswer } = SAMPLES[kind];
  const facts = chooseFacts(kind, original, null, today).filter((f) => f.type !== "request");
  if (request) facts.push({ id: `request-${facts.length + 1}`, type: "request", quote: request, normalized: request, included: true, editedByUser: false });
  facts.sort((a, b) => Number(b.included) - Number(a.included)); // the ticked ones first
  return compareFacts({ kind, mode: "sample", facts, original, rewrite, request: requestAnswer, today });
}
