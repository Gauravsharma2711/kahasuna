# Kahasuna

**When a complaint passes from one support agent to the next, key facts can go missing. Kahasuna checks whether yours survived.**

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="assets/story-still.png">
  <img src="assets/story.gif" width="100%" alt="A short story from our test. A made-up complaint asks for a ₹8,900 yearly fee back and also mentions a ₹400 locker card. An AI rewrites it three times. Notes 1 and 2 still say ₹8,900 and ₹400. Note 3 asks for a full refund of ₹9,300, which nobody asked for. Then one sentence is added to the prompt: Keep every amount, date, reference number and request. Final notes that lost or changed a key fact went from 21 of 40 to 0 of 40, with Gemini 3.5 Flash-Lite, 20 made-up complaints and two runs each. It ends: Kahasuna. You said it. Did they write it down?">
</picture>

<sub>A real test result, not an app demo. [See it as a still picture](assets/story-still.png)</sub>

**[Read the paper](research/report/Kahasuna-The-Clean-Note-Trap.pdf)** · **[See the carousel](research/report/Kahasuna-carousel.pdf)** · The app is not built yet.

**21 of 40 → 0 of 40.** After three AI handoffs, 21 of 40 final notes had lost or changed a key fact: the amount, the promised date or the reference number. With one added sentence, "Keep every amount, date, reference number and request.", 0 of 40 had. This was a small test of one model, Gemini 3.5 Flash-Lite, on 20 made-up complaints.

## The sentence you can copy

```text
Keep every amount, date, reference number and request.
```

Add it to your prompt when you ask an AI to write a handover note or summary. Then check the note anyway. We tested the sentence on one small model, and it did not save everything: smaller amounts survived in 34 of 40 notes, against 16 of 40 without it.

## What goes wrong

A made-up customer wants a ₹8,900 yearly fee back and also mentions a ₹400 locker card. The AI's third note says: "Demanding full refund (₹9,300) due to branch closure." The customer never asked for ₹9,300, and nothing in the note tells the next agent to check.

We call this **the Clean Note Trap**: a note that reads as finished, although a key fact is missing or changed and the note does not say so.

## How we tested it

| | Main test | Follow-up test |
| --- | --- | --- |
| Complaints, all made up | 10 | 20 new ones |
| Who wrote the notes | Irys, ChatGPT, Claude, Gemini and 30 people | Gemini 3.5 Flash-Lite |
| Notes | 300 | 360 |
| Question | How many key facts survive three handoffs? | Which simple fix keeps them? |
| Rules written before the test | [Protocol](docs/RESEARCH_PROTOCOL.md) | [Plan](research/FOLLOWUP_PLAN.md) |

Each writer after the first saw only the note before. We compared every note with the original complaint, fact by fact. Code checked almost all amounts, dates and reference numbers. In the main test, people scored the requests, and a second person checked 60 notes.

In the main test, ChatGPT kept 40 of 40 key facts, Claude 39 of 40, Irys 36 of 40 and Gemini 95 of 120. People, retelling from memory, kept 14 of 40. This is not a ranking: the groups had different numbers of runs, and people had a harder task.

## What we got wrong

Our first headline was "The AI remembered the money. It forgot the promise." **It is a first result, not confirmed.** In the main test, Gemini lost the promised date far more often than the amount. On 20 new complaints it kept 27 of 40 promised dates and 28 of 40 amounts, so there was no clear difference. The paper shows both tests.

## Limits

- The complaints are made up, and AI helped write them. This does not show how often facts are lost in real support teams.
- The main findings are about one small model. ChatGPT, Claude and Irys kept 90% or more without help.
- We chose the combined 21 of 40 count after seeing the results. The planned test was about promised dates only: the sentence raised them by 32.5 points (95% range 15 to 52.5, corrected p = 0.023).
- We did not test whether readers notice the missing facts.
- The follow-up plan's time is our own record. We pushed the plan together with the results.

## Where to find everything

| You want | Open |
| --- | --- |
| The full story, 12 pages | [Paper](research/report/Kahasuna-The-Clean-Note-Trap.pdf) |
| The short story, 8 slides | [Carousel](research/report/Kahasuna-carousel.pdf) |
| Every complaint, note and score, and what each file is | [`research/`](research/) |
| All results, including what we tried to disprove | [`research/FINDINGS.md`](research/FINDINGS.md) |
| What Irys caught in our draft | [`research/IRYS_REVIEW.md`](research/IRYS_REVIEW.md) |
| Progress, decisions and changes to the plan | [`STATUS.md`](STATUS.md) |
| The plan for the app | [`docs/PRD.md`](docs/PRD.md) |

## Run it

You need Python 3.12. These commands are for Windows PowerShell. No API key is needed.

```powershell
git clone https://github.com/Gauravsharma2711/kahasuna.git
cd kahasuna
py -3.12 -m venv .venv
.venv\Scripts\python -m pip install -r research/requirements.txt
.venv\Scripts\python -m pytest research
```

To calculate the results again from the saved notes and scores:

```powershell
.venv\Scripts\python research/src/findings.py
.venv\Scripts\python research/src/followup.py results
```

To build the figures, paper, carousel and the story at the top again, you also need Node.js 22 and Microsoft Edge or Chrome:

```powershell
npm install --prefix research/tools/excalidraw
.venv\Scripts\python research/src/figures.py
.venv\Scripts\python research/src/report.py
npm install --prefix assets/story
.venv\Scripts\python assets/story/build.py
```

## AI tools used

- **Irys, ChatGPT, Claude and Gemini** wrote the notes we tested. Gemini also scored the less important facts.
- **Claude Code** wrote the code and the follow-up complaints, helped write the first ones and drafted the paper.
- **Irys** also reviewed an early draft and questioned 29 statements.

This is a solo entry by Gaurav Sharma for IRYS Prove & Build on Hack2skill.

## Licence

[MIT](LICENSE)
