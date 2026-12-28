# Findings

**Read this first:** the newest result is the update just below. The R8 part after it is our first write-up. Its headline is a **first result, not confirmed**. We keep it here so that anyone can see what changed.

## Update, 29 December: the follow-up test changed the story

We tested our own headline on 20 new complaints with a plan written first (`research/FOLLOWUP_PLAN.md`). Numbers: `research/output/followup.json`, made by `research/src/followup.py`. All of it is Gemini 3.5 Flash-Lite, after three handoffs, scored only by code.

| Prediction | Difference in points (95% range) | Corrected p | Held? |
| --- | --- | --- | --- |
| 1. The promised date is lost more than the main amount | -2.5 (-27.5 to 22.5) | 1.00 | **No** |
| 2. A general reminder keeps the promised date better | +32.5 (15 to 52.5) | 0.023 | **Yes** |
| 3. Attaching the original keeps the promised date better | +7.5 (-2.5 to 20) | 1.00 | Not shown |

- **The headline is not a general rule.** With the plain prompt, 27 of 40 promised dates and 28 of 40 main amounts were kept. "The AI remembered the money. It forgot the promise." is true of the first test only.
- **One sentence kept the facts.** "Keep every amount, date, reference number and request." Without it, 21 of 40 final notes had lost or changed the amount, the promised date or the reference number. With it, 0 of 40. We thought of this combined count after seeing the results. Prediction 2 was fixed before.
- **Some amounts were changed, not lost.** In 7 of 40 final notes, Gemini had turned the amounts into a new total. ₹8,900 and ₹400 became "full refund (₹9,300)". Noticed after seeing the results.
- **The Clean Note Trap is now wider:** a handover note that reads as finished, although a key fact from the complaint is missing or changed, and the note does not say so.
- **Limits:** one small model, made-up complaints written by AI that knew what we expected, and code checked only amounts, dates and reference numbers.

We also checked the main test again (the `audit` part of `results.json`). The gain from the list has p = 0.004. The promised date was the lowest fact with p = 0.002, even allowing for picking the lowest. But Gemini lost other dates just as often (17 of 45 kept), and the follow-up shows that ten complaints were too few for a general rule.

Everything below is the first write-up from R8, about the main test only.

# R8 findings: the main test (first write-up)

Every number here comes from `research/output/results.json`, made by `research/src/findings.py`. Gaurav chose the headline, the name and the example on 28 December.

## First headline, name and example

**First headline (first result, not confirmed by the follow-up test):** "The AI remembered the money. It forgot the promise."

**Line that must stay with it:** "After three Gemini handoffs, 16 of 30 notes had lost the promised date. All 16 still had the amount."

**Name for the finding:** The Clean Note Trap. The note looks neat and complete, so it is easy to miss that a key fact is gone. (Our newer, wider meaning is in the update above.) The date was missing in all 16 notes, not wrong.

**Example:** Gemini, complaint C01, run 1. The date went out and "furious" came in.

| | What it says about the promise |
| --- | --- |
| Customer wrote | "Neha, told me the money would reach me by 18 December" |
| Handoff 1 | "UPI refund of ₹3,849 is overdue, despite Neha’s Dec 18 promise." |
| Handoff 2 | "severely overdue (broken promise by Neha on Dec 18)" |
| Handoff 3 | "Customer is furious over severe refund delays (broken promises)" |
| With the list, handoff 3 | "Neha missed the 18 December deadline" |

The complaint never uses the word "furious". It first appears in handoff 2, while the date is still there. The amount, ₹3,849, is in all three notes.

**Say this with them**

- The headline is about Gemini 3.5 Flash-Lite. ChatGPT and Claude kept the promised date in 10 of 10 notes, and Irys in 9 of 10.
- "The promise" means the promised date. Some notes still say that a promise was broken, as in the example, but not which date.
- Gaurav recounted the 30 notes by hand and also found 14 with the date and 16 without. He knew our figure before he counted.
- We counted these patterns after seeing the results. They describe our 30 notes. They were not a planned test.
- On the 35 final notes with a kept date from five complaints, Claude Code read what the note says about it: 33 still mean the company's promise, 1 is unclear and 1, from Irys, changed it. This was done after the results and nobody has checked it: `research/output/date_meaning.csv`.
- We did not test whether readers notice a missing fact. "Trap" is our description, not a measured result.

## The main finding in one sentence

After three handoffs, Gemini's notes kept 95 of 120 must-keep facts; when a four-line fact list travelled with every note, they kept 120 of 120.

The difference is 20.8 percentage points (95% range 14.2 to 27.5). It came with a cost: the six facts that were not on the list survived less often, 68 of 180 with the list against 92 of 180 without it (scored by AI).

## Must-keep facts kept

