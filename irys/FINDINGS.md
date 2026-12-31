# Numbers in Irys's published examples

Irys publishes six examples of its [swarm system](https://github.com/dl1683/irys-stateful-swarms): the notebook that its AI workers filled, and the finished documents. We compared the two, amount by amount. Kahasuna asks the same question about messages: which facts survived the rewrite?

We used version `df49048` of their public repo, on 31 December 2026. A script did the comparison, without AI: [compare.py](compare.py). All results are in [findings.json](findings.json).

**In short:** in the one example where we could check the original, the notebook had the right amounts for six facts, and one part of the finished report gives other amounts. The facts were found, and then changed on the way to the report.

## 1. The Datadog report: 7 facts with a different amount

This is the only example whose source files are also published. Each quote below is word for word in Irys's file. The script checks that.

| Fact | One part of the report says | The notebook says | The original filing says |
| --- | --- | --- | --- |
| Revenue in 2019 | $351.4 million | $362.8 million (`e100`) | $362.8 million, page 44 of the 2020 file |
| Revenue in 2025 | $2.66 billion | $3,427.2 million (`e1403`) | $3,427.2 million, page 89 of the 2026 file |
| Net income in 2025 | $485.2 million | $107.7 million (`e1406`) | $107.7 million, page 79 of the 2026 file |
| Research and development in 2019 | $135.5 million | $111.4 million (`e62`) | $111.4 million, page 45 of the 2020 file |
| Research and development in 2025 | $892.4 million | $1,548.5 million (`e1459`) | $1,548.5 million, page 89 of the 2026 file |
| Cash and marketable securities, end of 2019 | $783.2 million | We did not find this total | $774.0 million ($597.3 million + $176.7 million), page 49 of the 2020 file |
| Cash and marketable securities, end of 2025 | $3.12 billion | $4,474.8 million ($401.3 million + $4,073.5 million: `e1401`, `e1402`) | $0.4 billion + $4.1 billion, page 91 of the 2026 file |

- The report also has the right amount in another place for four of them: both revenues, the net income, and the cash at the end of 2025. So a reader finds two different answers in one document.
- The page is the page of the PDF, not the number printed on it. The files are in [source_documents](https://github.com/dl1683/irys-stateful-swarms/tree/df4904836f9132288ecc110192798d59ab00f943/demo/datadog-strategy/source_documents), and the report is [output.docx](https://github.com/dl1683/irys-stateful-swarms/blob/df4904836f9132288ecc110192798d59ab00f943/examples/datadog-strategic-analysis/output.docx).
- The notebook is not perfect either. Some of its calculation notes use revenue figures that are not in the filings. For example, `e1899` gives $3,456.8 million for 2025.

## 2. Details that are not in the notebook

In three other examples, the finished document has names and reference numbers that are in no published version of that example's notebook.

| Example | In the document, not found in the notebook |
| --- | --- |
| `extract-lien-and-debt-information` | Acme Holdings LLC; State of Delaware Division of Revenue; filing 2023-0512344; a balance of $342,500.00 |
| `extract-transaction-entity-details` | Al-Fayed Global Trade Ltd.; letter of credit LC-99281-TXF; credit agreement CA-2022-089 |
| `compare-merger-remedies` | Case M.10412; SurgiPath |

The source files of these examples are not in the repo, so we could not check them. We only say "not found in the notebook".

## 3. All six examples

| Example | Amounts in the notebook | Of these, not found in the document | Amounts in the document | Of these, not found in the notebook |
| --- | --- | --- | --- | --- |
| compare-credit-agreement-to-commitment-letter | 60 | 39 | 27 | 3 |
| compare-merger-remedies | 7 | 0 | 12 | 1 |
| datadog-strategic-analysis | 682 | 568 | 78 | 6 |
| draft-safe-agreement | 13 | 7 | 12 | 5 |
| extract-lien-and-debt-information | 19 | 0 | 26 | 7 |
| extract-transaction-entity-details | 12 | 0 | 15 | 2 |

**Do not read this table as errors.** A report should leave most numbers out. An amount that is not in the notebook can be a correct sum: $1,500,000 + $250,000 = $1,750,000 in `draft-safe-agreement`. Only section 1 was checked against the original.

## 4. A bug in the code, and a small fix

When the points for a section do not name an entry of the notebook, the code gives the writing AI an empty list of evidence. It still asks for exact amounts and names. We sent Irys a small fix with a test, and they merged it: [pull request 70](https://github.com/dl1683/irys-stateful-swarms/pull/70). Later the same day they rewrote that part of their code. Our copy is in [fix/](fix/PULL_REQUEST.md). **We cannot show that this bug caused the differences above**, because the inputs of each section are not published.

The code also cuts a note at 400 characters, and the cut can fall inside a number. This would happen to 3 notes in the final notebooks. In one of them, a company's tax number loses its last digit.

## Limits

- These are six published examples. They say nothing about how often this happens, or about the Irys product on irys.ai.
- We only looked at amounts with a dollar sign. We count a rounded amount as the same.
- We do not know which version of the code made the examples.
- Claude Code wrote the script and chose the facts in section 1. Gaurav checks them against the original files.
