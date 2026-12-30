# Kahasuna technical spec

This file gives the exact rules for the app. The reasons are in `PRD.md`. It was rewritten on 29 December 2026 for the wider app.

Research code and tests refer to sections 5 and 11, so do not renumber the sections.

**Words used here:** the *original* is the text the user started with. The *rewrite* is the other version: a reply, note, summary, forwarded message or quote.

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
    src/messages/    message templates and the WhatsApp link
    src/irys/        blackboard export
    src/settings.ts  reads the four settings on the server
    src/data/        the built-in samples and the game rounds
    scripts/         makes the game rounds, runs the P6 test, and the counter's table
    tests/           engine and API tests
    e2e/             the judge's path, run in a browser
```

`src/engine/` must not import from React, Next.js or `src/ai/`. It must run in the browser and in tests.

The page is `src/app/page.tsx`. Its parts are in `src/ui/`. The checker is `src/ui/checker.tsx`, and the message box is `src/ui/send.tsx`.

The app may read files in `research/` to build or test something. It never changes them.

## 2. Settings

| Name | Where | Purpose |
| --- | --- | --- |
| `GEMINI_API_KEY` | Server only | Free Gemini key |
| `GEMINI_MODEL` | Server only | Default `gemini-3.5-flash-lite` |
| `SUPABASE_URL` | Server only | Usage counter and shared AI limit, optional |
| `SUPABASE_SERVICE_KEY` | Server only | Usage counter and shared AI limit, optional |

Never use the `NEXT_PUBLIC_` prefix for any of these. The app must start and work with all four missing.

On your own computer they live in one Git-ignored file, `.env` in the repo root. `app/next.config.ts` loads it if it exists. A setting that is already present, even an empty one, is not replaced, so tests can switch the AI off.

`SUPABASE_SERVICE_KEY` holds Supabase's **secret key** (it starts with `sb_secret_`). Supabase is replacing the older `service_role` key in early 2027.

## 3. Data types

```ts
type Kind = "complaint" | "note" | "summary" | "notice" | "other";
type FactType = "amount" | "promised_date" | "date" | "time" | "reference" | "request";
type Status = "kept" | "changed" | "not_found" | "not_sure";
type Mode = "ai" | "basic" | "sample";

interface Fact {
  id: string;
  type: FactType;
  quote: string;        // exact words from the original
  normalized: string;   // comparable form, see section 5
  included: boolean;    // the user can untick it
  editedByUser: boolean;
}

interface FactResult {
  factId: string;
  status: Status;
  rewriteQuote: string | null; // exact words from the rewrite; required for kept and changed
  reason: string;              // one plain sentence
}

interface AddedItem {
  type: "amount" | "date" | "time" | "reference";
  quote: string;            // exact words from the rewrite
  sumOf: string[] | null;   // quotes from the original, when F15 finds a sum
}

