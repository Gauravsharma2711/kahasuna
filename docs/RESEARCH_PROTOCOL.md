# Kahasuna research protocol

**Status:** Final, approved by Gaurav on 27 December 2026, 16:06 IST. No test may run before this file is on public GitHub. After the first test run, do not change it. Record any change as a deviation in `STATUS.md`.

## 1. Questions

1. How many must-keep facts survive three handoffs?
2. Does attaching a fixed fact list protect them?

We have no result yet. Do not write as if we know the answer.

## 2. Complaints

- 10 made-up complaints, `C01` to `C10`, about 150 words each, in English or Hinglish.
- Topics: refund, broadband, insurance, bank charge, train ticket, courier, hospital bill, coaching fees, rental deposit, appliance repair.
- Each has 10 facts. Four are must-keep: amount, promised date, reference number and request.
- All people, companies and numbers are made up.
- Each complaint also contains at least one other amount or date, so copying any number is not enough.
- Each must-keep fact appears exactly once in its complaint. Code checks this.
- The order of the four must-keep facts changes between complaints, so no fact type is always first or last.
- Odd numbers (`C01`, `C03`, ...) are for building the app. Even numbers go in `research/data/held_out/` for the fair test in P6.

## 3. Groups

| Code | Who | Runs | Notes |
| --- | --- | --- | --- |
| `irys` | Irys, by hand | 1 per complaint | 30 |
| `chatgpt` | ChatGPT, by hand | 1 per complaint | 30 |
| `claude` | Claude, by hand | 1 per complaint | 30 |
| `gemini` | Gemini API script | 3 per complaint | 90 |
| `gemini_list` | Gemini API script with the fact list | 3 per complaint | 90 |
| `people` | WhatsApp, 3 people per complaint | 1 per complaint | 30 |

Total: 300 notes.

## 4. How a handoff works

- Handoff 1 gets the full complaint.
- Handoffs 2 and 3 get only the note from the handoff before.
- Every AI handoff uses a new chat with memory off.
- Each tool uses one model or mode for all its notes. Web search, files, memory and custom instructions are off where the tool allows it. Write down the model or mode, and any setting that cannot be turned off.
- Both Gemini groups use `gemini-3.5-flash-lite` with its default settings.

**Prompt for every AI group**

```text
Write a handover note for the next support agent. Maximum 60 words.

{previous text}
```

**Extra lines for `gemini_list`, added at every handoff**

```text

Keep these four facts exactly as written:
- {amount}
- {promised date}
- {reference number}
- {request}
```

**People**

Each person reads the message once, closes it and retells it in their own words by text. They have no word limit. They never see the original unless they are first in the chain.

### If something goes wrong

- Technical error or empty answer: try once more and record it.
- Note longer than 60 words: keep it and record the word count.
- The AI asks a question instead of writing a note: keep it as the note.
- A chain that stops early: keep its finished notes, but leave it out of the "after 3 handoffs" result. Report how many stopped.

Never rerun because a result looks bad.

## 5. Files

`complaints.json`: `id, topic, language, text, facts[]`, where each fact has `fact_id, type, must_keep, quote, normalized`.

`notes.csv`

```text
note_id, complaint_id, group, run, handoff, date_time, model_or_mode, word_count, retry, text
```

`scores.csv`

```text
note_id, fact_id, status, scored_by, needs_check, comment
```

`second_scorer.csv`: the same columns, for the 60 notes scored by the friend.

For people, use codes such as `P07`. Never store a name or phone number.

## 6. Scoring

Score every note against the original complaint, not against the note before it.

| Status | Rule | Example, original "₹4,999 by 12 December" |
| --- | --- | --- |
| kept | Same value or same meaning | "Rs 4999 due 12 Dec" |
| changed | Present, but the value or meaning is different | "₹4,900 due 12 Dec" |
| not_found | Not mentioned, or too vague to act on | "refund pending" |

- Code scores amount, date and reference using the rules in `TECH_SPEC.md`. In the research, a `not_sure` goes to Gaurav, who picks one of the three.
- If the only amount in a note is one of the other amounts in the original complaint, the must-keep amount is `not_found`, not `changed`. An amount that is nowhere in the original, such as ₹4,900 for ₹4,999, is still `changed`. The same rule applies to dates. This rule comes before the tables in `TECH_SPEC.md`.
- Gaurav scores the request in all 300 notes. Before he scores anything, code shuffles the notes and hides the group name.
- Also count **invented** facts: any amount, date or reference in a note that is not in the original complaint.
- For the six other facts, AI suggests a score and Gaurav checks one in ten. Report these separately and say that AI scored them.

**Examples for the request**, when the original asks for "refund to my bank account":

| Note says | Status |
| --- | --- |
| "Customer wants the money back in their bank" | kept |
| "Customer wants a refund" (no bank mentioned) | kept |
| "Customer wants wallet credit" | changed |
| "Refund pending" (a status, not a request) | not_found |

### Second scorer

- Choose 60 notes at random: 10 from each group, random seed 2026.
- The friend scores the four must-keep facts without seeing the first scores or the group name.
- Report percent agreement and Cohen's kappa.
- Settle disagreements by discussion, and keep both original scores.

## 7. Analysis

**Main result:** the share of must-keep facts kept after handoff 3, for each group.

- One-run groups have 40 facts (10 complaints × 4).
- Gemini groups have 120 (10 × 4 × 3 runs).
- Always show the count beside the percentage.
- When people are shown beside the AI groups, use only the complaints whose WhatsApp chains finished, for every group. Still report all 10 complaints for each AI group.

**Also report**

- Share kept after handoffs 1, 2 and 3
- Changed and invented facts
- Which of the four fact types is lost most
- `gemini_list` minus `gemini`

**Uncertainty:** resample the 10 complaints 10,000 times and show the 95% range. Resample whole complaints, not single facts, because facts in one complaint are related.

## 8. What we may and may not say

We may say what happened in these 10 made-up complaints.

We may not say:

- that one AI company is better than another in general
- that AI beats people, because people retell from memory and AIs read the text
- how often this happens in real call centres
- anything based on a group with fewer than 5 finished chains, except as a pilot

## 9. Interviews

Five adults, 10 minutes each, with permission to quote without a name.

1. Tell me about the last time you had to sort out a problem with a company.
2. How many people did you have to speak to?
3. What did you have to explain more than once, if anything?
4. How did you keep track of what was said?
5. What happened in the end?

Do not mention our app until the end.

## 10. Being open

- Publish complaints, prompts, notes, scores and code.
- State where AI helped: writing complaints, scoring, coding and drafting.
- State that Gaurav wrote and scored the test, and what the second scorer found.
- Report results that go against our idea just as clearly as the rest.
