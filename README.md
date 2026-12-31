# Kahasuna

**You said it. Did they hear it?** Kahasuna is for anyone whose complaint, message or note gets rewritten by a company, a colleague or an AI. It shows which important facts survived, and writes the correction for you to send.

**[Open the app](https://kahasuna.vercel.app)** (free, no sign-up) · **[Watch the video](https://www.linkedin.com/posts/gauravsharma27_proveitwithirys-activity-7544413309446455296-82-y)** (2 min 27 s) · **[Read the paper](research/report/Kahasuna-The-Clean-Note-Trap.pdf)** · **[How we tested the app](app/proof/RESULT.md)**

**21 of 40 → 0 of 40.** After three AI handoffs, 21 of 40 final notes had lost or changed the amount, the promised date or the reference number. With one added sentence, "Keep every amount, date, reference number and request.", 0 of 40 had. (Gemini 3.5 Flash-Lite, 20 made-up complaints, two runs each.) You can't add that sentence to other people's AI, so we built an app that checks what came back.

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="assets/story-still.png">
  <img src="assets/story.gif" width="100%" alt="A short story from our test. A made-up complaint asks for a ₹8,900 yearly fee back and also mentions a ₹400 locker card. An AI rewrites it three times. Notes 1 and 2 still say ₹8,900 and ₹400. Note 3 asks for a full refund of ₹9,300, which nobody asked for. Then one sentence is added to the prompt: Keep every amount, date, reference number and request. Final notes that lost or changed a key fact went from 21 of 40 to 0 of 40, with Gemini 3.5 Flash-Lite, 20 made-up complaints and two runs each. It ends: Kahasuna. You said it. Did they write it down?">
</picture>

<sub>A real test result, not the app. [Still picture](assets/story-still.png)</sub>

## What you do

<p align="center">
  <img src="assets/app.gif" width="400" alt="The app checks a made-up complaint. It finds four facts: ₹4,999, by 12 December, order KH-48213 and the request for a bank refund. Then it reads the company's reply. The amount and the order number are kept. The promised date is not found. The request is changed to a wallet credit. The page says: You said 4 things. Their reply has 2. Then it shows a ready correction with a Send to WhatsApp button.">
  <br><sub>The real app with its made-up sample.</sub>
</p>

1. **Paste your message.** The app finds the amounts, dates, reference numbers and your request. You untick or fix what it got wrong.
2. **Paste their reply.** Each fact gets one answer: kept, changed, not found or not sure, with their words beside yours.
3. **Send the correction.** It is written from your own facts, in a polite or firm tone. You choose the WhatsApp chat and press send yourself.

You can also check an AI note, a summary, a forwarded notice or a price quote. **We tested it on complaints only.**

## How it works

```mermaid
flowchart LR
  A["Your browser<br/>hides phone, email, account<br/>and reference numbers"] --> B["AI finds facts<br/>and must quote them"]
  B --> C{"Is the quote<br/>in your text?"}
  C -->|No| D["Thrown away"]
  C -->|Yes| E["Plain code compares<br/>amounts, dates, numbers"]
  E --> F["What survived<br/>+ a ready correction"]
  A -.->|"AI off or busy"| G["Our own rules<br/>find the facts"]
  G --> E
```

- **AI finds. Code compares.** AI never decides whether ₹4,999 and Rs 4999 are the same. Plain code does. The AI has one more job: it says whether the reply still answers your request, and it must quote the reply.
- **No invented quotes.** If the AI's quote is not word for word in your text, the app throws it away.
- **It works without AI.** With the AI switched off, or when Gemini is busy, our own rules do the check. The sample needs no AI, no database and no login.
- **"Not sure" is an answer.** When a note joins two amounts into one total, the app says so and asks you to look.

### Your text

- We never save or log your message. We count only that something was done, for example "check finished", and when. We never count any text.
- With AI on, the app hides phone, email, account and reference numbers before the text goes to Google's free Gemini service. Google may use text sent there to improve its products. **The app cannot hide names**, so remove them or switch the AI off.
- With AI off, your text stays in your browser.

## Does it work?

We checked 40 notes in three ways and compared the answers with our published research scores. The [plan](app/proof/PLAN.md) was on GitHub before the first answer.

| | Lost facts caught | False alarms | Lost requests caught |
| --- | --- | --- | --- |
| **Kahasuna** | 17 of 22 | 1 of 138 | 3 of 7 |
| Gemini, plain question | 18 of 22 | 21 of 138 | 3 of 7 |
| Gemini, careful question | 15 of 22 | 2 of 138 | 2 of 7 |

- **What this shows:** about as good as a careful question to the same model, with far fewer false alarms than a plain question. It does not show that the app finds more lost facts than an AI does.
- **Our weak point is the request.** Read that part yourself, also when the app says "kept".
- One small model, made-up complaints only. For amounts, dates and reference numbers the app has a head start, because the answers were made by code with the same rules. The [full list](app/proof/disagreements.md) shows every miss.

## What we gave back to Irys

- **We checked their published examples.** In [one report](irys/FINDINGS.md), 7 amounts do not match the company's own filing. For 6 of them, their notebook had the right amount: the facts were found, then changed on the way to the report.
- **We fixed a small bug,** and Irys merged it on 31 December: [pull request 70](https://github.com/dl1683/irys-stateful-swarms/pull/70). They rewrote that part of their code later the same day.
- **Every check can be saved** as a file for Irys's Blackboard tool ([sample](irys/sample/.blackboard/sample/state.json)). The confidence in that file is a fixed value for each rule, not a probability.

## Who it is for, and who could pay

This is a plan, not a result. Nobody has paid, and we have not tested a price.

| Who | What they get | Price |
| --- | --- | --- |
| Anyone checking their own text | The whole app | Free, always |
| Small support teams | A check of every note before it is saved | A monthly fee, later |
| Makers of AI note tools | The checker inside their product | A fee for each check, later |

---

# The research behind it

The story at the top of this page is one real result from this test.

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
| The app's code | [`app/src/`](app/src/). The checks are in `engine/`, the AI in `ai/`, the page in `ui/` |
| The test of the app: plan, answers and every miss | [`app/proof/`](app/proof/) |
| The full research story, 13 pages | [Paper](research/report/Kahasuna-The-Clean-Note-Trap.pdf) |
| The short story, 8 slides | [Carousel](research/report/Kahasuna-carousel.pdf) |
| Every complaint, note and score, and what each file is | [`research/`](research/) |
| All results, including what we tried to disprove | [`research/FINDINGS.md`](research/FINDINGS.md) |
| What Irys caught in our draft | [`research/IRYS_REVIEW.md`](research/IRYS_REVIEW.md) |
| The walkthrough, 2 minutes 27 seconds | [Video on LinkedIn](https://www.linkedin.com/posts/gauravsharma27_proveitwithirys-activity-7544413309446455296-82-y) |
| How that video is made | [`video/`](video/) |
| Progress, decisions and changes to the plan | [`STATUS.md`](STATUS.md) |

## Run the app

You need Node.js 22. **No key and no account are needed:** without a key, the app uses its own rules.

```sh
git clone https://github.com/Gauravsharma2711/kahasuna.git
cd kahasuna/app
npm ci
npm run dev
```

Open http://localhost:3000 and press **Find my facts**.

To add the AI, copy `.env.example` in the main folder to `.env` and put a free Gemini key in `GEMINI_API_KEY`. The Supabase settings are only for our counter.

To run the tests (the browser tests use Microsoft Edge):

```sh
npm test
npm run build
npm run test:e2e
```

## Run the research

You need Python 3.12. These commands are for Windows PowerShell, from the main folder. No API key is needed.

```powershell
py -3.12 -m venv .venv
.venv\Scripts\python -m pip install -r research/requirements.txt
.venv\Scripts\python -m pytest research
```

To calculate the results again from the saved notes and scores:

```powershell
.venv\Scripts\python research/src/findings.py
.venv\Scripts\python research/src/followup.py results
```

To build the figures, paper, carousel and the story picture again, you also need Node.js 22 and Microsoft Edge or Chrome:

```powershell
npm install --prefix research/tools/excalidraw
.venv\Scripts\python research/src/figures.py
.venv\Scripts\python research/src/report.py
npm install --prefix assets/story
.venv\Scripts\python assets/story/build.py
```

## AI tools used

- **Gemini 3.5 Flash-Lite** helps the app find facts and check the request.
- **Irys, ChatGPT, Claude and Gemini** wrote the notes we tested. Gemini also scored the less important facts.
- **Claude Code** wrote the code of the app and the research, the follow-up complaints and the video, helped write the first complaints and drafted the paper.
- **Irys** also reviewed an early draft and questioned 29 statements.

This is a solo entry by Gaurav Sharma for IRYS Prove & Build on Hack2skill.

## Licence

[MIT](LICENSE)