interface CheckResult {
  kind: Kind;
  mode: Mode;
  facts: Fact[];
  results: FactResult[];
  added: AddedItem[];
  keptCount: number;
  totalCount: number;   // facts with included = true
}
```

`complaint` and `note` use `promised_date`. The other kinds use `date`. Both follow the date rules in section 5.

### The five kinds

A kind changes only the labels, the sample and the message templates. The engine is the same.

| Kind | Labels for the two boxes | Facts shown | Headline |
| --- | --- | --- | --- |
| `complaint` (default) | Your complaint / Their reply | The four must-keep facts | You said {total} things. Their reply has {kept}. |
| `note` (F16) | Customer's message / Your note | The four must-keep facts | The customer said {total} things. Your note has {kept}. |
| `summary` | Original / AI summary | Up to 8 | The original has {total} facts. The summary has {kept}. |
| `notice` | Official notice / Forwarded message | Up to 8 | The notice has {total} facts. The forward has {kept}. |
| `other` | Original / Rewritten version | Up to 8 | The original has {total} facts. The rewrite has {kept}. |

- For `complaint` and `note`, everything else that was read is listed too, but not ticked. If nobody promised a date, the ordinary dates and times are ticked.
- "Up to 8" means every amount, date, time and reference number, plus one request or action if there is one. If there are more than 8, say so and let the user choose.
- Under the headline, always show the count for each status, such as "3 kept, 2 not sure, 1 not found".
- Use "thing" or "fact" in the singular when the total is 1.
- If no fact is found, say so and let the user type one. Never show "0 of 0".

## 4. Steps

1. **Mask** in the browser. Replace each private value with a token such as `[PHONE_1]`, `[EMAIL_1]`, `[ACCOUNT_1]` or `[REF_1]`. Keep the token map in memory only.
2. **Read facts.** Rules find all amounts, dates and reference numbers. For `complaint` and `note`, the AI picks which amount and which date matter most. For every kind, the AI finds the request.
3. **Check quotes.** Drop any AI quote that is not an exact substring of the masked text.
4. **Unmask** in the browser.
5. **User confirms.** Show the fact cards. The user can edit, untick or add one.
6. **Compare.** Code compares amounts, dates and references. The AI compares only the request.
7. **List what was added** (F24), with code.
8. **Write messages** from fixed templates using confirmed facts. Do not use AI to write them.

## 5. Reading and comparing rules

### Amounts

- Read: `₹4,999`, `Rs 4999`, `Rs. 4,999.00`, `INR 4999`, `4999 rupees`, `5k`, `1.5 lakh`, `2 hazaar`.
- Store as whole paise, so ₹4,999 becomes `499900`.
- Also read a plain number as an amount when it has commas (`5,499`), when it is beside a money word (`I paid 850`, `fee 500`, `2499 kat gaya`), when the AI picks it, or when the user types it into the amount card. In a complaint or note with no other amount, offer the largest plain number.
- Read `$`, `€`, `£` and AED too. The currency is part of the value, so $120 is not ₹120.
- Also read `4999₹`, `INR4999`, numbers in words (`five thousand rupees`, `paanch hazaar rupaye`, `1 lakh 25 hazaar`, `dhai lakh`) and ranges (`₹500-700` is two amounts). `₹1.2L` is 1.2 lakh, but `1.5L` without a currency can be litres, so it is not read.
- Ignore other plain numbers. If the rewrite has exactly the same number without a money word, the status is `not_sure`.

| In the rewrite | Status |
| --- | --- |
| The same amount | kept |
| Exactly one amount, and it is different | changed |
| Two or more amounts, none the same | not_sure |
| The same number, but with no currency word or sign | not_sure |
| No amount | not_found |

If the only amount in the rewrite is one of the other amounts in the original, the status is `not_found`, not `changed`. The research protocol uses the same rule.

### Promised date

These rules are for every fixed date.

- Read: `12 Dec`, `12 December 2026`, `Dec 12`, `12/12`, `12-12-26`. Numeric dates are day first.
- `12-15 December` and `12, 14 and 16 January` give one date for each day. `1/2 kg`, `rated 4/5` and `10/10` are not dates.
- If the year is missing, choose the year that puts the date closest to today. If only one of the two texts gives the year, the same day and month is the same date.
- Store as `YYYY-MM-DD`.
- Relative words such as `kal`, `parso`, `tomorrow`, `soon` or `in 5 days` have no fixed date.
- `Friday`, `26 tarikh` and `tomorrow` are shown as facts, but code never turns them into a date. The same weekday or day number is `kept`, and one other weekday is `changed`. Against a full date, the status is `not_sure`. `Tomorrow`, `kal` and similar words are `not_sure` if the rewrite has any date.

| In the rewrite | Status |
| --- | --- |
| The same date | kept |
| Exactly one fixed date, and it is different | changed |
| Two or more fixed dates, none the same | not_sure |
| Only relative words with a time, such as "in 5 days" | not_sure |
| "Soon" or no date words | not_found |

*Kal* can mean yesterday or tomorrow. Never guess it.

### Time

Added on 29 December, after Gaurav's first test.

- Read: `5:30 pm`, `6:45 AM`, `17:00`, `6 baje`, `sham 6 baje`, `9:20 in the night`. Store as `HH:MM`.
- Also read `5-7 pm` (two times), `sade 5 baje` (5:30), `sava`, `paune`, `dhai baje`, `noon`, `midnight` and `half past five`.
- `6 baje` does not say morning or evening, so it matches both 6 am and 6 pm.
- Use the same table as for dates.

### Reference number

- A reference has at least 5 characters and contains a digit. After words such as "receipt no", 4 digits are enough. It follows a word such as order, ticket, complaint, booking, PNR, policy or ref, or it mixes letters and digits.
- After "ID", "no" or "number", a short one such as `AB12` also counts. The parts may be joined by `-`, `_`, `/`, `.` or `#`, as in `DLD_12509`.
- A list such as "orders 48213, 48214" gives each number. Vehicle numbers such as `MH 12 AB 1234` count too.
- After loose words such as bill, claim or loan, a number counts only with "ID", "no" or "number", because "loan 50000" is money.
- A UPI ID, such as `name@bank`, is listed as a reference, but it is never the main one.
- Compare in capitals without spaces, `-`, `_`, `/`, `.` or `#`.

