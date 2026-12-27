# Kahasuna Phase Guide

Copied from the [live document](https://claude.ai/artifact/XK7deMCBTirycUYJNX1Dc8) on 27 December 2026. If the live document changes, copy it here again.

The work has 10 research phases (R1 to R10) and 10 app phases (P1 to P10). Do them in order, and move on only when the “done when” line is true.

“Claude” below means the planning chat on claude.ai. “Claude Code” means the tool that writes and runs the code.

## All 20 phases

| Phase | Day | What it produces | Your main job |
| --- | --- | --- | --- |
| R1 Setup | 27 Dec | Accounts, GitHub repo, Irys notebook | Sign-ups |
| R2 Test rules | 27 Dec | Fixed method, public on GitHub | Approve the rules |
| R3 Complaints | 27 Dec | 10 complaints with 10 facts each | Check they feel real |
| R4 People test | 27 Dec, evening | WhatsApp chains running | Message people |
| R5 AI test | 28 Dec | 270 AI notes | Paste 90 of them |
| R6 Interviews | 28 Dec | 5 real stories | Talk to people |
| R7 Scoring | 28 Dec | One clean results table | Score the “request” fact |
| R8 Findings | 29 Dec | Charts and one headline | Pick the headline |
| R9 Report | 29 Dec | PDF report and carousel | Edit in your own voice |
| R10 Publish | 29 Dec | Challenge 01 submitted | Post and submit |
| P1 App setup | 30 Dec | Blank app live on the internet | Connect accounts |
| P2 Fact engine | 30 Dec | Working checker with tests | Try 5 examples |
| P3 UI design | 30 Dec | The final look | Give photo references |
| P4 Full flow | 30 Dec | The whole flow works | Test on your phone |
| P5 Safety net | 31 Dec | Privacy, AI-down backup | Try to break it |
| P6 Proof test | 31 Dec | Our app against ChatGPT | Paste 40 notes |
| P7 Irys link | 31 Dec | Blackboard file, findings page | Check the findings |
| P8 Real users | 31 Dec, afternoon | Users, feedback, fixes | Share and collect |
| P9 README and video | 1 Jan | GIF, video, README | Record your voice |
| P10 Submit | 1 Jan, by 6 PM | Challenge 02 submitted | Submit |

## Research phases

### R1. Setup

**Goal:** everything you need is open and saved in one place.

**AI does**

- Claude Code creates the project folder, README draft, MIT licence and Python setup.
- Claude Code connects Irys’s shared notebook with `claude mcp add blackboard -- npx @iqidis/blackboard-mcp`.

**You do**

- Start the Irys 7-day trial with the email you registered on Hack2skill. Skip connecting Gmail and Drive; we don’t need them.
- Create a public GitHub repo called `kahasuna`.
- Unzip the Kahasuna agent pack into the repo, so Claude Code can read the whole plan.
- Copy the full text of both submission forms into a file, including word limits.
- Check your free Gemini limits in Google AI Studio.
- Ask Irys or Hack2skill for Long-Context API access.

**Done when:** you can log in to Irys, the repo is public and both forms are saved.

### R2. Test rules

**Goal:** decide how we test before we see any result.

**AI does**

- Claude writes the question, the exact handover prompt and the scoring rules, with examples of Kept, Changed and Not found.
- Claude Code saves them to GitHub, which records the time.

**You do**

- Read the rules and question anything unclear.
- Ask one friend to be the second scorer.

**Done when:** the rules are public on GitHub and no test has run yet.

### R3. Ten complaints

**Goal:** ten complaints that feel like real Indian life.

**AI does**

- Claude writes 10 complaints of about 150 words in English and Hinglish: refund, broadband, insurance, bank charge, train ticket, courier, hospital bill, coaching fees, rental deposit and appliance repair.
- Claude lists 10 facts for each and marks the four must-keep ones.
- Claude Code checks that every fact really appears in its complaint.

**You do**

- Rewrite any line that sounds fake. Your ear is better than AI’s here.
- Confirm that every company and person is made up.

**Done when:** the 10 complaints are final and saved on GitHub.

### R4. People test

**Goal:** see what happens when real people pass a story on.

**AI does**

- Claude writes the invitation, reminder and thank-you messages.
- Claude Code makes a tracking sheet with chain, person number and text.

**You do**

- Message 40 adults to get 30 players, because some won’t reply.
- Run 10 chains of 3. Send each person only the previous person’s version.
- Paste every version into the sheet, without names.

**Done when:** at least 5 chains are finished by 8 PM on 28 December. The goal is 10.

### R5. AI test

**Goal:** collect 270 AI notes under the same rules.

**AI does**

- Claude Code writes and runs the Gemini script: 90 notes without the fact list and 90 with it. It pauses for the free limits and saves every answer.
- Claude Code makes a paste sheet, so you only copy, paste and save.

**You do**

- Run 30 notes each in Irys, ChatGPT and Claude. At about 2 minutes each, that is 3 hours.
- Open a new chat for every note, with memory off. Write down the model or mode shown.
- Take a screenshot of three interesting failures.

**Done when:** every cell in the sheet has a note, a date and a model name.

### R6. Interviews

**Goal:** hear from people who live with this problem.

**AI does**

- Claude writes five short questions that don’t push people towards an answer.
- Claude sorts your notes into themes, with exact quotes.

**You do**

- Talk to 5 people for 10 minutes each. Include at least two people over 40.
- Ask permission to quote them without their name.

**Done when:** you have 5 sets of notes and at least 3 quotes you may use.

### R7. Scoring

**Goal:** turn 300 notes into one table we can trust.

**AI does**

- Claude Code scores amounts, dates and reference numbers automatically.
- Claude Code marks unclear cases for a person to check, and compares your scores with your friend’s.
- For the other six facts, AI suggests a score and you check one in ten.

**You do**

- Score the “request” fact in all 300 notes as Kept, Changed or Not found.
- Send your friend 60 notes without your scores.

**Done when:** every must-keep fact has a score and we know how often you two agree.

### R8. Findings

**Goal:** find the one result people will remember.

**AI does**

- Claude Code calculates survival after each handoff and how uncertain each number is.
- Claude Code makes three charts: survival by handoff, people beside AI, and with or without the fact list.
- Claude tries to prove our own conclusion wrong.
- Claude suggests three short names for the finding, because the form asks for an insight “no one has clearly named yet”.

**You do**

- Choose the headline, the name for the finding and the best before-and-after example.
- Recount one number by hand from the sheet.

**Done when:** you can say the main finding in one sentence with one number.

### R9. Report and carousel

**Goal:** a report that looks and reads unlike the others.

**AI does**

- Claude drafts a report of 6 to 8 pages. Page 1 is a real message losing its facts, handoff by handoff.
- Claude makes an 8-slide LinkedIn carousel.
- Claude drafts a short “what we’d tell Irys” section with praise and problems.

**You do**

- Rewrite the opening and ending in your own words.
- Paste the draft into Irys in Thorough mode and ask it to challenge the claims.
- Check every number against the results table.

**Done when:** a friend outside tech understands page 1 in 30 seconds.

### R10. Publish and submit

**Goal:** Challenge 01 is in and people are talking about it.

**AI does**

- Claude Code publishes the complaints, notes, scores and code on GitHub.
- Claude fits your answers to the form’s limits and writes the post draft.

**You do**

- Post on LinkedIn, tag Hack2skill and Irys, and add #ProveItWithIRYS.
- Send it to everyone who played and thank them.
- Submit the form and save a screenshot.

**Done when:** you have the submission confirmation and the post is live.

## App phases

### P1. App setup

**Goal:** a blank page is live on the internet, so putting the app online is never a last-day surprise.

**AI does**

- Claude Code creates the Next.js app, folders, tests and a `CLAUDE.md` file with the PRD rules.
- Claude Code writes the setup steps for Vercel.

**You do**

- Connect GitHub to Vercel and add the Gemini key in Vercel’s settings.
- Create a free Supabase project for the counter.

**Done when:** the public link opens on your phone.

### P2. Fact engine

**Goal:** the brain works before we design anything.

**AI does**

- Claude Code writes the rules that read amounts, dates and reference numbers.
- Claude Code adds the Gemini step that finds the promise and the request, and rejects any quote that isn’t in the text.
- Claude Code builds and tests it with 5 of our 10 complaints. The other 5 stay hidden until P6.

**You do**

- Try 5 messages of your own, including messy Hinglish.
- Send every wrong answer back to Claude Code.

**Done when:** all tests pass and your 5 messages give sensible results.

### P3. UI design

**Goal:** an app that looks designed, not generated. This phase is only about how it looks and feels.

**AI does**

- Claude studies your references and writes down the shared style: colours, fonts, spacing, shapes and mood.
- Claude gives you 3 clearly different directions to choose from.
- Claude Code builds the chosen one for phone first, then laptop.
- Claude Code checks readable contrast, keyboard use and long Hinglish text.

**You do**

- Collect 5 to 8 photo references. For each, write one line: “I like this because…”
- Add 1 or 2 examples of what you don’t want.
- Pick a direction, then give at most two rounds of changes.

**Screens to design**

1. Start: headline, sample complaint and one main button.
2. Your facts: four fact cards that can be edited.
3. The result: “You said 4 things. Their reply has 2.” with the original and reply side by side.
4. The correction message with one copy button.
5. Small states: loading, AI down, “Not sure” and nothing found.

**The moment people remember:** facts that didn’t survive fade out of the user’s own message, one by one. The score then appears.

**Prompt to paste with your photos**

```text
You are the lead designer for "Kahasuna", a web app for ordinary people in India.
It checks whether the important facts in a complaint survived when a company wrote them down.

I have attached reference photos. My notes on each:
1. [photo 1]: I like this because ...
2. [photo 2]: I like this because ...
3. [photo 3]: I like this because ...
I do NOT want: ...

Step 1. Before designing, tell me what these photos share: colours, type, spacing, shapes, texture and mood. Take the feeling, not the layout. Do not copy any logo, character or brand.

Step 2. Give me 3 clearly different directions. For each: a name, 5 colour codes, 2 free Google Fonts that support English and Hindi, and a picture of the result screen. Then stop and wait for my choice.

Step 3. Build the chosen direction for these screens: start, your facts, result, correction message, and the small states (loading, AI down, not sure, nothing found).

Rules:
- Phone first, 360 px wide. One main button per screen.
- The sample complaint is already filled in. No login, no menu, no feature grid.
- Signature moment: facts that did not survive fade out of the user's own message one by one, then the score appears. Respect the reduced-motion setting.
- Never use colour alone. Kept, Changed, Not found and Not sure each need a word and an icon.
- Plain, warm words. Never say the company lied.
- Avoid the usual AI look: purple gradients, glass cards, floating blobs, emoji as icons, three equal feature boxes.
- Do not change the fact engine or its tests.
```

**Done when:** someone who has never seen the app can say what it does within 5 seconds.

### P4. Full flow

**Goal:** the one flow works from start to finish, on the live link.

**AI does**

- Claude Code joins the design to the engine and adds both copy buttons.
- Claude Code writes an automatic test that presses the same buttons a judge will.

**You do**

- Complete the flow on your phone on mobile data.
- Watch one person use it without helping them. Note where they stop.

**Done when:** a new visitor gets from opening the page to a copied correction without help.

### P5. Safety net

**Goal:** the app never shows a broken page to a judge.

**AI does**

- Claude Code hides private numbers before text goes to the AI, and tests it.
- Claude Code adds the backup rules, a request limit, clear error messages and a saved result for the sample.
- Claude Code reviews the app for security problems.

**You do**

- Turn off the Gemini key and try the app.
- Paste rubbish, a very long message and an empty reply.

**Done when:** the sample works with the AI switched off, and nothing you paste breaks the page.

### P6. Proof test

**Goal:** an honest answer to “why not just use ChatGPT?”

**AI does**

- Claude Code picks 40 unseen notes from the 5 hidden complaints and runs our app on them.
- Claude Code compares both tools: lost facts caught, and false alarms.

**You do**

- Paste the same 40 notes into ChatGPT with the same question.
- Read every case where the two disagree.

**Done when:** the result is on GitHub, whether we win or lose.

### P7. Irys link

**Goal:** Irys is truly used, and our work is useful to them.

**AI does**

- Claude Code saves each check in Irys’s blackboard format: facts, gaps and changes.
- Claude Code compares the notes and final documents in Irys’s published examples and lists numbers that disappeared.
- If there is a clear bug, Claude Code prepares a small fix with a test.

**You do**

- Check each finding against the original document. Some numbers are left out on purpose.
- Approve the fix before it is sent to Irys on GitHub.

**Done when:** a sample file opens in Irys’s tool and the findings page is published.

### P8. Real users

**Goal:** real people use it, and we improve it from what they say.

**AI does**

- Claude writes the launch post and WhatsApp messages.
- Claude Code fixes the top three problems and turns on the counter.

**You do**

- Post before 3 PM and message everyone from the R4 chains.
- Collect feedback in one Google Form with 3 questions.
- Ask 3 people if you may quote them.

**Done when:** the top three problems are fixed. The goal is 50 finished checks and 10 replies.

### P9. README and video

**Goal:** a judge understands everything in one minute without running any code.

**AI does**

- Claude writes the video script, which names the judging area for each part.
- Claude Code turns your recording into a GIF and a 60-second version.
- Claude Code builds the README with the GIF first and setup steps last.

**You do**

- Record the screen and your own voice. Two clean takes are enough.
- Save the backup video on your laptop, phone and Google Drive.
- Ask a friend to read only the first screen of the README and tell you what the app does.

**Done when:** your friend explains it correctly and the video is under 3 minutes.

### P10. Final check and submit

**Goal:** the app entry is submitted by 6 PM on 1 January.

**AI does**

- Claude Code tests every link, runs all tests and checks that no key is public.
- Claude reviews your answers as a strict judge and fits them to the form.

**You do**

- Open every link in a private window and on another phone.
- Post the final user numbers.
- Submit the form, then save the confirmation screenshot.

**Done when:** you have the confirmation and the live app still works.
