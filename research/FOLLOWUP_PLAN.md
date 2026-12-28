# Follow-up test: the plan

Written on 29 December 2026, after the main results were known and **before any follow-up note was made**. This is an addition. It does not change `docs/RESEARCH_PROTOCOL.md`, its data or its results.

## Why

A strict reading of our own study found four weak points:

1. We noticed that Gemini drops the promised date **after** seeing the results. A pattern found that way needs a new test on new data.
2. Gemini also lost ordinary dates in the main test (17 of 45 kept). So the pattern may be about dates in general, not promises.
3. Where a fact sits in the complaint may matter. The main test varied the order but did not balance it.
4. Our fact list hands the four facts over again each time, so it is close to a guaranteed win. We did not test the two simplest fixes: a general reminder, and keeping the original message attached.

## Complaints

- 20 new made-up complaints, `F01` to `F20`, 150 to 170 words, 10 in English and 10 in Hinglish: `research/data/followup/complaints.json`.
- Each has exactly two amounts, two dates and one reference number, each written once: the amount in dispute, another amount, the promised date, another date, and the reference. Each ends with a request.
- Order is balanced. In half of the complaints the promised date comes before the main amount, and in half it comes before the other date. All four combinations appear five times. Code checks this.
- Claude Code wrote the complaints and knew what we expected. No complaint was tried on Gemini first. None may be changed or removed after the first call.

## Test

Gemini `gemini-3.5-flash-lite`, default settings, a new request for every note, three handoffs, two runs. Three versions of the prompt:

| Code | What the AI gets |
| --- | --- |
| `plain` | The main test's prompt and the last text only |
| `reminder` | The same, plus one general sentence: "Keep every amount, date, reference number and request." It names no fact from the complaint |
| `original` | The main test's prompt, with the original complaint and the last note at handoffs 2 and 3 |

20 complaints × 3 versions × 2 runs × 3 handoffs = 360 notes. If the free limit stops the run, it continues later. Nothing is analysed until all 360 exist. Nothing is rerun because of a result. One retry is allowed after a technical error or an empty answer.

## Scoring

Only code scores, with the same rules as the main test (`research/src/scoring.py`). It scores the five facts above. It does not score requests, because our human scores for those were the least reliable. If the rules say `not_sure`, the fact does not count as kept, and we also report the result with every `not_sure` counted as kept.

## What we test

All tests use the notes after handoff 3 and compare within each complaint. Results of the two runs are added up for each complaint first. The test is an exact two-sided sign-flip test over the 20 complaints. Ranges resample whole complaints 10,000 times, seed 2026.

**Three main predictions**, corrected together with Holm's method at 0.05:

1. `plain`: the promised date is kept less often than the main amount.
2. The promised date is kept more often with `reminder` than with `plain`.
3. The promised date is kept more often with `original` than with `plain`.

**Also reported, without a prediction:**

- `plain`: the promised date against the other date. If they are lost about equally, the finding is about dates and we must say so.
- Every fact, version and handoff; the effect of order and language; median note length; notes over 60 words; invented values.

## What we will say

If a prediction fails, the paper says so in the abstract and the results. If prediction 1 fails, the paper says the headline pattern was not confirmed.

This plan was saved in a Git commit before the first call. It goes to public GitHub together with the results, so the commit time is our own record and not independent proof.
