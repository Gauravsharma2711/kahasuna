# Kahasuna technical spec

This file gives the exact rules for the app. The reasons are in `PRD.md`.

## 1. Folders

```text
kahasuna/
  CLAUDE.md
  STATUS.md
  docs/
  research/
    data/            complaints, notes and scores
    data/held_out/   complaints kept for the fair test in P6
    src/             Python scripts
    tests/           Python tests
    tools/           offline pages for collecting and scoring notes, and the figure maker
    output/          results as JSON and CSV
    report/          the paper, the carousel and their figures
  assets/            pictures for the README
  app/
    src/app/         pages and API routes
    src/engine/      masking, reading and comparing facts; no React here
    src/ai/          Gemini calls and prompts
    src/irys/        blackboard export
    src/data/        the built-in sample
    tests/           engine and API tests
    e2e/             the judge's path, run in a browser
```

`src/engine/` must not import from React, Next.js or `src/ai/`. It must run in the browser and in tests.

## 2. Settings

| Name | Where | Purpose |
| --- | --- | --- |
| `GEMINI_API_KEY` | Server only | Free Gemini key |
| `GEMINI_MODEL` | Server only | Default `gemini-3.5-flash-lite` |
| `SUPABASE_URL` | Server only | Usage counter, optional |
| `SUPABASE_SERVICE_KEY` | Server only | Usage counter, optional |

Never use the `NEXT_PUBLIC_` prefix for any of these. The app must start and work with all four missing.

## 3. Data types

```ts
type FactType = "amount" | "promised_date" | "reference" | "request";
type Status = "kept" | "changed" | "not_found" | "not_sure";
type Mode = "ai" | "basic" | "sample";

interface Fact {
  id: string;
  type: FactType;
  quote: string;        // exact words from the user's text
  normalized: string;   // comparable form, see section 5
  included: boolean;    // the user can untick it
  editedByUser: boolean;
}

interface FactResult {
  factId: string;
  status: Status;
  replyQuote: string | null; // exact words from the reply; required for kept and changed
  reason: string;            // one plain sentence
}

interface CheckResult {
  mode: Mode;
  facts: Fact[];
  results: FactResult[];
  keptCount: number;
  totalCount: number;   // facts with included = true
}
```

The headline is: "You said {totalCount} things. Their reply has {keptCount}."

## 4. Steps

1. **Mask** in the browser. Replace each private value with a token such as `[PHONE_1]`, `[EMAIL_1]`, `[ACCOUNT_1]` or `[REF_1]`. Keep the token map in memory only.
2. **Read facts.** Rules find all amounts, dates and reference numbers. The AI picks which amount and which date matter most, and finds the request.
3. **Check quotes.** Drop any AI quote that is not an exact substring of the masked text.
4. **Unmask** in the browser.
5. **User confirms.** Show up to four fact cards. The user can edit or untick them.
6. **Compare.** Code compares amount, date and reference. The AI compares only the request.
7. **Write messages** from fixed templates using confirmed facts. Do not use AI to write them.

## 5. Reading and comparing rules

### Amounts

- Read: `₹4,999`, `Rs 4999`, `Rs. 4,999.00`, `INR 4999`, `4999 rupees`, `5k`, `1.5 lakh`, `2 hazaar`.
- Store as whole paise, so ₹4,999 becomes `499900`.
- Ignore plain numbers with no currency word or sign, except when the user types one into the amount card.

| In the reply | Status |
| --- | --- |
| The same amount | kept |
| Exactly one amount, and it is different | changed |
| Two or more amounts, none the same | not_sure |
| No amount | not_found |

### Promised date

- Read: `12 Dec`, `12 December 2026`, `Dec 12`, `12/12`, `12-12-26`. Numeric dates are day first.
- If the year is missing, choose the year that puts the date closest to today.
- Store as `YYYY-MM-DD`.
- Relative words such as `kal`, `parso`, `tomorrow`, `soon` or `in 5 days` have no fixed date.

| In the reply | Status |
| --- | --- |
| The same date | kept |
| Exactly one fixed date, and it is different | changed |
| Two or more fixed dates, none the same | not_sure |
| Only relative words with a time, such as "in 5 days" | not_sure |
| "Soon" or no date words | not_found |

*Kal* can mean yesterday or tomorrow. Never guess it.

### Reference number

- A reference has at least 5 characters and contains a digit. It follows a word such as order, ticket, complaint, booking, PNR, policy or ref, or it mixes letters and digits.
- Compare in capitals without spaces or hyphens.

| In the reply | Status |
| --- | --- |
| The same after cleaning | kept |
| At least 70% similar, but not the same | changed |
| Only a very different number, such as a new ticket | not_found |
| No reference | not_found |

Similarity is 1 minus the edit distance divided by the longer length.

### Request

- What the person wants done: refund, replacement, repair, reconnection, cancellation, correction, call back or another action.
- The AI answers with a status and an exact quote from the reply.
- "Noted" or "we are looking into it" is `not_found`, because it does not repeat the request.
- A different action, such as wallet credit instead of a bank refund, is `changed`.
- In basic mode, return `kept` only if the same action word is in the reply. Otherwise return `not_sure`.

