# Kahasuna Master Plan

This file holds the dates, the cut list and the submission checklists. The app parts were rewritten on 29 December 2026 for the wider app.

Research is submitted by the evening of Dec 29, 2026. The app is submitted by 6 PM on Jan 1, 2027, well before the portal closes.

## Schedule

| Day | Work | Public post |
| --- | --- | --- |
| 27 Dec | R1 to R4: set up, write, start chains | |
| 28 Dec | R5 to R7: run AIs, interviews, scoring | One real chain |
| 29 Dec | R8 to R10: report, post, submit Challenge 01 | Research |
| 30 Dec | P1 to P4: setup, engine, design, main flow live | |
| 31 Dec | P5 to P8: wider app, proof test, Irys, real users | App is live |
| 1 Jan | P9 to P10: README, video, submit Challenge 02 | User results |

Research comes first because it gives the app three things: real test data, a real headline number and its first audience.

## Who does what

AI writes every line of code. You do the things that need a real person, a login or a judgement.

| Work | You | Claude in chat | Claude Code |
| --- | --- | --- | --- |
| Accounts, passwords, API keys | Yes |  |  |
| Complaints, prompts, report draft | Check they feel real | Writes |  |
| Pasting tests into Irys, ChatGPT and Claude | Yes |  |  |
| WhatsApp chains and interviews | Yes | Writes the messages |  |
| Gemini tests, scoring, charts | Check the results |  | Writes and runs |
| Scoring the “request” fact | Yes, plus a friend |  |  |
| UI references and taste | Yes |  | Designs and builds it |
| App, tests, deployment setup | Press the buttons, try it on your phone |  | Writes |
| Voice, video recording, posts | Yes |  | Writes the script and drafts, makes the GIF |
| Submitting both forms | Yes |  | Checks the answers |

### Working rules

- One phase at a time. Move on only when its “done when” line is true.
- Save to GitHub at the end of every phase, so there is always a working version.
- Keep the Gemini key in `.env`. Never paste it into a chat.
- Read every number before posting it. If we didn’t measure it, it doesn’t go in.

## How we use what Irys gives us

Irys appears in both entries in ways a judge can open and check.

| What Irys gives | How we use it | Proof we show |
| --- | --- | --- |
| 7-day free trial | One of the four AIs in the test | All 30 Irys notes, published |
| Workbench | A second reader that challenges our draft report | What it caught and what we changed |
| Blackboard MCP | Claude Code’s shared notebook across all phases | The exported reasoning graph |
| Blackboard format | Each app check saves its facts, gaps and changes | A sample file that opens in their tool |
| Published example runs | Our checker (F23) compares their notes with their final documents | A short findings page, and a code fix if we find a real bug |

Start the trial in phase R1 and download every answer the same day. The full tech stack is in the PRD.

The event page also mentions a Long-Context API. Another participant reported that it has a waitlist, so nothing here depends on it. Ask for access in R1; if it arrives, treat it as a bonus.

## How we stand out

Most posts under #ProveItWithIRYS explain a named “gap” with a long text and a PDF. Ours shows one real message falling apart in front of the reader.

| Common approach | What we do |
| --- | --- |
| Opens with “Excited to share” | Opens with a real before-and-after message |
| Made-up test data only | Real people retelling, next to four AIs |
| Written for lawyers and developers | Written for anyone who has called customer care |
| Claims the tool wins | Publishes the full data, including where it fails |
| Ends with “thoughts?” | Ends with “Which fact went missing?” and a link to try |

### Post plan

| Date | Post | First line |
| --- | --- | --- |
| 28 Dec | One WhatsApp chain, shown as four messages | “I told 3 friends one complaint. Read what the third one heard.” |
| 29 Dec | Research carousel and report | “We passed 10 complaints through 4 AIs and 30 people. Here is what survived.” |
| 31 Dec, before 3 PM | The app, as a screen recording | “AI rewrote it. Did your facts survive?” |
| 1 Jan | Real user numbers and one user quote | “\[x\] checks finished. Here is what people told us.” |

The research lines assumed the test finishes as planned. Change the numbers to match what really happened. The counter knows only how many checks were finished, not how many people there were or what was missing, so do not claim more. App posts say that we tested complaints only.

Tag Hack2skill and Irys, use #ProveItWithIRYS, and reply to every comment on the same day.

### WhatsApp message to start a chain

The four messages (invitation, how to play, reminder and thank-you) are in `research/tools/chain.html`, in English and Hinglish. Invite every player with the same message.

When they reply, copy only their version to the next person. Do not use Forward, and never send the original.

## Checkpoints and cut list

