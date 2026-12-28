# Kahasuna PRD

Copied from Gaurav's planning document on 27 December 2026. This copy has later fixes, so use this one.

**Kahasuna** (from kaha, “said”, and suna, “heard”) checks whether the important facts in your complaint survived when someone else wrote them down. It then writes the correction for you.

It is one person’s entry for both challenges of IRYS Prove & Build: the research is Challenge 01 and the app is Challenge 02.

## The problem

You tell a chatbot that ₹4,999 is due back by 12 December. The agent’s note says “refund issue”. The next agent asks you to explain again.

This happens to a lot of people. In [ServiceNow’s 2026 survey](https://mediabrief.com/rising-expectations-and-fragmented-systems-put-customer-loyalty-at-risk-finds-servicenow-cx-report/) of over 5,000 Indian consumers, 45% said they were passed between people or departments. Indians lose an average of 10.8 hours a year on service problems.

**Who it is for:** anyone in India with an unresolved complaint handled by chat, email or ticket, such as a refund, broadband fault or insurance claim.

**Why it fits Irys:** Irys says it exists because legal details get scattered across tools and [chats that forget everything](https://www.irys.ai/company). Its own [failure analysis](https://github.com/dl1683/irys-stateful-swarms/blob/HEAD/FAILURE_ANALYSIS.md) traced 52% of calculation failures to numbers the system had found but dropped before the final answer. That report covers an older version, so parts may be fixed.

**What is new:** complaint organisers and studies of AI “telephone games” already exist. Our angle is the customer checking what was lost, tested on everyday Indian complaints, with people and AI shown side by side.

## The one flow

The app does one thing from start to finish. A judge who opens the link and presses the obvious button sees the whole product.

1. The page opens with a sample complaint already filled in. No login.
2. The user presses **Find my facts** and sees four must-keep facts: amount, promised date, reference number and request.
3. The user corrects or unticks any fact, then copies a short message: “Please confirm these 4 points.”
4. The user pastes the company’s reply. In the sample, it is already there.
5. The user presses **Check their reply** and sees: “You said 4 things. Their reply has 2.”
6. The user presses **Copy my correction** and sends it.

### What each result means

| Result | Meaning |
| --- | --- |
| Kept | The fact is in the reply and matches |
| Changed | The fact is there, but the number, date or meaning is different |
| Not found in their reply | The reply does not mention it |
| Not sure | The app cannot tell, so the user decides |

The app never says a company lied or lost something. It only describes the text it was given.

### Requirements

| ID | What the app must do | How we check it |
| --- | --- | --- |
| F1 | Open with a working sample and no login | A new visitor reaches a result in 3 presses |
| F2 | Find the four must-keep facts in English or Hinglish text | Each fact shows the user’s exact words |
| F3 | Let the user correct or untick facts | The result uses the corrected facts |
| F4 | Write the “please confirm” message | One press copies it |
| F5 | Compare amounts, dates and reference numbers with code, not AI | Tests cover ₹4,999, Rs 4999, 12 Dec and 12/12 |
| F6 | Show a quote from the reply for every Kept or Changed result | A quote that is not in the reply is rejected |
| F7 | Write the correction message | It contains only confirmed facts |
| F8 | Keep working when the AI is down or out of free requests | The sample uses a saved result; other text uses basic rules and says so |
| F9 | Hide phone, email, account and order numbers before text goes to the AI | A test reads the outgoing request |
| F10 | Save each check as an Irys blackboard file | The file opens in Irys’s blackboard tool |
| F11 | Count finished checks without storing any text | The counter holds only a time and an event name |
| F12 | Make a share card with the score only | The card shows no complaint text |

F1 to F9 are required. F10 to F12 come after the flow works.

### Left out on purpose

There is no login, saved history, voice input, screenshot reading, complaint filing, company ranking or regional-language version. Phone calls with no written reply are also outside this version.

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

Everything below has a free version. The only thing used beyond that is your existing Claude Code access.

| Job | Tool | Free limit or note |
| --- | --- | --- |
| Writing all code | Claude Code | Your current access |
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
| Video and GIF | OBS Studio, ffmpeg | Free |
| Code and proof | GitHub, public repo, MIT licence | Free |

The stronger Gemini 3.8 Flash model was observed at only about 20 free requests a day, so the app must not depend on it. Check your own limits in Google AI Studio before launch.

```mermaid
flowchart LR
  B["User's browser<br/>masks, compares, shows result"] <--> S["Vercel server route<br/>keeps key secret, limits requests"]
  S <--> G["Gemini Flash-Lite<br/>finds and quotes facts"]
  S -->|"AI down"| R["Basic rules, no AI"]
  R --> B
  B --> I["Irys blackboard file (JSON)"]
  B --> C["Supabase counter<br/>event and time only"]
```

AI only finds facts and quotes them. Code does the comparing, and basic rules take over if the AI stops.

### Data and privacy

- Google may use text sent to the free Gemini API to improve its products, and people may review it. The app hides private numbers first and tells the user this.
- Complaint text is never saved. The counter stores only an event name and a time.
- The Gemini key stays on the server. It never goes into GitHub, a screenshot or a chat.
- Demos and the WhatsApp test use made-up complaints and made-up company names.

## Built for the judges

Every judging point has a visible answer in the product, the README and the demo.

| Judging area | What they check | Our answer |
| --- | --- | --- |
| Research Quality (Challenge 01) | Sound method and evidence | Rules published before the test, every note published, a second scorer and limits stated openly |
| Product Sense | Market research and size | Survey data, our own test and 5 interviews |
| Product Sense | Clear problem | “You said 4 things. Their reply has 2.” |
| Product Sense | User-focused solution | The user corrects the facts and gets a message to send |
| Engineering | Technical logic | AI finds facts, code compares them |
| Engineering | Creative use of AI | AI must quote the text, and false quotes are rejected |
| Engineering | Robust and usable | It still works when the AI is down |
| Go-to-Market | Clear message | One line that anyone understands |
| Go-to-Market | Community engagement | WhatsApp chains and public before-and-after posts |
| Go-to-Market | Traction | Real finished checks and feedback |

### README first screen

**Until the app exists (P9),** the first screen shows the research: one line, a picture or GIF of the result, links to the paper and carousel, and our strongest number. The list below is for the finished app.

The first screen contains only these items, in this order:

1. One line: who has the problem and what the app does.
2. A GIF of the full flow, from complaint to correction.
3. Two links: the live app and the 60-second video.
4. One sentence with our strongest real research number.

Setup steps, architecture and checklists come after that.

### Demo video, under 3 minutes

| Time | On screen | Said out loud |
| --- | --- | --- |
| 0:00–0:20 | One complaint losing facts through a real chain | “This is the problem.” |
| 0:20–1:20 | The full flow, with no cuts | “This answers Product Sense: a clear problem and a user-focused fix.” |
| 1:20–2:05 | AI switched off, app still works; false quote rejected | “This answers Engineering: technical logic and robustness.” |
| 2:05–2:35 | Research chart, Irys blackboard file | “This is what we found, and how we used Irys.” |
| 2:35–2:55 | Real users and feedback | “This answers Go-to-Market: real people used it.” |

### Fallback for a live demo

Three backups are ready before any live demo: the recorded video saved offline, the sample flow that needs no AI, and a copy running on the laptop.

## Targets and risks

These are goals, not predictions. Only numbers we actually reach go into the submission.

| Target | Goal |
| --- | --- |
| People in the WhatsApp chains | 30 |
| Finished checks by real users | 50 |
| Written feedback | 10 |
| Changed or missing amounts, dates and IDs caught on unseen notes | 90% |
| Sample flow working in every test | 100% |

| Risk | What we do |
| --- | --- |
| AIs keep nearly all the facts | Report it and focus on where people lose them |
| ChatGPT finds lost facts as well as our app | Publish it; our case becomes consistency, privacy and the ready message |
| Free AI limit runs out | Basic rules take over |
| Few people reply on New Year’s Eve | Start chains on 27 December and ask testers before 31 December evening |
| Hinglish dates such as “kal” are unclear | Show “Not sure” instead of guessing |
| Too much work for one person | Follow the cut list in the Master Plan |
