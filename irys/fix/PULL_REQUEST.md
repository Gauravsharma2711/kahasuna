# Our fix for Irys

Sent on 31 December 2026 with Gaurav's yes: https://github.com/dl1683/irys-stateful-swarms/pull/70

Irys merged it the same day. Later that day they rewrote this part of their code, so the lines are not in their newest version.

It went to: https://github.com/dl1683/irys-stateful-swarms, as a pull request with `send-the-notebook.patch`. Made for version `df49048`.

**Title:** fix(synthesis): do not send an empty evidence block when a section's items name no entry

**Text:**

`_sectioned_synthesis` asks for supporting evidence with `include_remaining=False`. If no item in a section names a known entry (a plain string, a missing `entry_id`, or an id that does not exist), `_selected_evidence_text` returns an empty string. The section prompt then says `SUPPORTING EVIDENCE:` with nothing under it, and still asks for exact amounts, dates and names. The writer does not see the blackboard at all.

This change sends the blackboard entries in that case, up to the same `SECTION_EVIDENCE_CHARS` limit. Sections whose items do name an entry are not affected.

- 6 lines in `src/swarm/synthesis.py`
- 1 new test. It fails before the change and passes after it.
- Full suite on my computer: 521 passed and 3 skipped with the change, 520 passed and 3 skipped without it. `tests/test_mcp_server.py` could not run in both cases, because I had version 2 of the `mcp` package.

Why I looked: in the published Datadog example, some amounts in the final report differ from the blackboard and from the 10-K filings. For example, net income for 2025 is $107.7 million in entry `e1406` and in the filing, and one part of the report says $485.2 million. The inputs of each section are not in the example, so I cannot show that this is the cause there. The full list is in https://github.com/Gauravsharma2711/kahasuna/blob/main/irys/FINDINGS.md

One more thing I noticed and did not change: `curation.py` cuts an entry at 400 characters, and the cut can fall inside a number. In the published example `extract-lien-and-debt-information`, entry `e538` would become "EIN 47-883210" and lose its last digit, 4.
