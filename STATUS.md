# Kahasuna status

Update this file at the end of every phase and whenever a decision changes.

## Now

- **Current phase:** P10 Final check and submit. The app, the README and the video post are live. P8 is open: no real use has been counted yet. The form answers are in `private/p10/FORM.md` (not on GitHub). Irys merged our fix, [pull request 70](https://github.com/dl1683/irys-stateful-swarms/pull/70), on 31 December.
- **Live link:** https://kahasuna.vercel.app/ (every push to `main` updates it).
- **R10 Publish and submit** is still open. It is done only when Gaurav sends the LinkedIn post link and a screenshot of the submitted form.
- **What P1 made:** the app is in `app/` with a plain start page. It builds and runs with all four settings missing. One Vitest test and one browser test (at 360 px and 1366 px) pass.
- **What P2 made:** `app/src/engine/` hides private numbers, finds the facts and compares them. `app/src/ai/` asks Gemini and checks its quotes. The five samples are in `app/src/data/samples.ts`. If the AI fails, basic rules take over.
- **What P9 made so far:** the video (`video/`; finished file in `private/video/kahasuna.mp4`, 2 minutes 27 seconds, and a 52-second backup with only the app) and a new README with the app first. The video's link is in the README's first line of links.
- **What P7 made:** a file for Irys's Blackboard tool from every check (sample: `irys/sample/`), a page about numbers in Irys's published examples (`irys/FINDINGS.md`), a small fix for Irys ([pull request 70](https://github.com/dl1683/irys-stateful-swarms/pull/70), our copy in `irys/fix/`), and all six extras: the game, "Where did it break?", the facts in one line, the tested sentence with a copy button, the score picture and the reminder.
- **What P6 made:** `npm run proof`, which compares the app with two questions to Gemini on 40 unseen notes, and the result with its limits in `app/proof/`.
- **What P5 made:** a list to pick what you are checking, "Add a fact we missed", the "Not in the original" box, polite, firm and facts-only messages, the AI off switch, the usage counter, and a safety check.
- **What P4 made:** the rules show the facts at once and the AI improves them after, a "please confirm" message for people with no reply yet, a tick box to add an unsure fact to the message, sending to a number, sending the original text, and "Share another way". The test page `/try` is gone.
- **What P3 made:** the intro, the first screen with the checker, How it works, Our research, Other uses and the sticker footer. The design is in `docs/DESIGN.md`. The polite correction, WhatsApp and Copy already work.
- **Next action:** the Challenge 02 form is submitted (from Gaurav, 31 December). Gaurav keeps a screenshot of the confirmation, and confirms if the Challenge 01 form is submitted too; it closes on 1 January. If possible: one person uses the app while Gaurav watches, and a friend reads the README's first screen. The feedback form link is not here yet. Gaurav also still checks the Datadog facts in `irys/FINDINGS.md`.
- **Count real use:** write down the exact time of the post here. Then, in `app/`: `npm run usage -- "2026-12-31 14:00"` with that time. It saves `app/usage.json`. Post time: scheduled by Gaurav for 31 December, 8:15 PM IST (`"2026-12-31 20:15"`). The post is public and went out at 8:15:01 PM: https://www.linkedin.com/posts/gauravsharma27_proveitwithirys-activity-7544413309446455296-82-y. Count on 31 December at 11:35 PM: 0 finished checks, 0 corrections copied, 0 WhatsApp presses, 0 game answers. Count again before submitting.
- **Run the app:** in `app/`, `npm install`, then `npm run dev`. Tests: `npm test`, and `npm run build` followed by `npm run test:e2e` (uses Microsoft Edge). `npm run irys` opens our sample file in Irys's real tool.
- **Still open in R10:** Gaurav's LinkedIn post link and form screenshot. `research/report/Kahasuna-carousel.pdf` still opens with the old headline; the new version has three sample slides (1, 5 and 8) waiting for his OK.
- **Drafts:** posts, first comment, replies, form answers, thank-you message and checklist are in `private/r10/` (not on GitHub).
- **GitHub page:** the About text and six topics were updated on 31 December. For Gaurav: upload `assets/social-preview.png` as the social preview.
- **Story GIF:** `assets/story.gif` is at the top of the README. The app clip `assets/app.gif` comes second, under "What you do" (Gaurav's choice, 31 December). It tells the real result of complaint F06, run 2, and is not an app demo. Source: `assets/story/story.html`. Run `assets/story/build.py` to build the GIF, the still picture and the social preview again.
- **Blocked by:** Nothing in the app. R10 waits for the post link and the form screenshot.
- **Paper and carousel:** `research/report/`. Edit the text in `research/report/templates/`, then run `research/src/report.py`. It fills in the numbers from the result files and stops if a quote is not word for word. Figures: `research/src/figures.py` makes them with Excalidraw.
- **Results:** `research/output/results.json`, made by `research/src/findings.py`. Follow-up test: `research/output/followup.json`, made by `research/src/followup.py`. The 12 discussed notes use the decision in `settled.csv`. Do not run `score.py pages` again.

## Phases

| Phase | Day | State |
| --- | --- | --- |
| R1 Setup | 27 Dec | Done |
| R2 Test rules | 27 Dec | Done |
| R3 Ten complaints | 27 Dec | Done |
| R4 People test | 27 Dec | Done |
| R5 AI test | 28 Dec | Done |
| R6 Interviews | 28 Dec | Done |
| R7 Scoring | 28 Dec | Done |
| R8 Findings | 29 Dec | Done (28 Dec) |
| R9 Report and carousel | 29 Dec | Done (29 Dec) |
| R10 Publish and submit | 29 Dec | In progress |
| P1 App setup | 30 Dec | Done (29 Dec) |
| P2 Fact engine | 30 Dec | Done (29 Dec) |
| P3 UI design | 30 Dec | Done (30 Dec) |
| P4 Main flow | 30 Dec | Done (30 Dec) |
| P5 Wider app | 31 Dec | Done (30 Dec) |
| P6 Proof test | 31 Dec | Done (31 Dec) |
| P7 Irys link and extras | 31 Dec | Done (31 Dec). Gaurav's check of the findings is open |
| P8 Real users | 31 Dec | In progress |
| P9 README and video | 1 Jan | Done (31 Dec), except that a friend still has to read the README's first screen |
| P10 Final check and submit | 1 Jan | Submitted on 31 December (from Gaurav, 11:42 PM). The confirmation screenshot has not been seen by Claude |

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
| 28 Dec | R6 stays open for the 5 interviews. R7 runs now, side by side. |
| 28 Dec | Gemini (`gemini-3.5-flash-lite`) suggests the scores for the six other facts. It does not see the group names. The same model wrote the two Gemini groups, so the report must say this. |
| 28 Dec | Gaurav checks a random 10% of the AI scores (180, random seed 2026) without seeing the AI's answer. |
| 28 Dec | R8 headline (first result, not confirmed, see 29 Dec): "The AI remembered the money. It forgot the promise." The Gemini numbers must stay beside it: 16 of 30 notes lost the promised date, and all 16 still had the amount. |
| 28 Dec | The finding is named The Clean Note Trap. The example is Gemini, C01, run 1. Details and limits: `research/FINDINGS.md`. |
| 29 Dec | Gaurav asked Claude to write the report's opening and ending from our own data instead of writing them himself. They use only the interviews and results. No personal story was invented. |
| 29 Dec | (Replaced later the same day.) The headline stays "It forgot the promise." Claude suggested "date" after two reader tests, and Gaurav did not take it up. |
| 29 Dec | Before R10, Gaurav asked for the weak points to be fixed, a standard research paper format and Excalidraw figures. The old matplotlib charts were removed. |
| 29 Dec | A follow-up test was added: 20 new complaints, three prompts, 360 Gemini notes. Plan: `research/FOLLOWUP_PLAN.md`, in commit `0f3e7b3`, before the first note. |
| 29 Dec | The follow-up did not support the headline "The AI remembered the money. It forgot the promise." Claude changed the paper's title to "The Clean Note Trap: How AI Handover Notes Lose Key Facts, and the One Sentence That Kept Them". The old headline stays in the paper and carousel as our first result, which we then corrected. Gaurav confirmed the title later on 29 Dec. |
| 29 Dec | The Clean Note Trap now means any key fact that is missing or changed without the note saying so, not only the promised date. |
| 29 Dec | Gaurav asked for lively, light colours in the figures. Each fact keeps one colour everywhere: amount orange, promised date pink, reference violet, request green. |
| 29 Dec | Six fixes to the paper, asked for by Gaurav: main result and a new Figure 1 on page 1, shorter abstract, the ₹9,300 example first, a "who this is for" table, two softer claims, and larger figure text. The table of extra checks moved to Appendix C. No data or limit was removed. |
| 29 Dec | README shows the research first: the story GIF, the paper, the carousel and 21 of 40 against 0 of 40. It says the app is not built yet. The app GIF and live link come in P9. |
| 29 Dec | pandas, matplotlib and Jupyter were removed because no code used them. `test_setup.py`, which only tested them, was replaced by `test_readme.py`, which checks links, numbers and quotes. |
| 29 Dec | Gaurav approved three still frames, and the story GIF replaced Figure 1 in the README. Figure 1 stays in the paper. Fonts: Bricolage Grotesque, Caveat and Courier Prime, all under the SIL Open Font License 1.1. |
| 29 Dec | Gaurav confirmed the paper title: "The Clean Note Trap: How AI Handover Notes Lose Key Facts, and the One Sentence That Kept Them". |
| 29 Dec | The carousel will open with the ₹8,900 and ₹9,300 example instead of the old headline, and use the look of the story GIF. |
| 29 Dec | LinkedIn gets the carousel PDF, not the GIF. The PDF can hold the test, the limits and the closing question. |
| 29 Dec | Send to WhatsApp copies the message and opens WhatsApp with it filled in. The user picks the chat and presses send. The app never suggests a company's number, because we cannot check it. |
| 29 Dec | Business model: free for customers; support teams and software makers pay. It is a plan, not a result. No payments in the hackathon. |
| 29 Dec | Gaurav chose a wider app: check any original against any rewritten version. The first screen still opens with the complaint. One line: "AI rewrote it. Did your facts survive?" We tested complaints only, so we claim nothing about other uses. No medical or legal documents. |
| 29 Dec | The app plan (F1 to F25) and phases P1 to P10 were rewritten as one plan for the wider app, and the old app text was removed. Order: main flow with Send to WhatsApp (P4), wider app (P5), proof test (P6), Irys link and extras (P7). Research files did not change. |
| 29 Dec | P6 compares our app with asking Gemini directly, by script, instead of Gaurav pasting 40 notes into ChatGPT. He asked for less repeated work. The result must say it is not a test of ChatGPT. |
| 29 Dec | The app reads the same `.env` in the repo root as the research scripts, so the key is in one place on this computer. The mentions of `.env.local` in the docs were corrected. |
| 29 Dec | The app uses Node 22, the version on this computer. Vercel supports it and reads it from `app/package.json`. |
| 29 Dec | The counter's table is in `app/scripts/counter.sql`. It keeps an event name and a time. It is not tested until the Supabase project exists. |
| 29 Dec | Without AI, the main amount is the largest one, not the one closest to the request or promise. On our 25 open complaints the largest was right 24 times and the closest 7 times. The rule was chosen on those same complaints. The user still confirms it. |
| 29 Dec | If the rewrite has the same number without a currency sign, the app says "not sure", not "not found". |
| 29 Dec | The request check asks if the request is still written in the rewrite, not if someone promised to do it. Our first prompt got this wrong. |
| 29 Dec | A plain test page at `/try` lets Gaurav test the engine on his phone. Nothing links to it, and P4 removes it. |
| 29 Dec | Gaurav's first test: only the booking number was found. The cause was our own rules. They ignored amounts without a currency sign, hid dates that nobody promised, and did not read times or days. The engine now reads all of these. Times are a new kind of fact. `TECH_SPEC.md`, sections 3 and 5, has the new rules. |
| 29 Dec | Gaurav's second test: the booking ID `DLD_12509` and a UPI ID were not found, because our rule did not accept an underscore. Fixed. `app/tests/styles.test.ts` now tries many ways of writing IDs, amounts, dates, times and requests, each in many sentences. |
| 29 Dec | Gaurav asked for a stronger engine and a cooldown for Gemini's limit. The engine now reads numbers in words, ranges, lists and many odd forms, and ignores look-alikes such as "1/2 kg". `app/tests/edge.test.ts` has these cases, 8,000 random pairs and 1,500 random messy texts. On all 535 open research texts it reads exactly the same values as before. |
| 29 Dec | The 15 Gemini requests a minute are shared by everyone. After that the page shows a countdown and the rules do the work. One visitor gets about 10. |
| 29 Dec | A burst on the live site gave 23 AI answers within a minute, because Vercel runs several copies and each counted alone. So the count moved to Supabase, which keeps only the time of each AI call. Gaurav ran `app/scripts/counter.sql` the same day. Checked live after that: 36 quick requests took exactly 15 places, and all the others got a countdown. The table for the usage counter (P4) is ready too. |
| 29 Dec | When several facts could match one new value, the app still says "not sure", but it now names the new value. |
| 29 Dec | In one real check Gemini said a Hinglish "cancel and refund" request was not in a note that had both. In the next check it was right. So if the AI says "not there" but one sentence has every action asked for (two or more), the app now says "not sure". |
| 29 Dec | Gaurav sent two videos (Neue Academy for the intro, Pangram for the page) instead of photos and answered questions instead of choosing from three directions. His choices: the intro story "a fact falls out", about 5 seconds with Skip, once per visit; Indian paper-cut pictures drawn by us; a parrot; headline "You said it. Did they hear it?"; a filled-in sample; and four sections below. Nothing is copied from either site. |
| 29 Dec | The other uses are cards below the first screen, not small links. This was Gaurav's choice, so `PRD.md`, `TECH_SPEC.md` and `PHASE_GUIDE.md` were changed. |
| 29 Dec | People who turned off animations on their phone go straight to the website, with no intro and no moving stickers. This is how Claude read Gaurav's typed answer. |
| 30 Dec | P3 is accepted with no changes. Gaurav said the layout, WhatsApp and the stickers work on his phone, and that a friend was amazed that it can check a reply against the original text. This is not user feedback for P8. |
| 30 Dec | People no longer wait for Gemini. Time until the facts show, on three texts: 2.0 to 4.1 seconds on the live site before, 0.2 to 0.3 seconds on this computer after. The score still waits for the AI's answer about the request. |
| 30 Dec | The usage counter (F11) and the firm message (F14) stay in P5, as in `PRD.md`. |
| 30 Dec | Gaurav said "P4 is fine". He did not say if one person used it without help, so that is still worth watching in P8. |
| 30 Dec | A text over 3,000 characters used to be cut without a word. A fact checker must not do that, so the page now asks the user to shorten it. |
| 30 Dec | The browser saves two small choices: the intro was seen, and AI is off. It never saves a text. A test checks this. |
| 30 Dec | Safety check: our routes accept only JSON, so other websites cannot use up our AI limit; the page may talk only to our own site; no known problems in our packages (`npm audit`); 208 texts made to be slow took at most about 0.04 seconds each. |
| 30 Dec | The counter ignores samples and our own computer. It does count tests by us on the live site, so P8 must use only events after the link is shared. |
| 30 Dec | P6 files are in `app/proof/`, not in `research/`, so the published research stays as it was. |
| 30 Dec | P6 compares the app with two Gemini questions: a plain one and a better one that names the four facts. The better one was added so that the test is not too easy for us. |
| 30 Dec | The first P6 run stopped at the ninth note because Gemini's 500 free requests for the day were used up. 3 app answers saved after that are asked again, decided before reading or scoring them. They are kept in `app/proof/set-aside.json`. |
| 30 Dec | In P6 the app has a head start on amounts, dates and references, because the answer key was made by code with the same rules. The result must say so. |
| 31 Dec | P6 result: say that the app gives far fewer wrong alarms than a plain question to Gemini. Do not say that it finds more lost facts than an AI: it caught 17 of 22 and the plain question 18 of 22. Always say "one small model, 40 notes, made-up complaints". |
| 31 Dec | P6 shows that the app is weak on the request (3 of 7 lost requests caught). The engine is not changed because of these 40 notes. A later change needs new notes to test it. |
| 31 Dec | Gaurav said "P6 is fine". No published score was changed. |
| 31 Dec | Irys's Blackboard package is not part of our app, because it needs an old package with a known security problem. We write the same file ourselves, and `npm run irys` checks it with their real tool. |
| 31 Dec | About Irys's examples, say only what we checked: in the Datadog report, 7 facts have a different amount than the company's filing in one place. In the other examples we say "not found in the notebook", because their source files are not public. |
| 31 Dec | Gaurav said yes, and the fix was sent to Irys as [pull request 70](https://github.com/dl1683/irys-stateful-swarms/pull/70). Irys merged it the same day at 6:42 AM. About 2 hours 40 minutes later they rewrote that part of their code (commit `d7336e7`), and our lines are not in their newest version. So we may say "Irys merged our fix". We may not say that they use it. |
| 31 Dec | The video: Gaurav sent a voice note of 2 minutes 26 seconds instead of a face recording. Claude made the rest in Remotion (free for one person): `video/`. His choices: our paper-cut street, the parrot as the guide, subtitles that light up word by word, and paper sounds only. The app part is filmed on the live site with the made-up sample. |
| 31 Dec | The subtitles say what Gaurav says, with small grammar repairs (for example "promise date" became "promised date"). The voice was cleaned, but no word was added or cut. `video/tools/check.py` checks the subtitle times against the voice, and every number against our files. |
| 31 Dec | The game asks about the amount, the promised date and the reference number only. "Where did it break?" uses our rules without AI. Both use our open research files, never `held_out/`. |
| 31 Dec | A shared link now shows a picture (`app/src/app/opengraph-image.png`). It and the app clip `assets/app.gif` are made from the real app by `assets/app/build.py`. |
| 31 Dec | The launch post names our weak point (3 of 7 lost requests) and says that a careful question to Gemini came close. It must not show only the comparison that looks best for us. |
| 31 Dec | The feedback form asks for no name and no email. People answer 3 questions. |

## Facts we have checked

- The dashboard shows two forms, one per challenge, open until 1 January (from Gaurav, 27 Dec).
- The event terms allow one person per team.
- The final test rules were pushed to public GitHub on 27 Dec at 16:07 IST in commit `e3e8a3f`, before any test run.
- The people test finished on 27 Dec: 10 of 10 chains, 30 notes, none stopped. Files: `research/data/notes.csv` and `research/data/held_out/notes.csv`.
- For people, `date_time` is when Gaurav saved the reply on the page, not when the person sent it. Do not use it to report how long people took.
- The AI test finished on 28 Dec: 270 AI notes, so all 300 notes are saved in `research/data/notes.csv` and `research/data/held_out/notes.csv`. No note needed a second try.
- Model or mode shown for each tool: Irys "Quick Mode", ChatGPT "GPT-6-Luna", Claude "claude-opus-5.6", both Gemini groups `gemini-3.5-flash-lite`.
- Settings that could not be turned off (web search, files, memory, custom instructions): none in Irys, ChatGPT or Claude. This is Gaurav's answer on 28 Dec, given after the test.
- Irys added the surname "Sharma" to the student's name in C08, in all 3 handoffs. The complaint has no surname. "Sharma" is also Gaurav's surname. We do not know why Irys added it.
- Irys wrote that the agreement number "was not found in the available documents" in C09, in handoffs 2 and 3. The number itself is still in both notes. We do not know which documents Irys meant.
- For the 90 pasted notes, `date_time` is when Gaurav saved the note on the paste page.
- All 300 notes match the plan: 10 per handoff in each one-run group and 30 per handoff in each Gemini group. There are no gaps.
- Scores on 28 Dec: 883 by code, 317 by Gaurav (300 requests and 17 amounts) and 1,796 by AI. Every must-keep fact has a score. Four other facts are empty because the AI's quote was not in the note. Files: `scores.csv` and `ai_scores.csv` in `research/data/` and `research/data/held_out/`.
- The friend gave 240 second scores on 60 notes, alone and without seeing the first scores (from Gaurav). Files: `second_scorer.csv` in the same two folders.
- For amounts, dates and references, the friend is compared with code, except 4 amounts that Gaurav scored. For requests, the friend is compared with Gaurav.
- All 12 disagreements were about the request. After discussion, 10 became kept and 2 changed. Three of the 12 differ from Gaurav's first score. Decisions and reasons: `settled.csv` in the same two folders. Both original scores are unchanged.
- Gaurav gave the same score as the AI on 141 of 180 blind checks. Of the 39 differences, 13 are about a number or date that code can read: code agrees with the AI on 10 and with Gaurav on 3. So 78.3% is not the AI's accuracy. Files: `ai_check.csv` in the same two folders.
- Notes hold 15 possible invented amounts or dates and no invented reference number. Seven of them have no currency sign. Gaurav scored all seven as changed, so they count as invented. One amount (₹19,850, in two notes) is the sum of two real amounts, and the one date (1 December) was worked out from "two days before". The report must say this. Files: `invented.csv` in the same two folders.
- Five interviews are done (28 Dec, in person, from Gaurav). Themes and three quotes: `research/INTERVIEW_THEMES.md`. Notes stay in `private/`. All five agreed to be quoted without their name. Only the words of I2, I4 and I5 are exact, so only those are quoted.
- Gaurav first sent an illustrative draft about the same five situations. It was not used. He first dated the interviews 18 to 22 December, then corrected this to 28 December.
- Gaurav recounted the promised dates in the 30 Gemini notes after handoff 3, without the list: 14 yes and 16 no. This matches the code. He already knew our figure when he counted, so do not call it a blind check.
- In C07, handoffs 2 and 3, Irys wrote that the customer "missed the December 13 resolution". In the complaint, the hospital's accounts person promised that date. Our score still counts the date as kept.
- First page 1 test (29 Dec): a friend thought the AI had kept the date and the company broke its promise. So the first version failed. Page 1 now explains the setup and marks where the date goes missing. It needs a new reader, because the first friend now knows the story.
- Second page 1 test (29 Dec, new friend, new version): they said things get filtered at every handoff and the context is lost. They understood the main idea, but did not name the promised date. Neither of the two readers did what the headline needs: say that the AI's note lost the date.
- Irys questioned 29 statements in the draft (29 Dec, from Gaurav). What it caught and what we changed: `research/IRYS_REVIEW.md`.
- Gaurav checked the report's numbers against `research/FINDINGS.md` on 29 Dec: all match.
- The README's setup steps were followed in a fresh copy on 29 Dec: all 198 tests passed, and the results files and the paper's text came out the same.
- The README's app steps were followed in a fresh copy with no key on 31 December: the sample gave "Their reply has 2.", and all 650 unit tests and 58 browser tests passed.
- The page behind the ServiceNow survey numbers in `docs/PRD.md` did not open for us on 31 December, so those numbers are not in the README or the video.
- LinkedIn's help pages (29 Dec): a document post can be a PDF of up to 100 MB and 300 pages, and the file cannot be swapped after posting. GIFs work in posts, up to 500 frames or 36,152,320 pixels.
- LinkedIn pages, linked from their own websites (29 Dec): "Hack2skill" (linkedin.com/company/hack2skill) and "Irys, Legal AI" (linkedin.com/company/irys-legal-ai).
- The event page and the form both show 1 January 2027 (29 Dec).
- Vercel help pages (29 Dec): the main address of a project is public by default; preview addresses may ask for a login. New settings apply only from the next deployment.
- Supabase help pages (29 Dec): a free project pauses after 7 days of low activity and can be resumed from the dashboard.
- The live link opened on Gaurav's phone (from Gaurav, 29 Dec). It also opens without a login (checked by Claude the same day).
- Vercel has the settings `GEMINI_API_KEY`, `SUPABASE_URL` and `SUPABASE_SERVICE_KEY` (from Gaurav's screenshot, 29 Dec). It also has `SUPABASE_PUBLISHABLE_KEY`, which the app does not use. The Supabase key and both tables were tested the same day; outsiders cannot read them.
- P2 check with the real Gemini (29 Dec, `npm run test:live` in `app/`): amounts, promised dates and references were right in 25 of 25 open complaints in both runs, and requests in 25 and then 24. The basic rules answered 2 complaints in each run because Gemini was busy or over the free limit. After the second run, the rules also step in when Gemini gives no usable request. The request check was right on 14 of 14 clear made-up cases, one of them by the basic rules. We built the rules and the prompt with these same texts, so do not publish these numbers. The fair test is P6.
- The app gives the same result as the research scorer on every code-scored amount, date and reference in the open notes (`app/tests/research.test.ts`).
- The GitHub repo is public: https://github.com/Gauravsharma2711/kahasuna (checked 27 Dec).

## Still to confirm

- [x] Both original forms saved in `docs/SUBMISSION_FORMS.md`.
- [x] Which settings could not be turned off in Irys, ChatGPT and Claude: none (from Gaurav, 28 Dec).
- [ ] Limits to state in the report about the interviews: all five stories are about government paperwork, not companies. The five are people Gaurav knows, two from his household, and one played the WhatsApp game. The notes were written from memory.
- [ ] Limit to state in the report: agreement on the request is only moderate (kappa 0.471), and the friend checked 60 of the 300 requests. Gaurav's blind checks also show that he sometimes scored the same meaning in other words as changed. The other 240 requests have one scorer.
- [ ] Limits to state in the report about the results: the main finding is about one small model; ChatGPT and Claude kept almost everything without a list; the list was added at every handoff; the cost to other facts was noticed after seeing the data; a kept date can still be misused in the note. Full list in `research/FINDINGS.md`.
- [x] Related papers read on 28 Dec: `research/RELATED_WORK.md`. Do not claim that nobody has studied this, or that we know why the date is lost.
- [ ] The "Challenges" list was empty on the Challenge 02 form. Check it on both forms before submitting.
- [x] Free Gemini limits for Gemini 3.5 Flash Lite, read from the chart in Gaurav's own Google AI Studio on 27 Dec: 15 requests a minute, 250,000 input tokens a minute, 500 requests a day.
- [x] The old plans on claude.ai do not match this repo. Do not copy them here. The files in `docs/` are the only plan.
- [ ] Whether Irys gives access to its Long-Context API.
- [ ] Whether the name Kahasuna is free as a domain and on the Play Store.

## Real numbers we may use

Add a number only when it exists in a file. Include the file path.

| Number | What it means | File |
| --- | --- | --- |
| 228 of 240 (95.0%), kappa 0.818 | Agreement on all four must-keep facts, before discussion | `research/output/agreement.json` |
| 48 of 60 (80.0%), kappa 0.471 | Agreement on the request, before discussion | `research/output/agreement.json` |
| 120 of 120 against 95 of 120 | Must-keep facts kept by Gemini after 3 handoffs, with and without the fact list. Difference 20.8 points (95% range 14.2 to 27.5) | `research/output/results.json` |
| 68 of 180 against 92 of 180 | The six other facts kept by Gemini after 3 handoffs, with and without the list. Scored by AI | `research/output/results.json` |
| 16 of 30, and 16 of 16 | Gemini notes without the promised date after 3 handoffs, without the list, and how many of those still had the amount. Counted after seeing the results | `research/output/results.json` |
| 8 of 30 against 30 of 30 | Gemini notes with all four must-keep facts after 3 handoffs, without and with the list. Counted after seeing the results | `research/output/results.json` |
| 14 of 30 | Promised dates kept by Gemini after 3 handoffs, without the list | `research/output/results.json` |
| 36, 40, 39 and 14 of 40 | Must-keep facts kept after 3 handoffs by Irys, ChatGPT, Claude and people. Not a ranking | `research/output/results.json` |
| 27 of 40 and 28 of 40 | Follow-up: promised dates and main amounts kept by Gemini with the plain prompt. The headline pattern did not repeat | `research/output/followup.json` |
| 21 of 40 against 0 of 40 | Follow-up: final Gemini notes that lost or changed the amount, promised date or reference, without and with the general reminder. Counted after seeing the results | `research/output/followup.json` |
| +32.5 points (15 to 52.5), corrected p = 0.023 | Follow-up: gain in promised dates from the general reminder. Planned before the test | `research/output/followup.json` |
| 60 of 60 (100%) each, kappa 1.0 | Agreement on amount, promised date and reference, before discussion | `research/output/agreement.json` |
| 17 of 22 and 1 of 138; 18 of 22 and 21 of 138; 15 of 22 and 2 of 138 | P6, 40 notes: lost facts caught and false alarms, for our app, a plain question to Gemini, and a better question. One small model. Read the limits first | `app/proof/results.json`, `app/proof/RESULT.md` |
| 14 of 15, and 3 of 7 | P6: lost amounts, dates and references caught by our app (it has a head start there), and lost requests caught | `app/proof/results.json` |
| 7 facts, and 6 of them right in the notebook | Datadog report by Irys's swarm system: facts with a different amount than the filing. One example, version `df49048` | `irys/findings.json`, `irys/FINDINGS.md` |

## Deviations from the research protocol

- 28 Dec, R7: `TECH_SPEC.md` tells code to ignore a number without a currency sign. That would score a note such as "7200 extra" as not found. When the right amount is not there with a currency sign, and such a number of 100 or more is, code now leaves the score empty and Gaurav decides. This was fixed before any result was seen. It affects 12 of the 300 notes. What counts as kept, changed or not found did not change.
- 28 Dec, R6: the first question asks about a problem with a company, but all five people talked about government paperwork. We kept their answers and say this openly.
- 29 Dec, follow-up test: this is an addition. The main protocol, data and results did not change. Its own plan allowed one retry for each note. One note (`original-F01-r1-h3`) needed three tries because Google's server was busy (HTTP 503). Seven others needed one retry. No answer was thrown away.
- 29 Dec: the follow-up plan was committed before the first note but pushed together with the results, so its time is our own record.

## Later (not for this hackathon)

- Reading screenshots
- Voice input
- More Indian languages
