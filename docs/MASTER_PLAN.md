# Kahasuna Master Plan

Copied from the [live document](https://claude.ai/artifact/8TKZ5Fg6fyF7iHxKCDXvrQ) on 27 December 2026. If the live document changes, copy it here again.

Research is submitted by the evening of Dec 29, 2026. The app is submitted by 6 PM on Jan 1, 2027, well before the portal closes.

## Schedule

| Day | Work | Public post |
| --- | --- | --- |
| 27 Dec | R1 to R4: set up, write, start chains | |
| 28 Dec | R5 to R7: run AIs, interviews, scoring | One real chain |
| 29 Dec | R8 to R10: report, post, submit Challenge 01 | Research |
| 30 Dec | P1 to P4: engine, UI, full flow | |
| 31 Dec | P5 to P8: harden, test, real users | App is live |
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
| UI references and taste | Yes | Turns them into a design prompt | Builds it |
| App, tests, deployment setup | Press the buttons, try it on your phone |  | Writes |
| Voice, video recording, posts | Yes | Writes the script and drafts | Makes the GIF |
| Submitting both forms | Yes | Checks the answers |  |

### Working rules

- One phase at a time. Move on only when its “done when” line is true.
- Save to GitHub at the end of every phase, so there is always a working version.
- Keep the Gemini key in `.env.local`. Never paste it into a chat.
- Read every number before posting it. If we didn’t measure it, it doesn’t go in.

## How we use what Irys gives us

Irys appears in both entries in ways a judge can open and check.

| What Irys gives | How we use it | Proof we show |
| --- | --- | --- |
| 7-day free trial | One of the four AIs in the test | All 30 Irys notes, published |
| Workbench | A second reader that challenges our draft report | What it caught and what we changed |
| Blackboard MCP | Claude Code’s shared notebook across all phases | The exported reasoning graph |
| Blackboard format | Each app check saves its facts, gaps and changes | A sample file that opens in their tool |
| Published example runs | Our checker compares their notes with their final documents | A short findings page, and a code fix if we find a real bug |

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
| 31 Dec, before 3 PM | The app, as a screen recording | “You said 4 things. How many did they write down?” |
| 1 Jan | Real user numbers and one user quote | “\[x\] people checked their complaint. Here is what was missing.” |

These lines assume the test finishes as planned. Change the numbers to match what really happened.

Tag Hack2skill and Irys, use #ProveItWithIRYS, and reply to every comment on the same day.

### WhatsApp message to start a chain

Send this to the first person in each chain:

> Hi! Quick 2-minute game for my hackathon research. I’ll send you a short made-up complaint. Read it once, close it, then tell me the story in your own words, like you’re passing it to a friend. No looking back! I may publish your version, but never your name. Are you in?

When they reply, forward only their version to the next person. Never send the original.

## Checkpoints and cut list

Each checkpoint has a time and a decision made in advance, so a delay never becomes a crisis.

| When | If this is true | Then |
| --- | --- | --- |
| 28 Dec, 8 PM | Fewer than 5 chains are finished | Call the people test a pilot and say so |
| 29 Dec, 4 PM | The report isn’t ready | Submit a shorter version: question, method, chart, limits |
| 31 Dec, 12 PM | The flow doesn’t work from start to finish | Stop all extras and fix only the flow |
| 1 Jan, 2 PM | Anything | Stop changing code; only record and submit |
| 1 Jan, 6 PM | Anything | The app entry is submitted |

If time runs short, cut in this order: share card, usage counter, second and third Gemini repeats, Irys findings page. Never cut the sample flow, the fallback, the README first screen or the video.

### Backups

- **App down:** play the recorded 60-second video.
- **AI down:** the sample flow and basic rules still work.
- **Internet down:** run the copy on your laptop.
- **Form problem:** save all answers and links in a file, take screenshots and email support@hack2skill.com.

## Submission checklist

The exact fields and limits are in [SUBMISSION_FORMS.md](SUBMISSION_FORMS.md). Items marked UNCLEAR there still need checking on your own dashboard.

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

- [ ] Live app opens in a private window without login
- [ ] Public GitHub repo with README and MIT licence
- [ ] README first screen: who, GIF, links, one number
- [ ] Demo video under 3 minutes that names each judging area
- [ ] 60-second backup video saved offline
- [ ] Public LinkedIn or YouTube post with the full demo video and voiceover
- [ ] Every link tested on a phone that isn’t logged in
- [ ] Form submitted and screenshot saved