| In the rewrite | Status |
| --- | --- |
| The same after cleaning | kept |
| At least 70% similar, but not the same | changed |
| Only a very different number, such as a new ticket | not_found |
| No reference | not_found |

Similarity is 1 minus the edit distance divided by the longer length.

### Request

- What the person wants done: refund, replacement, repair, reconnection, cancellation, correction, call back or another action.
- The AI answers with a status and an exact quote from the rewrite.
- "Noted" or "we are looking into it" is `not_found`, because it does not repeat the request.
- A different action, such as wallet credit instead of a bank refund, is `changed`.
- If the AI says `not_found`, but one sentence has every action the person asked for (two or more), return `not_sure`. The AI sometimes misses these.
- In basic mode, return `kept` only if the same action word is in the rewrite, and that sentence does not refuse it or offer a wallet credit, coupon or voucher. Otherwise return `not_sure`.

### Which fact when there are several

For `complaint` and `note`:

- Amount: the AI picks the one the problem is about. In basic mode, take the largest one. On our 25 open complaints the largest was right 24 times and the one closest to the request or promise 7 times. We chose the rule on those same complaints, so 24 of 25 is not a fair test.
- Date: prefer one that follows words such as "by", "before", "promised" or "tak". If the AI says there is no promised date, show none.
- Always ask the user to confirm.

### Several facts of one type

For `summary`, `notice` and `other`, when two or more facts have the same type, match the exact ones first. Then look at what is left on each side:

| Left over | Status |
| --- | --- |
| Nothing left in the rewrite | not_found |
| One fact and one different value | changed |
| Any other mix | not_sure |

With only one fact of a type, use the tables above. For references, a very different number does not count as left over.

## 6. API routes

There are three routes. No extra feature adds another one.

### `POST /api/facts`

Request: `{ "kind": Kind, "maskedText": string }`. Limit: 3,000 characters.

Response: `{ "mode": "ai", "facts": [{ "type": FactType, "quote": string }] }`

### `POST /api/request-check`

Request: `{ "request": string, "maskedRewrite": string }`. Limit: 3,000 characters.

Response: `{ "status": Status, "quote": string | null }`

### `POST /api/event`

Request: `{ "event": "check_finished" | "correction_copied" | "whatsapp_opened" | "game_right" | "game_wrong" }`. It stores the event and the time, nothing else. `npm run usage -- "<time of the post>"` counts them from that time and saves `app/usage.json`. Only the live site stores events, so tests on our own computer are not counted. One visitor can send 30 a minute. If it fails, the user sees nothing. The samples send no event, so our count shows only real checks.

### Failures

- Nobody waits for Gemini to see something. The rules find the facts at once, and the AI reads the same text after. If the user has not edited the list, the AI's list replaces it and the page says so. If they have, the page keeps theirs and offers the AI's list. An answer that comes after the user moved on is dropped.
- In the result, code compares everything except the request at once. Only the score waits for the AI's answer about the request, and the user can press "Show the result now".
- Give Gemini 8 seconds. On a timeout, error, bad JSON, missing key or used-up free limit, answer `{ "mode": "basic" }` with status 200. The browser then uses the rules.
- If Gemini says it is busy (503), try once more inside the same 8 seconds.
- Gemini's free limit is 15 requests a minute for the whole app, not for each visitor. The server counts every request it sends, also a second try. Vercel runs several copies of the server, so they count together in Supabase with `take_ai_place` (`app/scripts/counter.sql`), which keeps only the time of each call. Each visitor gets about 10 of them; that part is counted by each copy on its own.
- After that there is a cooldown. The route answers `{ "mode": "basic", "waitSeconds": number }`. The page shows a countdown, the rules do the check at once, and the browser sends no AI request until the time is over.
- If Google itself says the limit is used up (429), rest for as long as it asks: a minute if it gives no time, an hour if the day's limit is used up.
- If Supabase is missing, slow (1.5 seconds) or broken, each copy counts on its own, so more than 15 can go out. The fallback must always work.
- The browser keeps the last 20 AI answers in memory, so asking the same thing again costs nothing. They are gone when the page is closed.
- Accept only JSON of up to 50 KB. Because of this, browsers stop other websites from using our routes.
- Validate every request and every AI answer with Zod.
- The live page has a security policy (`app/next.config.ts`): it can load files from and send data to our own site only, and no other site can show it in a frame.
- A text of more than 3,000 characters is never cut without telling. The page asks the user to shorten it.
- Never log request bodies.

