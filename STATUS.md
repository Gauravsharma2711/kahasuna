# Kahasuna status

Update this file at the end of every phase and whenever a decision changes.

## Now

- **Current phase:** R5 AI test
- **Next action:** Gaurav does the 90 notes for Irys, ChatGPT and Claude with `research/tools/paste.html`. To save them, run `research/src/ai_notes.py paste`. For "R5 status", run `research/src/ai_notes.py status`. The 180 Gemini notes are saved.
- **Blocked by:** the 90 notes Gaurav pastes by hand

## Phases

| Phase | Day | State |
| --- | --- | --- |
| R1 Setup | 27 Dec | Done |
| R2 Test rules | 27 Dec | Done |
| R3 Ten complaints | 27 Dec | Done |
| R4 People test | 27 Dec | Done |
| R5 AI test | 28 Dec | In progress. 180 of 270 AI notes saved (Gemini). 90 by hand still to do |
| R6 Interviews | 28 Dec | Not started |
| R7 Scoring | 28 Dec | Not started |
| R8 Findings | 29 Dec | Not started |
| R9 Report and carousel | 29 Dec | Not started |
| R10 Publish and submit | 29 Dec | Not started |
| P1 App setup | 30 Dec | Not started |
| P2 Fact engine | 30 Dec | Not started |
| P3 UI design | 30 Dec | Waiting for photo references |
| P4 Full flow | 30 Dec | Not started |
| P5 Safety net | 31 Dec | Not started |
| P6 Proof test | 31 Dec | Not started |
| P7 Irys link | 31 Dec | Not started |
| P8 Real users | 31 Dec | Not started |
| P9 README and video | 1 Jan | Not started |
| P10 Final check and submit | 1 Jan | Not started |

## Decisions

| Date | Decision |
| --- | --- |
| 27 Dec | Name is Kahasuna. It replaces the earlier working name. |
| 27 Dec | Enter both challenges, research first, then the app. |
| 27 Dec | Claude Code writes all code. Free tools only. |
| 27 Dec | The app uses Gemini Flash-Lite with a no-AI fallback. |
| 27 Dec | Blackboard is pinned to version 0.2.4. Python packages are pinned in `research/requirements.txt`. |
| 27 Dec | Push to GitHub at the end of every phase. Commits carry only Gaurav's name. |
| 27 Dec | The research finding gets a short name in R8, because the form asks for an insight "no one has clearly named yet". |
| 27 Dec | The Irys trial uses the email registered on Hack2skill, as the form asks. |
| 27 Dec | Gaurav approved the final test rules with five fixes: hidden groups and examples for scoring the request, each must-keep fact once and in varied order, other numbers count as not found, fixed AI models and settings, and a fair comparison when WhatsApp chains stop early. |
| 27 Dec | Gaurav approved all 10 complaints. Do not change them now. They are in `research/data/complaints.json` and `research/data/held_out/complaints.json`. |
| 27 Dec | Notes on even-numbered complaints go in `research/data/held_out/notes.csv`, so they stay unseen until P6. Odd ones go in `research/data/notes.csv`. |

## Facts we have checked

- The dashboard shows two forms, one per challenge, open until 1 January (from Gaurav, 27 Dec).
- The event terms allow one person per team.
- The final test rules were pushed to public GitHub on 27 Dec at 16:07 IST in commit `e3e8a3f`, before any test run.
- The people test finished on 27 Dec: 10 of 10 chains, 30 notes, none stopped. Files: `research/data/notes.csv` and `research/data/held_out/notes.csv`.
- For people, `date_time` is when Gaurav saved the reply on the page, not when the person sent it. Do not use it to report how long people took.
- The GitHub repo is public: https://github.com/Gauravsharma2711/kahasuna (checked 27 Dec).

## Still to confirm

- [x] Both original forms saved in `docs/SUBMISSION_FORMS.md`.
- [ ] The "Challenges" list was empty on the Challenge 02 form. Check it on both forms before submitting.
- [x] Free Gemini limits for Gemini 3.5 Flash Lite, read from the chart in Gaurav's own Google AI Studio on 27 Dec: 15 requests a minute, 250,000 input tokens a minute, 500 requests a day.
- [ ] The live claude.ai plans do not have the 27 December fixes made here in `PRD.md`, `MASTER_PLAN.md` and `PHASE_GUIDE.md`. Do not copy them over these files without checking.
- [ ] Whether Irys gives access to its Long-Context API.
- [ ] Whether the name Kahasuna is free as a domain and on the Play Store.

## Real numbers we may use

Add a number only when it exists in a file. Include the file path.

| Number | What it means | File |
| --- | --- | --- |

## Deviations from the research protocol

None yet.

## Later (not for this hackathon)

- Reading screenshots
- Voice input
- More Indian languages
