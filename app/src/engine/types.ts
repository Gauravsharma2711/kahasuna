export const KINDS = ["complaint", "note", "summary", "notice", "other"] as const;
export type Kind = (typeof KINDS)[number];
export type FactType = "amount" | "promised_date" | "date" | "time" | "reference" | "request";
export type Status = "kept" | "changed" | "not_found" | "not_sure";
export type Mode = "ai" | "basic" | "sample";

export interface Fact {
  id: string;
  type: FactType;
  quote: string; // exact words from the original
  normalized: string; // comparable form
  included: boolean;
  editedByUser: boolean;
}

export interface FactResult {
  factId: string;
  status: Status;
  rewriteQuote: string | null; // exact words from the rewrite; required for kept and changed
  reason: string;
}

export interface AddedItem {
  type: "amount" | "date" | "time" | "reference";
  quote: string;
  sumOf: string[] | null; // quotes from the original
}

export interface CheckResult {
  kind: Kind;
  mode: Mode;
  facts: Fact[];
  results: FactResult[];
  added: AddedItem[];
  keptCount: number;
  totalCount: number;
}

/** What the AI, or the basic rules, say about the request. */
export interface RequestAnswer {
  status: Status;
  quote: string | null;
}