Each checkpoint has a time and a decision made in advance, so a delay never becomes a crisis.

| When | If this is true | Then |
| --- | --- | --- |
| 28 Dec, 8 PM | Fewer than 5 chains are finished | Call the people test a pilot and say so |
| 29 Dec, 4 PM | The report isn’t ready | Submit a shorter version: question, method, chart, limits |
| 31 Dec, 12 PM | The main flow (P4) doesn’t work live from start to finish | Stop P5 to P7 and fix only the flow |
| 31 Dec, 3 PM | P5 to P7 are not finished | Post the app anyway with what works; hide what doesn’t |
| 1 Jan, 2 PM | Anything | Stop changing code; only record and submit |
| 1 Jan, 6 PM | Anything | The app entry is submitted |

If time runs short, cut in this order:

1. The extras: calendar reminder (F22), share card (F12), tested sentence (F21), fact strip (F20), Where did it break? (F17), Spot the trap (F18).
2. The Irys findings page, then the firm version of the correction (F14).
3. The proof test (P6) with fewer notes, chosen before it runs.
4. The wider app: keep the AI summary and drop the other kinds.

Never cut the main flow, Send to WhatsApp, the fallback, the counter, the README first screen, real users (P8) or the video.

### Backups

- **App down:** play the recorded 60-second video.
- **AI down:** the sample flow and basic rules still work.
- **Internet down:** run the copy on your laptop.
- **Form problem:** save all answers and links in a file, take screenshots and email support@hack2skill.com.

## Submission checklist

The exact fields and limits are in [SUBMISSION_FORMS.md](SUBMISSION_FORMS.md). Check the empty "Challenges" list again before submitting.

### Challenge 01: Research

- [ ] Report as a PDF with a public link, and the uploaded file is 5 MB or less
- [ ] Finding has a short, clear name of its own
- [ ] Report lists the AI tools used and what worked well
- [ ] All complaints, notes and scores public on GitHub
- [ ] LinkedIn post live with #ProveItWithIRYS
- [ ] Irys comparison included
- [ ] AI help and limits stated openly
- [ ] Form submitted and screenshot saved

### Challenge 02: App

What the organisers ask for, and where we do it. Their exact words are in [SUBMISSION_FORMS.md](SUBMISSION_FORMS.md).

| They ask for | How we meet it | Phase | State on 29 December |
| --- | --- | --- | --- |
| An open-source application, or a fix or contribution. Your own project is allowed | Kahasuna, our own app, with all code public | P1 to P8 | Done, live at https://kahasuna.vercel.app |
| A public GitHub repository | `Gauravsharma2711/kahasuna` | R1 | Done, opens without a login |
| A clear README | App first, with its GIF, links, test result and how to run it, then the research. The video link is there | P9 | Done |
| A licence | MIT, in `LICENSE` | R1 | Done |
| A walkthrough of up to 3 minutes, with the project working live and a voiceover | Screen recording of the live link in Gaurav's own voice | P9 | Made, in Gaurav's own voice |
| The walkthrough posted on YouTube or LinkedIn | Gaurav posts it as public and puts the link in the form | P9 | [Posted](https://www.linkedin.com/posts/gauravsharma27_proveitwithirys-activity-7544413309446455296-82-y) on 31 December, 8:15 PM |
| Repository, post and live link open for judges | Each one opened in a private window, and on a phone that is not logged in | P10 | All open without a login (checked by Claude, 31 December). The phone check by Gaurav is open |
| Irys use is optional | Blackboard file (`irys/sample/`) and findings page (`irys/FINDINGS.md`) | P7 | Done |
| Product sense, one third of the marks | One clear problem, one main flow, the same check for other texts, interviews, Send to WhatsApp | P3, P4, P5, P8 | Done, except feedback from users |
| Engineering quality, one third | Code compares, quotes are checked, tests, works with the AI off, proof test | P2, P4, P5, P6 | Done |
| Go-to-market, one third | Launch post, real users, feedback, business model | P8, P9 | Post is live. No finished checks and no feedback yet |

The three areas count equally, so P8 (real users) must not be dropped to add more features.

- [x] Live app opens in a private window without login. Use the main Vercel address, not a preview address, which may ask for a login
- [x] Public GitHub repo with README and MIT licence
- [x] README first screen: who, GIF, links, one number
- [x] Demo video under 3 minutes, recorded on the live link, that names each judging area
- [x] 60-second backup video saved offline
- [x] Public LinkedIn or YouTube post with the full demo video and voiceover. It plays in a private window, and its link is in the form and the README
- [ ] Every link tested on a phone that isn’t logged in
- [ ] Form submitted and screenshot saved
