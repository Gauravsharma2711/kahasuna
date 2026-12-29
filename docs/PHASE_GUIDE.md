# Kahasuna Phase Guide

The research phases were copied from Gaurav's planning document on 27 December 2026. The app phases were rewritten on 29 December.

The work has 10 research phases (R1 to R10) and 10 app phases (P1 to P10). Do them in order, and move on only when the “done when” line is true.

In the research phases, “Claude” means the planning chat on claude.ai. The app phases use only Claude Code, the tool that writes and runs the code.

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
| P2 Fact engine | 30 Dec | Working checker for any two texts, with tests | Try 5 examples |
| P3 UI design | 30 Dec | The final look | Give photo references |
| P4 Main flow | 30 Dec | The complaint flow works live, with Send to WhatsApp | Test on your phone |
| P5 Wider app | 31 Dec, morning | Notes, summaries, notices and quotes; safety check | Try to break it |
| P6 Proof test | 31 Dec, morning | Our app against asking an AI directly | Read the disagreements |
| P7 Irys link and extras | 31 Dec | Blackboard file, findings page, small tools | Check the findings |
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

These phases were rewritten on 29 December 2026 for the wider app. Claude Code does everything in them except the “Gaurav does” lists. IDs such as F13 are explained in [PRD.md](PRD.md), and their rules are in [TECH_SPEC.md](TECH_SPEC.md).

The order protects one thing: the main flow works on the live link before anything else is added.

### P1. App setup

**Goal:** a blank page is live on the internet, so putting the app online is never a last-day surprise.

**Claude Code does**

- Create the Next.js app in `app/`, with the folders from `TECH_SPEC.md`, section 1, and one passing test of each type.
- Write exact steps for Vercel and Supabase.

**Gaurav does**

- Connect the GitHub repo to Vercel, with `app` as the root folder.
- Type the Gemini key in Vercel’s settings. Never in the chat. The copy in `.env` on your computer is already there.
- Create a free Supabase project for the counter.

**Done when:** the public link opens on your phone, on mobile data.

### P2. Fact engine

**Goal:** the brain works before we design anything.

**Claude Code does**

- Hide private numbers before any text goes to the AI (F9). This comes first, so no real text is ever sent without it.
- Write the rules that read and compare amounts, dates and reference numbers (F5).
- Add several facts of one type (F23), what was added (F24) and the added-up check (F15).
- Add the Gemini step that finds the main amount, the main date and the request, and reject any quote that is not in the text (F2, F6).
- Test with the 5 odd-numbered complaints, the 20 follow-up complaints and the five samples. The even-numbered complaints stay unseen until P6.

**Gaurav does**

- Try 5 messages of your own, including messy Hinglish and one that is not a complaint.
- Send every wrong answer back.

**Done when:** all tests in `TECH_SPEC.md`, section 11, for the engine pass, and your 5 messages give sensible results.

### P3. UI design

**Goal:** an app that looks designed, not generated. This phase is only about how it looks and feels.

**Claude Code does**

- Study the references and write down the shared style: colours, fonts, spacing, shapes and mood.
- Give 3 clearly different directions to choose from.
- Build the chosen one for phone first, then laptop, and record it in `docs/DESIGN.md`.
- Check readable contrast, keyboard use and long Hinglish text.

**Gaurav does**

- Collect 5 to 8 photo references. For each, write one line: “I like this because…”
- Add 1 or 2 examples of what you don’t want.
- Pick a direction, then give at most two rounds of changes.

**Screens to design**

1. Start: headline, sample complaint, one main button, and the other uses as cards further down the page.
2. Your facts: cards that can be edited. Four for a complaint, up to 8 for other texts.
3. The result: the headline score, with the original and the rewrite side by side, and what was added.
4. The message: polite or firm, with **Send to WhatsApp** and a copy button, and the note that tells the user to pick the chat.
5. Small states: loading, AI down, AI switched off, “Not sure”, nothing found and all kept.
6. The extra tools, each on its own page: Where did it break? and Spot the trap.

**The moment people remember:** facts that didn’t survive fade out of the user’s own text, one by one. The score then appears.

**Prompt to paste with your photos**

```text
You are the lead designer for "Kahasuna", a web app for ordinary people in India.
Its one line: "AI rewrote it. Did your facts survive?"
It checks whether the important facts in a text survived when a person or an AI rewrote it.
It opens with a complaint and a company's reply. Other uses, such as an AI note, an AI summary, a forwarded notice or a quote, are cards further down the page.

I have attached reference photos. My notes on each:
1. [photo 1]: I like this because ...
2. [photo 2]: I like this because ...
3. [photo 3]: I like this because ...
I do NOT want: ...

Step 1. Before designing, tell me what these photos share: colours, type, spacing, shapes, texture and mood. Take the feeling, not the layout. Do not copy any logo, character or brand.

Step 2. Give me 3 clearly different directions. For each: a name, 5 colour codes, 2 free Google Fonts that support English and Hindi, and a picture of the result screen. Then stop and wait for my choice.

Step 3. Build the chosen direction for the six groups of screens in docs/PHASE_GUIDE.md, P3.

Rules:
- Phone first, 360 px wide. One main button per screen.
- The sample complaint is already filled in. No login, no menu, no feature grid. Other uses are cards further down the page.
- On the message screen, Send to WhatsApp is the main button and Copy is the second.
- Signature moment: facts that did not survive fade out of the user's own text one by one, then the score appears. Respect the reduced-motion setting.
- Never use colour alone. Kept, Changed, Not found and Not sure each need a word and an icon.
- Plain, warm words. Never say the company or the AI lied.
- Avoid the usual AI look: purple gradients, glass cards, floating blobs, emoji as icons, three equal feature boxes.
- Do not change the fact engine or its tests.
```

