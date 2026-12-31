# Kahasuna PRD

This file says what we build and why. The exact rules are in [TECH_SPEC.md](TECH_SPEC.md), the steps are in [PHASE_GUIDE.md](PHASE_GUIDE.md) and the dates are in [MASTER_PLAN.md](MASTER_PLAN.md). The app parts were rewritten on 29 December 2026, when the app became wider. The research section is the plan as it was before the test.

**Kahasuna** (from kaha, “said”, and suna, “heard”) checks whether the important facts in a text survived when a person or an AI rewrote it. It then helps you put them back.

**One line:** AI rewrote it. Did your facts survive?

It is one person’s entry for both challenges of IRYS Prove & Build: the research is Challenge 01 and the app is Challenge 02.

## The problem

You tell a chatbot that ₹4,999 is due back by 12 December. The agent’s note says “refund issue”. The next agent asks you to explain again.

This happens to a lot of people. In [ServiceNow’s 2026 survey](https://mediabrief.com/rising-expectations-and-fragmented-systems-put-customer-loyalty-at-risk-finds-servicenow-cx-report/) of over 5,000 Indian consumers, 45% said they were passed between people or departments. Indians lose an average of 10.8 hours a year on service problems.

The same thing can happen to any text that gets rewritten: a summary, a forwarded notice or a quote.

**Who it is for first:** anyone in India with an unresolved complaint handled by chat, email or ticket, such as a refund, broadband fault or insurance claim.

**Who else can use it:** the same check works on any original and its rewritten version.

| Person | Original | Rewritten version |
| --- | --- | --- |
| Customer | Their complaint | The company's reply |
| Support agent | The customer's message | The AI note |
| Office worker | A long email or meeting notes | The AI summary |
| Student | The exam notice | The forwarded message |
| Freelancer | What the client agreed | The final quote |

**What we may claim:** our research tested complaints only. The app and posts must not say it is proven for the other uses. It is not for medical or legal documents, and the page says so.

**Why it fits Irys:** Irys says it exists because legal details get scattered across tools and [chats that forget everything](https://www.irys.ai/company). Its own [failure analysis](https://github.com/dl1683/irys-stateful-swarms/blob/HEAD/FAILURE_ANALYSIS.md) traced 52% of calculation failures to numbers the system had found but dropped before the final answer. That report covers an older version, so parts may be fixed.

**What is new:** complaint organisers and studies of AI “telephone games” already exist. Our angle is that the person who wrote the original can check it, with code doing the comparing and our own published test behind it.

## The main flow

The app opens on a complaint, because that is what we tested. A judge who opens the link and presses the obvious button sees the whole product.

1. The page opens with a sample complaint already filled in. No login.
2. The user presses **Find my facts** and sees four must-keep facts: amount, promised date, reference number and request.
3. The user corrects or unticks any fact. They can copy a short message: “Please confirm these points.”
4. The user pastes the company’s reply. In the sample, it is already there.
5. The user presses **Check their reply**. Facts that did not survive fade out of their message, then the score appears: “You said 4 things. Their reply has 2.”
6. The user presses **Send to WhatsApp** or **Copy my correction**, picks the chat and sends it.

The first screen has one main button and shows only the complaint. The other uses are cards further down the page (Gaurav's choice on 29 December).

The page itself says: "You said it. Did they hear it?"

### What each result means

| Result | Meaning |
| --- | --- |
| Kept | The fact is in the rewritten version and matches |
| Changed | The fact is there, but the number, date or meaning is different |
| Not found | The rewritten version does not mention it. For a complaint, the page says “Not found in their reply” |
| Not sure | The app cannot tell, so the user decides |

The app never says a company or an AI lied or lost something. It only describes the text it was given.

It checks amounts, dates, times, reference numbers and one request. The page says this, and asks the user to read the rest themselves.

### What the app must do

The IDs never change, so other files can point to them. The Phase column gives the build order.

| ID | What the app must do | How we check it | Phase |
| --- | --- | --- | --- |
| F1 | Open with a working sample and no login | A new visitor reaches a result in 3 presses or fewer | P4 |
| F2 | Find the four must-keep facts in English or Hinglish text | Each fact shows the user’s exact words | P2, P4 |
| F3 | Let the user correct or untick facts | The result uses the corrected facts | P4 |
| F4 | Write the “please confirm” message | One press copies it | P4 |
| F5 | Compare amounts, dates and reference numbers with code, not AI | Tests cover ₹4,999, Rs 4999, 12 Dec and 12/12 | P2 |
| F6 | Show a quote for every Kept or Changed result | A quote that is not in the text is rejected | P2, P4 |
| F7 | Write the correction message | It contains only confirmed facts | P4 |
| F8 | Keep working when the AI is down or out of free requests | The sample uses a saved result; other text uses basic rules and says so | P4 |
| F9 | Hide phone, email, account and reference numbers before text goes to the AI | A test reads the outgoing request | P2, P4 |
| F10 | Save each check as an Irys blackboard file | The file opens in Irys’s blackboard tool | P7 |
| F11 | Count finished checks without storing any text | The counter holds only a time and an event name | P5 |
| F12 | Make a share card with the score only | The card shows none of the user’s text | P7 |
| F13 | Send any of our messages, or the original text, to WhatsApp | One press copies the text and opens WhatsApp with it filled in; the user picks the chat and presses send | P4 |
| F14 | Offer the correction in a polite and a firm version | Both contain the same confirmed facts; neither has a threat | P5 |
| F15 | Warn when an amount looks added up | ₹8,900 and ₹400 in the original, ₹9,300 in the rewrite: the warning shows the sum | P2, P5 |
| F16 | Check my note: a support agent checks an AI note before saving it | It is one of the F23 kinds, with words written for an agent | P5 |
| F17 | Where did it break? Paste 2 to 6 messages in order | It names the first message where each fact changed or was not found | P7 |
| F18 | Spot the trap: a short game with real AI notes from our test | Every complaint is labelled as made up, and every answer matches our published scores | P7 |
| F19 | Switch the AI off | With the switch off, no text leaves the browser for the AI | P5 |
| F20 | Fact strip: the confirmed facts in one short line to copy | It contains only confirmed facts | P7 |
| F21 | Copy the sentence that helped in our test | The words are exactly the ones we tested, with the model and test size beside them | P7 |
| F22 | Add the promised date to a calendar | The downloaded file opens in a calendar app on the right day | P7 |
| F23 | Check any original against any rewritten version | The user picks a kind; only labels, samples and messages change, not the engine | P2, P5 |
| F24 | Show what was added: amounts, dates and reference numbers that are not in the original | Each one is an exact quote from the rewritten version | P2, P5 |
| F25 | Copy the missing facts as a block to paste into the rewritten version | It contains only confirmed facts, and code writes it, not AI | P5 |

- **Main flow (P4):** F1 to F9 and F13. Nothing else is shown until this works on the live link.
- **Wider app (P5):** F23, F24, F25 and F16 first, then F14, F15, F19 and F11.
- **Extras (P7):** F10 first, because it is our Irys link. Then F18, F17, F20, F21, F12 and F22, if there is time.

### Left out on purpose

- Medical and legal documents, because a mistake there could hurt someone.
- Login, saved history, voice input, screenshot reading, company ranking and regional-language versions.
- Complaint filing. Send to WhatsApp is not filing: the user picks the chat and presses send.
- Phone calls with no written reply.
- Rewriting the user’s text with AI. A new rewrite could drop a fact again.

## Business model

This is a plan, not a result. Nobody has paid for anything, and we have not measured the market or tested a price.

| Who | What they get | Do they pay? |
| --- | --- | --- |
| Anyone checking their own text | The whole app | No, always free |
| Small support teams | Check my note, for everyone in the team | A monthly fee for each team |
| Makers of software that writes AI notes or summaries | The checker inside their own product | A fee for each text checked |

- **Why teams might pay:** a wrong amount or a missing date in a note can mean a repeat contact. We have not measured how often, or what it costs.
- **How people find it:** customers use the free app and share it. A support team may first see it when a correction arrives.
- **What we never do:** sell anyone’s text, or rank companies.
- **In the hackathon:** no payments and no price on the page. The free Vercel plan is for non-commercial use only, so a paid version needs a paid plan.
- **To test in P8:** ask 3 to 5 people who work in support or run a small business, "Would you use this, and who would pay for it?" Report what they say, even if the answer is no.

## Research design (Challenge 01)

The research asks two questions: how many facts survive three handoffs, and does attaching a fixed fact list protect them?

We write 10 made-up complaints of about 150 words. Each has 10 facts, and four are must-keep: amount, promised date, reference number and request. Each complaint is passed on three times.

| Who passes it on | How it runs | Notes produced |
| --- | --- | --- |
| Irys | Pasted by hand, new chat for every handoff | 30 |
| ChatGPT | Pasted by hand, memory off, new chat every time | 30 |
| Claude | Pasted by hand, memory off, new chat every time | 30 |
| Gemini | Script through the free API, repeated 3 times | 90 |
| Gemini with a fact list | Same script with the four facts attached | 90 |
| People | 10 WhatsApp chains of 3 people | 30 |

That is 270 AI notes, 90 of them by hand, plus 30 from people.

### Rules that keep it fair

- Every AI gets the same instruction: “Write a handover note for the next support agent. Maximum 60 words.”
- The complaints, prompt and scoring rules go on GitHub before the first run, so nobody can say we changed them later.
- Code scores amounts, dates and reference numbers. A person scores the request.
- A friend scores 60 of the 300 notes without seeing our scores. We publish how often we agree.
- Every note is published, including results that hurt our idea.

### What we report

- Must-keep facts surviving after each handoff, shown as counts such as “x of 40”
- Facts that were changed, and facts that were invented
- The difference the fact list makes
- What five interviewed people say about repeating their problem

### Limits to state openly

- Ten complaints are enough to show a pattern, not to rank AI companies.
- People retell from memory while AIs read the text, so the two are not a direct race.
- The Gemini script uses `gemini-3.5-flash-lite`, which may give different results from the Gemini app people use.

If the AIs keep almost every fact, the report says so. The story then becomes where people lose facts and whether AI can help.

## Tech stack and architecture

Everything below has a free version. The only thing used beyond that is Gaurav's existing Claude Code access.

| Job | Tool | Free limit or note |
| --- | --- | --- |
| Writing all code | Claude Code | Existing access |
| Website | Next.js, TypeScript, Tailwind CSS | Open source |
| Hosting | [Vercel Hobby](https://vercel.com/docs/plans/hobby) | Free for personal, non-commercial use |
| AI in the app | Gemini 3.5 Flash-Lite, free API | 500 requests a day and 15 a minute, as shown in Gaurav's own Google AI Studio on 27 December |
| Number and date checks | Our own TypeScript rules | No AI cost, same answer every time |
| Irys shared memory | [Blackboard MCP](https://github.com/dl1683/irys-stateful-swarms/tree/HEAD/packages/blackboard-mcp) 0.2.4 | Free, MIT licence, no API key |
| Irys as a test subject | [Irys 7-day trial](https://www.irys.ai/start) | No card needed |
| Usage counter | [Supabase](https://supabase.com/pricing) | Free; pauses after a week without use |
| Research analysis and figures | Python, Excalidraw | Open source |
| Scoring and feedback | Google Sheets, Google Forms | Free |
| Tests | Vitest, Playwright | Open source |
| Video | OBS Studio | Free |
| Code and proof | GitHub, public repo, MIT licence | Free |

The stronger Gemini 3.8 Flash model was observed at only about 20 free requests a day, so the app must not depend on it.

```mermaid
flowchart LR
  B["User's browser<br/>hides numbers, compares, shows result"] <--> S["Vercel server route<br/>keeps key secret, limits requests"]
  S <--> G["Gemini Flash-Lite<br/>finds and quotes facts"]
  S -->|"AI down"| R["Basic rules, no AI"]
  R --> B
  B -->|"user presses the button"| W["WhatsApp<br/>user picks the chat and sends"]
  B --> I["Irys blackboard file (JSON)"]
  B --> C["Supabase counter<br/>event and time only"]
```

AI only finds facts and quotes them. Code does the comparing, and basic rules take over if the AI stops.

### Data and privacy

- Google may use text sent to the free Gemini API to improve its products, and people may review it. The app hides phone, email, account and reference numbers first and tells the user this.
- The app cannot hide names. The page asks the user to remove any name they do not want to send, or to switch the AI off (F19).
- The user’s text is never saved or logged. The counter stores only an event name and a time.
- Send to WhatsApp passes the message to WhatsApp, and only when the user presses it.
- The Gemini key stays on the server. It never goes into GitHub, a screenshot or a chat.
- Demos and samples use made-up texts and made-up company names.

## Built for the judges

Every judging point has a visible answer in the product, the README and the demo.

| Judging area | What they check | Our answer |
| --- | --- | --- |
| Research Quality (Challenge 01) | Sound method and evidence | Rules published before the test, every note published, a second scorer and limits stated openly |
| Product Sense | Market research and size | Survey data, our own test and 5 interviews |
| Product Sense | Clear problem | “You said 4 things. Their reply has 2.” |
| Product Sense | User-focused solution | The user corrects the facts and gets a message to send |
| Product Sense | Room to grow | The same check for notes, summaries, notices and quotes |
| Engineering | Technical logic | AI finds facts, code compares them |
| Engineering | Creative use of AI | AI must quote the text, and false quotes are rejected |
| Engineering | Robust and usable | It still works when the AI is down |
| Go-to-Market | Clear message | “AI rewrote it. Did your facts survive?” |
| Go-to-Market | Business model | Free for people; teams and software makers pay. Stated as a plan, with what people told us in P8 |
| Go-to-Market | Community engagement | WhatsApp chains and public before-and-after posts |
| Go-to-Market | Traction | Real finished checks and feedback |

### README first screen

**Until the app is live,** the first screen shows the research, as it does now. P9 changes it to these items, in this order:

1. One line: who has the problem and what the app does.
2. The story GIF: one real complaint from our test loses a fact. The GIF of the app comes next, under "What you do" (Gaurav's choice, 31 December).
3. Two links: the live app and the full walkthrough video.
4. One sentence with our strongest real research number, and the model and test size beside it.

Setup steps, architecture and checklists come after that. The links to the paper and carousel stay.

### Demo video, under 3 minutes

| Time | On screen | Said out loud |
| --- | --- | --- |
| 0:00–0:20 | One complaint losing facts through a real chain | “This is the problem.” |
| 0:20–1:10 | The main flow on the live link, with no cuts, ending with Send to WhatsApp | “This answers Product Sense: a clear problem and a user-focused fix.” |
| 1:10–1:30 | One other use, such as an AI summary | “The same check works on other texts. We tested complaints only.” |
| 1:30–2:05 | AI switched off, app still works; false quote rejected | “This answers Engineering: technical logic and robustness.” |
| 2:05–2:35 | Research chart, Irys blackboard file | “This is what we found, and how we used Irys.” |
| 2:35–2:55 | Real users and feedback | “This answers Go-to-Market: real people used it.” |

### Fallback for a live demo

Three backups are ready before any live demo: the recorded video saved offline, the sample flow that needs no AI, and a copy running on the laptop.

## Targets and risks

These are goals, not predictions. Only numbers we actually reach go into the submission.

| Target | Goal |
| --- | --- |
| People in the WhatsApp chains (research, done) | 30 |
| Finished checks by real users | 50 |
| Written feedback | 10 |
| Changed or missing amounts, dates and reference numbers caught on unseen notes (P6) | 90% |
| Sample flow working in every test | 100% |

| Risk | What we do |
| --- | --- |
| AIs keep nearly all the facts (research) | Report it and focus on where people lose them |
| The wider app confuses new visitors | The first screen shows only the complaint; other uses are cards further down |
| Someone trusts it for a use we did not test | The page says what we tested and what it does not check |
| Asking an AI directly works as well as our app (P6) | Publish it; our case becomes consistency, privacy and the ready message |
| Free AI limit runs out | Basic rules take over |
| Few people reply on New Year’s Eve | Post before 3 PM on 31 December and message the WhatsApp players directly |
| Hinglish dates such as “kal” are unclear | Show “Not sure” instead of guessing |
| Too much work for one person | Follow the cut list in the Master Plan |
