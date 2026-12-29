# Proof test: the plan

Written on 30 December 2026, **before any answer was collected for this test**. The commit that adds this file is our record of that.

## The question

Why not just ask an AI? If a person has a complaint and a note about it, does our app find the lost facts better than asking Gemini directly?

## The notes

- 40 notes from our main research test: 8 from each of the five complaints with even numbers (`C02`, `C04`, `C06`, `C08`, `C10`).
- Code picks them at random from all 150 notes on those complaints, with seed 2026 (`pickNotes` in `scripts/proof-score.ts`). They come from any group: people, Irys, ChatGPT, Claude and Gemini.
- These complaints were kept apart on 27 December and were not used to build the app.
- All complaints are made up. The notes are real answers from people and AI tools.

## Who answers

| Name | What it is |
| --- | --- |
| `app` | Our app as a visitor gets it (engine of commit `54b3ecf`), with AI on and the kind "support note". It finds the facts by itself. Nobody corrects them, although a real user could |
| `plain` | Gemini with one plain question: "Here is a customer's complaint and a support note about it. Which facts from the complaint changed or are missing in the note?" |
| `guided` | Gemini with a better question, which names the four kinds of facts to check. This is what a careful person might ask |

- All three use the same model, `gemini-3.5-flash-lite`. `plain` and `guided` use its default settings and a fixed answer form, so code can score them.
- Each one answers once for each note. The app finds the facts of a complaint once and uses them for its 8 notes. An answer is asked again only after a technical error, never because of what it says. If the app has to use its rules because Gemini is slow, it gets one more try, and then its answer counts.

## The answer key

Our published research scores for four facts in each note: the main amount, the promised date, the reference number and the request. That is 160 facts. For notes that two people discussed, their decision counts. A fact is **lost** if its score is changed or not found.

## What we count

1. **Lost facts caught:** of the lost facts, how many each one calls changed or missing.
2. **False alarms:** of the kept facts, how many each one calls changed or missing.

The app can also answer "not sure". That counts as **not caught** and not as a false alarm. We show it separately, and also when the app did not find a fact at all.

We also report, without a prediction:

- the same counts for amounts, dates and references together, for the request alone, and for each kind of fact
- notes with all four facts right
- facts where one was right and the other wrong

A line of Gemini's answer to the plain question is matched to a fact by code, from the words in it. If the line also names something that is really not in the note, it is not a false alarm for the facts that are there. Facts outside the four are ignored for everyone.

## Our target

From `docs/PRD.md`: the app catches at least 90% of the lost amounts, dates and reference numbers.

## What makes this test weak

- **The app has a head start on amounts, dates and references.** Code made that part of the answer key, with the same rules that the app uses. The request was scored by a person, so that part is fairer. Read the two parts separately.
- Claude Code wrote the complaints, the app and this test.
- There are only five complaints, so we give counts and no claim about chance.
- We already knew the overall results of the main test for all ten complaints.
- It is one small, free model. It says nothing about ChatGPT, Claude or a larger Gemini.
- It covers complaints only.

## What we will do with the result

- We publish it, win or lose.
- We do not change the engine because of these 40 notes and then report this test again.
- Gaurav reads every fact where someone disagrees with the answer key. If the key looks wrong, we say so beside the result. We do not change the numbers.

The script was tried first on 10 notes from the odd-numbered complaints, to see that it works. After reading those answers we changed two scoring rules, both in favour of Gemini: how a line is matched to the request, and the rule about lines with several facts. Those answers are not part of the result and are not in the repo.

## Added during the run (30 December, before any scoring)

Gemini's free limit of 500 requests a day ran out while the ninth note was being answered, because our own tests had used most of it. Nothing above this section was changed.

- The answers of the first 8 notes stay as they are.
- The app had saved 3 answers (`gemini_list-C04-r1-h3`, `gemini_list-C04-r1-h1`, `gemini-C04-r1-h1`) in which its basic rules checked the request, because Gemini refused every request by then. We count this as a technical error, so the app is asked again. We decided this from the kind of error, without reading or scoring the answers. The old answers are in `set-aside.json`, so anyone can see if they were different.
- The app's facts for complaint `C04` are kept, in `facts.json`.
- The script now stops when the daily limit is used up, and goes on the next day. The questions, the 40 notes and the scoring did not change.
