# Kahasuna: instructions for the coding agent

Kahasuna (from *kaha*, "said", and *suna*, "heard") checks whether the important facts in a text survived when a person or an AI rewrote it. It then helps you put them back. It opens with a complaint, the case our research tested.

It is Gaurav's solo entry for IRYS Prove & Build (Hack2skill):

- Challenge 01 is the research, in `research/`.
- Challenge 02 is the web app, in `app/`.
- Both close on 1 January 2027. Our own cut-off for the app is 6 PM IST that day.

Gaurav writes no code. You write all of it. He does logins, pasting into chat apps, WhatsApp, judgement calls, recording and submitting.

## Read in this order

1. `STATUS.md`: where we are now and what comes next. Read it at the start of every session.
2. `docs/PHASE_GUIDE.md`: only the section for the current phase.
3. `docs/TECH_SPEC.md`: before any app work.
4. `docs/RESEARCH_PROTOCOL.md`: before any research work.
5. `docs/PRD.md`: when you need the reason behind a decision.
6. `docs/MASTER_PLAN.md`: for dates, the cut list and the submission checklists.

If two files disagree, the order of authority is: Gaurav's latest message, `STATUS.md` decisions, `TECH_SPEC.md` or `RESEARCH_PROTOCOL.md`, `PRD.md`, `PHASE_GUIDE.md`, `MASTER_PLAN.md`. Tell Gaurav about the conflict and fix the outdated file.

## How to work

- Do one phase at a time. Do not start the next until the "Done when" line is true.
- Start each phase by telling Gaurav, in simple words, what you will do and what he must do.
- When you need him, give exact steps: which site, which button, what to paste back.
- End each phase by running the tests, updating `STATUS.md`, committing and pushing to `main`. Gaurav approved a push at the end of every phase on 27 December.
- Commits are in Gaurav's name only. Never add a `Co-Authored-By` line or any other Claude credit to a commit or pull request.
- If the same problem beats you twice, stop, explain it simply and offer two options.
- Prefer the smallest change that works. One complete flow beats five half-finished features.

## Rules that never change

1. **Never invent a number.** Every number in the report, README, app, video script or post must come from a file in this repo. If it was not measured, leave it out.
2. **Never fake users, quotes, reviews or test results.** Label sample data as sample data.
3. **Never say a company lied or lost something.** Say "not found in their reply" or "changed in their reply".
4. **Code compares, AI finds.** AI may point to facts and quote them. Code decides whether amounts, dates and reference numbers match.
5. **A quote must exist in the text.** Reject any AI quote that is not an exact part of the input.
6. **The sample flow must work with no AI, no database and no login.**
7. **Never store or log complaint text.** Hide phone, email, account and reference numbers before text goes to the AI.
8. **Secrets stay in the Git-ignored `.env` in the repo root and in Vercel settings.** Never print, commit or ask Gaurav to paste a key in chat.
9. **Do not read `research/data/held_out/` during phases P2 to P5.** Those complaints are the fair test in P6.
10. **Do not change the research rules after the first test run.** If something is wrong, record it as a deviation in `STATUS.md`.
11. **Free tools only.** Ask before adding anything that could cost money or need a card.

## Not in this version

Login, saved history, voice, screenshot reading, complaint filing, company rankings, extra languages. If one seems like a good idea, add it to "Later" in `STATUS.md` and move on.

## Irys shared notebook

We use Irys's Blackboard MCP as project memory. Install once:

```sh
claude mcp add blackboard -- npx @iqidis/blackboard-mcp
```

- Call `bb_list` first. Use one board named `kahasuna`.
- Record decisions, findings with their source, and open gaps. Do not record private data.
- Let only one agent write at a time. Other participants reported lost entries when several agents wrote to version 0.2.4 at once.

## Before you say something is done

- The tests pass, and you ran them in this session.
- You opened the page at 360 px wide and at laptop width.
- The sample flow works with `GEMINI_API_KEY` removed.
- `STATUS.md` is up to date.

## Writing style

Gaurav prefers simple English. Use short sentences and explain any technical word the first time. App text is plain, warm and calm.
