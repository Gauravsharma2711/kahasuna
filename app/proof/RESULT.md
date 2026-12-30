# Proof test: the result

Why not just ask an AI? We checked 40 notes in three ways and compared the answers with our published research scores. The [plan](PLAN.md) was on GitHub before the first answer.

## The short answer

**Our app is not clearly better at finding lost facts than asking Gemini directly.** With a plain question, Gemini caught 18 of 22 lost facts and our app caught 17. The difference is in what else they say: our app wrongly flagged 1 of 138 facts that were still there, and the plain question flagged 21. A better question to Gemini, which names the four facts to check, came close to our app: 15 caught and 2 false alarms.

| | Lost facts caught | False alarms | Notes with all four facts right |
| --- | --- | --- | --- |
| App | 17 of 22 | 1 of 138 | 34 of 40 |
| Gemini, plain question | 18 of 22 | 21 of 138 | 24 of 40 |
| Gemini, better question | 15 of 22 | 2 of 138 | 31 of 40 |

Of the 5 lost facts that the app did not catch, it said "not sure" about 2 and called 3 fine. It also said "not sure" about 1 fact that was still there.

## Two parts, to be read separately

**Amounts, dates and reference numbers.** Our app has a head start here, because code made this part of the answer key with the same rules.

| | Lost facts caught | False alarms |
| --- | --- | --- |
| App | 14 of 15 | 0 of 105 |
| Gemini, plain question | 15 of 15 | 19 of 105 |
| Gemini, better question | 13 of 15 | 2 of 105 |

Our target was 90% of the lost amounts, dates and references. 14 of 15 is above it. The other one got "not sure": the note says "6.5k" and the complaint says ₹6,750.

**What the customer asks for.** A person scored this part, so it is fairer. **Everyone was weak here, and so was our app.**

| | Lost requests caught | False alarms |
| --- | --- | --- |
| App | 3 of 7 | 1 of 33 |
| Gemini, plain question | 3 of 7 | 2 of 33 |
| Gemini, better question | 2 of 7 | 0 of 33 |

So a person should always read the request, also when the app says it was kept.

## Read the 21 false alarms with care

They make the plain question look worse than it may feel to a person. Gemini often quotes a whole sentence, for example "the lady at counter 4 gave me complaint number VMB903417", and calls it changed. The complaint number is in the note, so our rule counts a false alarm. But "counter 4" really is missing from some of those notes. The reader still has to check each line to see if something important was lost. The better question does not have this problem, so it is the fairer comparison.

## What we can say

- For four key facts in a complaint, our app did about as well as a careful question to the same small model, and gave far fewer wrong alarms than a plain question.
- We cannot say that our app finds more lost facts than an AI does.
- The numbers are small. We make no claim about chance.

## Limits

- One small, free model: `gemini-3.5-flash-lite`. This says nothing about ChatGPT, Claude or a larger Gemini.
- Only complaints, all made up, and only five of them. 26 of the 40 notes were written by Gemini, because it wrote most of the notes that we picked from.
- Claude Code wrote the complaints, the app and this test.
- Each answer was collected once. We did not test if the answers stay the same when asked again.
- Nobody corrected the facts that the app found, although a real user could.

## What happened during the run

- Gemini's free daily limit ran out at the ninth note, so the test was done in two parts. We wrote down what we would ask again before reading or scoring any answer. That note is at the end of the plan. It was saved on our computer first and reached GitHub together with this result.
- The app was asked again for 3 notes. **One verdict changed**, in our favour: the request in `gemini-C04-r1-h1` went from "not sure" to kept, which is right. With the old answers, the app would have 33 notes fully right instead of 34. The facts caught and the false alarms would be the same.
- In 1 of the 40 notes (`gemini-C10-r3-h1`) Gemini was too slow or busy for the app on two tries, so the app's basic rules checked the request. As planned, that answer counts.
- Requests that failed for a technical reason were sent again. No answer was asked again because of what it said.
- The app, the questions and the scoring did not change after the plan.

## Files

- [disagreements.md](disagreements.md): the 32 of 160 facts where someone disagrees with our score, with the note
- [results.json](results.json): all counts, also for each kind of fact
- [rows.json](rows.json): every fact and every verdict
- [answers.json](answers.json): the saved answers. [set-aside.json](set-aside.json): the 3 old ones

To score the saved answers again, run `npm run proof` in `app/`. It sends no requests when all answers are there.