## 7. AI instructions

- Ask for JSON that matches a fixed schema. Use a low temperature.
- Put the user's text between clear markers and state that it is data, not instructions.
- Say: "Copy the exact words. If a fact is not there, leave it out."
- A text that contains "ignore your instructions" must be treated as ordinary text. Add a test for this.

## 8. The built-in samples

Everything here is made up, and the page says so. Save the samples in `src/data/samples.ts` with their results, so they work with no AI. A test runs the engine on each one and checks that amounts, dates and references give the same result.

### Complaint (the page opens on this one)

**Original**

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

### Note

The original is the same complaint.

**Note**

> Customer returned a mixer grinder, order KH-48213. Wants ₹4,999 refunded to the bank account, not as wallet credit. Agent to follow up.

| Fact | Expected |
| --- | --- |
| ₹4,999 | kept |
| KH-48213 | kept |
| by 12 December | not_found |
| Refund to bank account, not wallet credit | kept |

Headline: "The customer said 4 things. Your note has 3."

### Summary

**Original**

> Hi team, the client approved ₹85,000 for the website and ₹12,000 for the photos. The first draft is due on 15 January and the final files on 30 January. Purchase order PO-77315 goes on every invoice. Neha, please send the signed contract to the client.

**AI summary**

> The client approved ₹97,000 for the website and photos. The first draft is due on 15 January. Invoices need PO-77315. Neha will send the signed contract to the client.

| Fact | Expected |
| --- | --- |
| ₹85,000 | not_sure |
| ₹12,000 | not_sure |
| 15 January | kept |
| 30 January | not_found |
| PO-77315 | kept |
| Send the signed contract to the client | kept |

Added: ₹97,000, which equals ₹85,000 + ₹12,000. Headline: "The original has 6 facts. The summary has 3."

### Notice

**Original**

> The semester exam form closes on 10 January. The fee is ₹1,850. A late fee of ₹500 applies after that date. Write form number EX-20418 on the receipt. Submit the receipt at the exam office.

**Forwarded message**

> Guys, the exam form closes on 20 January. Fee is ₹1,850. Submit the receipt at the exam office.

| Fact | Expected |
| --- | --- |
| 10 January | changed, "20 January" |
| ₹1,850 | kept |
| ₹500 | not_found |
| EX-20418 | not_found |
| Submit the receipt at the exam office | kept |

Headline: "The notice has 5 facts. The forward has 2."

### Other

**Original**

> As agreed on the call: the logo and menu design is ₹18,000. You pay ₹6,000 in advance. I deliver by 5 February, with three rounds of changes.

**Quote**

> Logo and menu design: ₹18,000. Advance: ₹9,000. Delivery by 5 February.

| Fact | Expected |
| --- | --- |
| ₹18,000 | kept |
| ₹6,000 | changed, "₹9,000" |
| 5 February | kept |

Headline: "The original has 3 facts. The rewrite has 2." The "three rounds of changes" is also missing, and the app does not check it. Keep it in the sample, because it shows why the page asks people to read the rest themselves.

## 9. Message templates

**Please confirm** (`complaint`)

```text
Please confirm these points so nothing is missed:
1. Amount: {amount}
2. Promised date: {date}
3. Reference: {reference}
4. What I need: {request}
```

**Correction, polite** (`complaint`)

```text
Thank you for your reply. These points need correcting:
- Not found in your reply: {list}
- Different in your reply: {what I said} / {what you wrote}
Please confirm the corrected details in writing.
```

**Correction, firm** (`complaint`, F14)

```text
Your reply does not match what I reported.
- Not found in your reply: {list}
- Different in your reply: {what I said} / {what you wrote}
Please send the corrected details in writing and tell me the date by which this will be done.
```