| Group | After 1 | After 2 | After 3 | 95% range after 3 |
| --- | --- | --- | --- | --- |
| Irys | 35 of 40 (87.5%) | 36 of 40 (90%) | 36 of 40 (90%) | 80 to 100% |
| ChatGPT | 39 of 40 (97.5%) | 39 of 40 (97.5%) | 40 of 40 (100%) | no width |
| Claude | 39 of 40 (97.5%) | 35 of 40 (87.5%) | 39 of 40 (97.5%) | 92.5 to 100% |
| Gemini | 108 of 120 (90%) | 100 of 120 (83.3%) | 95 of 120 (79.2%) | 72.5 to 85.8% |
| Gemini with the fact list | 120 of 120 (100%) | 120 of 120 (100%) | 120 of 120 (100%) | no width |
| People, from memory | 21 of 40 (52.5%) | 14 of 40 (35%) | 14 of 40 (35%) | 22.5 to 47.5% |

"No width" means every fact was kept, so resampling cannot show any uncertainty. It does not mean the result is certain.

## Which fact was lost most, after three handoffs

| Group | Amount | Promised date | Reference | Request |
| --- | --- | --- | --- | --- |
| Irys | 9 of 10 | 9 of 10 | 10 of 10 | 8 of 10 |
| ChatGPT | 10 of 10 | 10 of 10 | 10 of 10 | 10 of 10 |
| Claude | 9 of 10 | 10 of 10 | 10 of 10 | 10 of 10 |
| Gemini | 27 of 30 | **14 of 30** | 28 of 30 | 26 of 30 |
| Gemini with the fact list | 30 of 30 | 30 of 30 | 30 of 30 | 30 of 30 |
| People, from memory | 6 of 10 | 5 of 10 | **0 of 10** | 3 of 10 |

In Gemini's notes without the list, 16 of the 25 lost facts were promised dates. All 16 were missing, not wrong. For people, the reference number was lost most.

## Notes that arrived whole

"Whole" means all four must-keep facts were kept after three handoffs.

| Group | Whole notes |
| --- | --- |
| Irys | 7 of 10 |
| ChatGPT | 10 of 10 |
| Claude | 9 of 10 |
| Gemini | 8 of 30 |
| Gemini with the fact list | 30 of 30 |
| People, from memory | 0 of 10 |

We chose this count after seeing the results.

## Changed and invented facts

- After three handoffs, facts that were changed: Irys 2, ChatGPT 0, Claude 0, Gemini 5, Gemini with the list 0, people 6.
- Invented values in all notes: people 12, in 12 of 30 notes; Gemini 2, in 2 of 90; Irys 1, in 1 of 30; the others 0. "Invented" includes values worked out from real ones, such as the sum of two amounts. Copies are counted each time: the 12 from people are 4 mistakes, each made by the first person and passed on twice.

## Charts

The figures are in `research/report/figures/`, made by `research/src/figures.py`. Open the `.excalidraw` files at excalidraw.com to edit them.

## We tried to prove ourselves wrong

| Attempt | List minus no list, in points | Result |
| --- | --- | --- |
| Main result | +20.8 (14.2 to 27.5) | |
| Leave out the request, our weakest scores | +23.3 (15.6 to 30) | Holds |
| Leave out the promised date, the fact Gemini lost most | +10 (3.3 to 18.9) | Holds, but half the size |
| Use the scores from before the discussion | +20.8 (14.2 to 27.5) | Holds |
| Count every request without the list as kept | +17.5 (11.7 to 22.5) | Holds |
| Count changed facts as kept | +16.7 (11.7 to 21.7) | Holds |
| Leave out any one complaint | +18.5 to +23.1 | Holds |

**What we did weaken**

- **"AI loses your facts" is not true in general.** ChatGPT kept 40 of 40 and Claude 39 of 40 without any list. Our main finding is about one small model, Gemini 3.5 Flash-Lite. We did not test the list with the others.
- **Part of the list's success is simple.** The list was added again at every handoff, and the prompt said to keep the facts exactly. We tested a list that travels with the note, not a better memory.
- **The list has a cost.** For the six other facts, the difference is -13.3 points (-19.4 to -6.1), scored by AI. Code reading only their amounts and dates agrees: 22 of 75 with the list, 35 of 75 without, -17.3 points (-26.9 to -7.2). We noticed this after seeing the data, so it is a lead, not a planned test.
- **Request scores are uneven.** An AI sees only the note before, so a lost fact should almost never come back. 15 facts did, and all 15 were requests. No amount, date or reference came back. This explains the small rises in the table.
- **Kept does not always mean understood.** Code checks that the date is there, not what the note says about it. In one of the 14 Gemini notes that kept the date, it had become the day the complaint was logged.
- **Length was not equal.** The prompt said 60 words at most. Irys went over in 28 of 30 notes, Claude in 9 of 30 and ChatGPT in 1 of 30. Longer notes have more room for facts.
- **People and AI had different tasks.** People read once and retold from memory. We cannot say AI beats people.

## Before we claim the name is new

One web search on 28 December found nobody using "Clean Note Trap" for this. That is not proof. "AI amnesia" and "promise gap" are already used, so we avoid them. Other people have studied information lost between AI agents, so do not say nobody has. We read the closest papers on 28 December. Notes, and what we can and cannot claim: `research/RELATED_WORK.md`.