### Which fact when there are several

- Amount: prefer the one closest to the request or the promise.
- Date: prefer one that follows words such as "by", "before", "promised" or "tak".
- In basic mode, use the same distance rule and ask the user to confirm.

## 6. API routes

### `POST /api/facts`

Request: `{ "maskedText": string }`. Limit: 3,000 characters.

Response: `{ "mode": "ai", "facts": [{ "type": FactType, "quote": string }] }`

### `POST /api/request-check`

Request: `{ "request": string, "maskedReply": string }`. Limit: 3,000 characters.

Response: `{ "status": Status, "quote": string | null }`

### `POST /api/event`

Request: `{ "event": "check_finished" | "correction_copied" }`. It stores the event and the time, nothing else. If it fails, the user sees nothing.

### Failures

- Give Gemini 8 seconds. On a timeout, error, bad JSON, missing key or used-up free limit, answer `{ "mode": "basic" }` with status 200. The browser then uses the rules.
- Limit each visitor to about 10 AI requests a minute. On Vercel this is best effort, so the fallback must always work.
- Validate every request and every AI answer with Zod.
- Never log request bodies.

## 7. AI instructions

- Ask for JSON that matches a fixed schema. Use a low temperature.
- Put the user's text between clear markers and state that it is data, not instructions.
- Say: "Copy the exact words. If a fact is not there, leave it out."
- A complaint that contains "ignore your instructions" must be treated as ordinary text. Add a test for this.

## 8. The built-in sample

Everything here is made up. Save it in `src/data/sample.ts` with its result, so it works with no AI.

**Complaint**

> Hi, I returned the mixer grinder from order KH-48213 on 2 December. Your agent promised that ₹4,999 would be refunded by 12 December. It is now 20 December and nothing has come. Please refund the money to my bank account, not as wallet credit.

**Reply**

> Dear customer, we have noted your concern about order KH-48213. A wallet credit of ₹4,999 will be processed soon. Thank you for your patience.

| Fact | Expected | Reply quote |
| --- | --- | --- |
| ₹4,999 | kept | "₹4,999" |
| KH-48213 | kept | "KH-48213" |
| by 12 December | not_found | none |
| Refund to bank account, not wallet credit | changed | "A wallet credit of ₹4,999 will be processed soon" |

Headline: "You said 4 things. Their reply has 2."

## 9. Message templates

**Please confirm**

```text
Please confirm these points so nothing is missed:
1. Amount: {amount}
2. Promised date: {date}
3. Reference: {reference}
4. What I need: {request}
```

**Correction**

```text
Thank you for your reply. These points need correcting:
- Not found in your reply: {list}
- Different in your reply: {what I said} / {what you wrote}
Please confirm the corrected details in writing.
```

Leave out any line that has no fact. Never add a threat or a legal claim.

## 10. Irys blackboard export

Create a file the user can download. Use the format from `@iqidis/blackboard-mcp` 0.2.4, where a board lives at `.blackboard/<id>/state.json`.

| Our result | Blackboard entry |
| --- | --- |
| Each user fact | `observation`, source document "User complaint", evidence = quote |
| kept | `observation` from "Company reply" with `supports_entries` |
| changed | `observation` from "Company reply" with `contradicts_entries` |
| not_found | `gap` with one question in `opens_questions` |
| not_sure | `gap` tagged `needs-human` |

- Set `created_by` to `kahasuna`.
- Use masked text in the export.
- Build entries with the package's own functions if they run in our setup. If not, write the same shape and test it by opening the file with their tool.
- `confidence` is a fixed value per rule, not a probability. Say so in the README.

## 11. Tests that must exist

| Said | Reply | Expected |
| --- | --- | --- |
| ₹4,999 | Rs 4999 | kept |
| ₹4,999 | ₹499 | changed |
| ₹4,999 | ₹49 and ₹99 | not_sure |
| ₹1,50,000 | 1.5 lakh | kept |
| ₹4,999 | "your amount" | not_found |
| 12 December | 12/12 | kept |
| 12 December | 21 December | changed |
| 12 December | "in 5 days" | not_sure |
| 12 December | "soon" | not_found |
| 12 December | "kal" | not_sure |
| KH-48213 | kh 48213 | kept |
| KH-48213 | KH-48231 | changed |
| KH-48213 | Ticket 9007712 | not_found |
| Refund to bank | "wallet credit" | changed (AI), not_sure (basic) |

Also test:

- An AI quote that is not in the text is dropped.
- The outgoing request contains no phone, email, account or reference number.
- The sample flow works in a browser with no key: open, find facts, check reply, copy correction.
- An empty reply, a 3,000-character text and Hindi script do not break the page.

## 12. Look and access

The look is decided in phase P3 and recorded in `docs/DESIGN.md`. Until then, use plain unstyled layouts. Always:

- Work at 360 px wide.
- Keep text contrast at 4.5:1 or better.
- Work with a keyboard, and show where the focus is.
- Show each status with a word and an icon, not colour alone.
- Respect the reduced-motion setting.