**Done when:** someone who has never seen the app can say what it does within 5 seconds.

### P4. Main flow

**Goal:** the complaint flow works from start to finish on the live link, even with the AI down.

**Claude Code does**

- Join the design to the engine for the `complaint` kind (F1 to F7).
- Add **Send to WhatsApp** and the copy buttons (F13).
- Add the backup rules, the saved sample result, the request limit and clear error messages (F8).
- Write an automatic test that presses the same buttons a judge will.

**Gaurav does**

- Complete the flow on your phone on mobile data. Press Send to WhatsApp and send the sample correction to yourself.
- Watch one person use it without helping them. Note where they stop.

**Done when:** a new visitor gets from opening the page to a sent or copied correction without help, and the sample works with no Gemini key.

### P5. Wider app and safety check

**Goal:** the same check works on other texts, and nothing a visitor pastes breaks the page.

**Claude Code does**, in this order

1. Add the other kinds with their samples: AI note, AI summary, forwarded notice and something else (F16, F23).
2. Show what was added, with the added-up warning (F24, F15).
3. Add the block of missing facts (F25), then the firm version of the correction (F14).
4. Add the AI off switch (F19) and the counter (F11).
5. Review the app for security problems and fix what it finds.

**Gaurav does**

- Try one real message of each kind. Do not use a medical or legal text.
- Paste rubbish, a very long message and an empty reply.

**Done when:** all five samples work with the AI off, and nothing you paste breaks the page.

### P6. Proof test

**Goal:** an honest answer to “why not just ask an AI?”

**Claude Code does**

- Before running anything, write down the question, how the 40 notes are picked and how both are scored, and commit it.
- Pick 40 unseen notes from the 5 even-numbered complaints with a fixed random seed. Run our app on them.
- Send the same 40 pairs to Gemini 3.5 Flash-Lite with one plain question: which facts changed or are missing?
- Compare both with our published scores: lost facts caught, and false alarms.
- Publish the result and its limits. It compares our app with one small model, not with ChatGPT, and it covers complaints only.

**Gaurav does**

- Read the cases where the two disagree. There is nothing to paste or score.

**Done when:** the result is on GitHub, whether we win or lose. Do not change the engine because of these 40 notes and then report the same test again.

### P7. Irys link and extras

**Goal:** Irys is truly used, and our work is useful to them. Extras come after that, only if there is time.

**Claude Code does**, in this order

1. Save each check in Irys’s blackboard format: facts, gaps and changes (F10).
2. Compare the notes and final documents in Irys’s published examples and list numbers that disappeared. If there is a clear bug, prepare a small fix with a test.
3. Extras, one at a time: Spot the trap (F18), Where did it break? (F17), the fact strip (F20), the tested sentence (F21), the share card (F12) and the calendar reminder (F22).

**Gaurav does**

- Check each Irys finding against the original document. Some numbers are left out on purpose.
- Approve the fix before it is sent to Irys on GitHub.

**Done when:** a sample file opens in Irys’s tool and the findings page is published. Extras are not needed for “done”. If it is close to 3 PM on 31 December, start P8 and come back to the extras later.

### P8. Real users

**Goal:** real people use it, and we improve it from what they say.

**Claude Code does**

- Write the launch post, the WhatsApp messages and the 3 questions for the feedback form.
- Fix the top three problems people report.

**Gaurav does**

- Post before 3 PM and message everyone from the R4 chains.
- Collect feedback in one Google Form with the 3 questions.
- Ask 3 people if you may quote them.
- Ask 3 to 5 people who work in support or run a small business: “Would you use this, and who would pay for it?”

**Done when:** the top three problems are fixed. The goal is 50 finished checks and 10 replies.

### P9. README and video

**Goal:** a judge understands everything in one minute without running any code.

**Claude Code does**

- Write the video script, which names the judging area for each part, and the text for the video post.
- Make the app GIF and a 60-second version of the recording. Ask before installing any tool.
- Rebuild the README with the app GIF first and setup steps last. The steps let a stranger run the app from a fresh copy, with no key. The research story and its links stay.

**Gaurav does**

- Record the screen and your own voice, using the app on its live link. Two clean takes are enough.
- Post the full video on YouTube or LinkedIn. On YouTube choose **Public**, not Private. Send the link for the README.
- Save the backup video on your laptop, phone and Google Drive.
- Ask a friend to read only the first screen of the README and tell you what the app does.

**Done when:** your friend explains it correctly, the video is under 3 minutes, and its post plays in a private window.

### P10. Final check and submit

**Goal:** the app entry is submitted by 6 PM on 1 January.

**Claude Code does**

- Go through the Challenge 02 table in `MASTER_PLAN.md`, line by line.
- Test every link, run all tests and check that no key is public.
- Check that no page or post claims the app is proven for anything except complaints.
- Fit the answers to the form and review them as a strict judge.

**Gaurav does**

- Open the GitHub repository, the video post and the live app in a private window and on another phone. None may ask for a login.
- Post the final user numbers.
- Submit the form, then save the confirmation screenshot.

**Done when:** you have the confirmation and the live app still works.
