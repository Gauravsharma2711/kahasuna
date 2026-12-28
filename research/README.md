# Research

**Open first:** the [paper](report/Kahasuna-The-Clean-Note-Trap.pdf). For the numbers without the story, open [`FINDINGS.md`](FINDINGS.md).

## Read

| File | What it is |
| --- | --- |
| [`report/Kahasuna-The-Clean-Note-Trap.pdf`](report/Kahasuna-The-Clean-Note-Trap.pdf) | The paper |
| [`report/Kahasuna-carousel.pdf`](report/Kahasuna-carousel.pdf) | The short version, 8 slides |
| [`FINDINGS.md`](FINDINGS.md) | All results. The follow-up test is at the top and the first write-up is below it |
| [`FOLLOWUP_PLAN.md`](FOLLOWUP_PLAN.md) | The plan for the follow-up test, written before its first note |
| [`../docs/RESEARCH_PROTOCOL.md`](../docs/RESEARCH_PROTOCOL.md) | The rules for the main test, published before its first note |
| [`RELATED_WORK.md`](RELATED_WORK.md) | Papers we read, and what we can and cannot claim |
| [`IRYS_REVIEW.md`](IRYS_REVIEW.md) | What Irys questioned in our draft, and what we changed |
| [`INTERVIEW_THEMES.md`](INTERVIEW_THEMES.md) | What five people told us. The questions are in [`INTERVIEWS.md`](INTERVIEWS.md) |

## Data

All complaints, companies and customers are made up. The notes are real answers from AI tools and people, saved as they were.

| File | What it is |
| --- | --- |
| [`data/complaints.json`](data/complaints.json) | Main test: complaints with odd numbers, and their facts |
| [`data/notes.csv`](data/notes.csv) | Main test: the notes about them |
| [`data/scores.csv`](data/scores.csv) | Scores for the four must-keep facts, by code and by Gaurav |
| [`data/second_scorer.csv`](data/second_scorer.csv) | Scores from the second person, before any discussion |
| [`data/settled.csv`](data/settled.csv) | The notes they disagreed on, and what they decided |
| [`data/ai_scores.csv`](data/ai_scores.csv) | Scores for the six other facts, by AI |
| [`data/ai_check.csv`](data/ai_check.csv) | Gaurav's blind check of some AI scores |
| [`data/invented.csv`](data/invented.csv) | Amounts, dates and references that are not in the complaint |
| [`data/held_out/`](data/held_out/) | The same files for complaints with even numbers. We keep them apart so that the app gets a fair test on them later |
| [`data/followup/`](data/followup/) | Follow-up test: 20 complaints, 360 notes and the technical errors |

## Results and code

| Folder | What it is |
| --- | --- |
| [`output/`](output/) | Results made by code: `results.json` (main test), `followup.json` (follow-up test), `agreement.json` (the two scorers) and `date_meaning.csv` (what kept dates mean, read by AI) |
| [`report/figures/`](report/figures/) | Every figure as a picture and as an `.excalidraw` file you can edit at excalidraw.com |
| [`report/templates/`](report/templates/) | The text of the paper and carousel. Code fills in the numbers |
| [`src/`](src/) | The code. `findings.py` and `followup.py` calculate the results, and `report.py` builds the PDFs |
| [`tests/`](tests/) | Tests for the code, the numbers and the quotes |
| [`tools/`](tools/) | Offline pages used to collect and score notes, and the figure maker |

To run the code, see [the main README](../README.md#run-it).