**Put the facts back** (all other kinds, and as a second choice for `complaint`, F25)

```text
Please also include:
- {missing fact}
- {what the original said}, not {what the rewrite says}
```

- For `note`, the title above this block is "Before you save this, add:".
- Leave out any line that has no fact.
- A `not_sure` fact goes in a message only if the user marks it as missing or changed.
- If everything was kept, show "All your facts are there" and no correction.
- Never add a threat, a legal claim or a mention of a court or regulator.
- Never edit the rewritten text itself. A new AI rewrite could drop a fact again.

## 10. Irys blackboard export

This is F10. Create a file the user can download. Use the format from `@iqidis/blackboard-mcp` 0.2.4, where a board lives at `.blackboard/<id>/state.json`.

| Our result | Blackboard entry |
| --- | --- |
| Each fact | `observation`, source document "Original", evidence = quote |
| kept | `observation` from "Rewritten version" with `supports_entries` |
| changed | `observation` from "Rewritten version" with `contradicts_entries` |
| not_found | `gap` with one question in `opens_questions` |
| not_sure | `gap` tagged `needs-human` |
| Added item (F24) | `observation` from "Rewritten version" tagged `not-in-original` |

- Set `created_by` to `kahasuna`.
- Use masked text in the export.
- We write the same shape ourselves, in `app/src/irys/board.ts`. Their package is not in our app, because it needs an old version of Zod with a known security problem. `npm run irys` opens our file with their real tool and checks that their code makes the same entries.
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

Several facts of one type:

| Original | Rewrite | Expected |
| --- | --- | --- |
| ₹8,900 and ₹400 | ₹400 | ₹400 kept, ₹8,900 not_found |
| ₹8,900 and ₹400 | ₹9,300 | both not_sure, ₹9,300 added, sum shown |
| ₹8,900 and ₹400 | ₹9,301 | both not_sure, ₹9,301 added, no sum shown |
| ₹18,000 and ₹6,000 | ₹18,000 and ₹9,000 | ₹18,000 kept, ₹6,000 changed, nothing added |

Main flow (P2 and P4):

- An AI quote that is not in the text is dropped.
- The outgoing request contains no phone, email, account or reference number.
- The sample flow works in a browser with no key: open, find facts, check reply, copy correction.
- An empty reply, a 3,000-character text and Hindi script do not break the page.
- WhatsApp link: line breaks, `₹`, `&`, `#`, `%`, Hindi script and a 3,000-character text come back unchanged after decoding.
- Phone number: `98765 43210`, `+91 98765-43210` and `09876543210` give the same link; `12345` is rejected.
- When copying is blocked, the page does not say "Copied".
- No event contains anything except its name.
- By hand on Gaurav's phone, and on a laptop: WhatsApp opens with the full message.

Wider app (P5):

- All five samples work with the AI off and give the results in section 8.
- A new ticket number is listed as not in the original, and the score stays the same.
- AI off: a browser test sees no call to the two AI routes.
- The page shows the "tested on complaints" line on every kind except `complaint`.

Extras (P7):

- Where did it break: a fact lost at step 2 and back at step 3 shows both.
- Spot the trap: every text and answer matches the source files, and none comes from `held_out/`.
- The numbers beside the tested sentence match `research/output/followup.json`.

## 12. Look and access

The look is decided in phase P3 and recorded in `docs/DESIGN.md`. Until then, use plain unstyled layouts. Always:

- Work at 360 px wide.
- Keep text contrast at 4.5:1 or better.
- Work with a keyboard, and show where the focus is.
- Show each status with a word and an icon, not colour alone.
- Respect the reduced-motion setting.
- Keep one main button on the first screen. Other kinds are cards further down the page, and each opens the checker with its own sample.

Two lines are always on the page:

- "We check amounts, dates, times, reference numbers and one request. Please read the rest yourself."
- On every kind except `complaint`: "We tested this on complaints only. Do not use it for medical or legal documents."

## 13. Feature rules

The IDs match `PRD.md`. F1 to F9 are covered by the sections above, F10 by section 10, F11 by section 6, F14 and F25 by section 9, and F16 and F23 by sections 3 and 5. Everything below runs in the browser.

### F12. Share card

A picture with the headline, the one line and the link to the app. No text, quote or fact from the user.

### F13. Send to WhatsApp

Show the button beside the copy button for each message in section 9 and for the original text.

