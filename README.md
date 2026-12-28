# Kahasuna

**You said it. Did they write it down?**

Kahasuna (from *kaha*, "said", and *suna*, "heard") checks whether the important facts in your complaint survived when someone else wrote them down. It then writes the correction for you.

It is for anyone in India with an unresolved complaint handled by chat, email or ticket.

> **Status: early draft.** The research test is finished and scored: see [`research/FINDINGS.md`](research/FINDINGS.md). Read the [paper](research/report/Kahasuna-The-Clean-Note-Trap.pdf). The app is not built yet.

## What is here

| Part | What it does | Where |
| --- | --- | --- |
| Research | Tests how many key facts survive three handoffs, between people and between AI tools, and whether one added sentence protects them | [`research/`](research/) |
| App | Finds four key facts in a complaint, checks the company's reply for them and writes the correction | `app/` (not built yet) |
| Plans and rules | How the test works and how the app will be built | [`docs/`](docs/) |

The four key facts are the amount, the promised date, the reference number and the request.

The test rules are in [`docs/RESEARCH_PROTOCOL.md`](docs/RESEARCH_PROTOCOL.md), fixed before the first test. The follow-up test has its own plan: [`research/FOLLOWUP_PLAN.md`](research/FOLLOWUP_PLAN.md).

## Run the research code

You need Python 3.12.

```powershell
py -3.12 -m venv .venv
.venv\Scripts\python -m pip install -r research/requirements.txt
.venv\Scripts\python -m pytest research
```

To build the paper and carousel again, you also need Node.js and Microsoft Edge or Chrome:

```powershell
npm install --prefix research/tools/excalidraw
.venv\Scripts\python research/src/figures.py
.venv\Scripts\python research/src/report.py
```

The figures are real Excalidraw files. Open any `.excalidraw` file in [`research/report/figures/`](research/report/figures/) at excalidraw.com to edit it.

## Being open

- This is a solo entry for IRYS Prove & Build on Hack2skill.
- AI writes the code. AI also helps write the complaints, score the notes and draft the report.
- All complaints, people and companies in the test are made up.

## Licence

[MIT](LICENSE)
