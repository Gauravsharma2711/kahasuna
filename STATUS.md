# Kahasuna status

Update this file at the end of every phase and whenever a decision changes.

## Now

- **Current phase:** R1 Setup
- **Next action:** Gaurav signs in to Irys with his Hack2skill email and pastes the original Challenge 02 form. Then R1 is done and he reviews the test rules (R2).
- **Blocked by:** Irys login and the original Challenge 02 form (both from Gaurav)

## Phases

| Phase | Day | State |
| --- | --- | --- |
| R1 Setup | 27 Dec | In progress |
| R2 Test rules | 27 Dec | Drafted, needs approval |
| R3 Ten complaints | 27 Dec | Not started |
| R4 People test | 27 Dec | Not started |
| R5 AI test | 28 Dec | Not started |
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

## Facts we have checked

- The dashboard shows two forms, one per challenge, open until 1 January (from Gaurav, 27 Dec).
- The event terms allow one person per team.
- The GitHub repo is public: https://github.com/Gauravsharma2711/kahasuna (checked 27 Dec).

## Still to confirm

- [x] Challenge 01 form text saved in `docs/SUBMISSION_FORMS.md`. Its "Challenges" options and start date are UNCLEAR.
- [ ] Original Challenge 02 form. The saved text looks like a rewritten guide.
- [ ] Free Gemini limits shown in Gaurav's own Google AI Studio for `gemini-3.5-flash-lite`. The numbers he sent are ranges with no model name (15 to 30 requests a minute, 500 to 1,500 a day).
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