One press does two things, in this order:

1. Copy the full text to the clipboard.
2. Open `https://wa.me/?text=` followed by the text from `encodeURIComponent`. WhatsApp fills in the message and shows the user's chats.

Then show this on our page. For `complaint`:

```text
Copied. Now choose the chat where you complained, check the message and press send.
If the message box is empty, paste it there.
```

For the other kinds, the first line is "Copied. Now choose who to send it to, check the message and press send."

- Make it a real link that opens in a new tab with `rel="noopener noreferrer"`, and copy in its click handler. A pop-up blocker is then less likely to stop it.
- If copying fails, still open WhatsApp, and show the text in a box the user can select. Never say "Copied" when it failed.
- The user may type a number instead. Clean it to digits only: remove spaces, dashes, a leading `+`, `00` or `0`, and add `91` to a 10-digit number typed without `+` or `00`. Then open `https://wa.me/<number>?text=`. Reject anything that is not 8 to 15 digits. Do not save the number.
- Never suggest or look up a company's number. Say: "Use the number on your bill or in the company's own app. Search results can show fake ones."
- The app cannot see the user's contacts and cannot send the message. The page must not suggest that it can.
- The text goes to WhatsApp inside the link, with the real reference number and not the masked token. Say so beside the button: "This opens WhatsApp with your message. We do not keep a copy."
- If the browser has `navigator.share`, also show "Share another way", for email and other apps.

### F15. Added-up warning

- Run it when the original has 2 to 6 different amounts.
- For each amount in the rewrite that is not in the original, check whether it is the exact sum of two or more different amounts in the original.
- If it is, add this line: "₹9,300 is not in the original. It equals ₹8,900 + ₹400. They may have been added together." If several sums fit, show the one with the fewest amounts.
- It is only a note. It never changes a status from section 5.

### F17. Where did it break?

- Take 2 to 6 messages. The first is the original.
- Compare each later message with the **original**, not with the one before it. Our research used the same rule.
- For each fact, show its status at each step and name the first step where it was not `kept`. If it is `not_sure` there, say "not sure from step 3".
- If a fact comes back later, show that too.
- It uses only our rules, never the AI, so nothing leaves the browser. The request follows the basic rule in section 5.

### F18. Spot the trap

- Five rounds. Each shows a made-up complaint and a real AI note about it, then asks: "Which fact changed or is not found?" Then it shows the answer with both quotes.
- One round has a note that kept all four facts, so "nothing" is sometimes right.
- The game asks only about the amount, the promised date and the reference number, because code can check them. It does not ask about the request.
- Save the rounds in `src/data/trap.ts`, made by a script from `research/data/` and `research/data/followup/`. **Never read `held_out/`.** A test checks that each text and answer matches the source files.
- Under each note, name the AI model and say "Made-up complaint. Real AI note from our test."
- Do not score or compare AI companies.
- Send only `game_right` or `game_wrong`. This is a count, not a study: one person can play twice, so never report it as "x% of people".

### F19. AI off switch

With the switch off, `/api/facts` and `/api/request-check` are not called, and the page uses basic mode. Say: "AI is off. Your text stays in this browser." The choice is kept in this browser (`localStorage`), so AI does not come back on after a refresh. The counter still sends its one word, and never a text.

### F20. Fact strip

`₹4,999 | by 12 December | KH-48213 | Refund to bank account`. Confirmed facts only, in this order. Leave out a missing one.

### F21. The sentence we tested

- The words are exactly: "Keep every amount, date, reference number and request."
- Beside it: "In our test of Gemini 3.5 Flash-Lite, 21 of 40 final notes had a wrong or missing fact without it and 0 of 40 with it. 20 made-up complaints, two runs each. We tested it on one AI model."
- Take the numbers from `research/output/followup.json`.

### F22. Calendar reminder

Make an `.ics` file in the browser: a whole-day event on the promised date, titled "Check: was my complaint resolved?". Show the button only for `complaint`, and only when the date is certain and not in the past. Put none of the user's text in the file.

### F24. What was added

- List each amount, fixed date, time and reference number in the rewrite that is not in the original. Use the same cleaning as section 5.
- Leave out a value already shown as `changed`, so nothing appears twice.
- Use the words "Not in the original". Do not call it wrong or invented: a new ticket number can be correct.
- It does not change the score. Show the F15 line with it when an amount looks added up.
