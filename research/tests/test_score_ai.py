"""Tests for the AI suggestions. All answers here are fake and stay in a temporary folder."""

import json
import shutil
import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))
import ai_notes
import score_ai as ai


@pytest.fixture()
def data(tmp_path):
    (tmp_path / "held_out").mkdir()
    for name in ("complaints.json", "held_out/complaints.json", "notes.csv", "held_out/notes.csv"):
        shutil.copy(ai.DATA / name, tmp_path / name)
    return tmp_path


def test_every_note_is_in_one_batch_and_the_group_is_hidden():
    notes = list(ai_notes.all_notes().values())
    plan = ai.batches(ai_notes.load_complaints(), notes)
    assert len(plan) == 60 and sorted(n["note_id"] for _, b in plan for n in b) == sorted(n["note_id"] for n in notes)
    for complaint, batch in plan:
        prompt = ai.build_prompt(complaint, batch)
        assert not any(n["note_id"] in prompt for n in batch) and "gemini" not in prompt.lower()
        assert all(n["text"] in prompt for n in batch)


def test_a_made_up_quote_is_thrown_away():
    c = ai_notes.load_complaints()[0]
    notes = [{"note_id": "x", "text": "The **glass** was cracked."}]
    facts = [f["fact_id"][-3:] for f in ai.other_facts(c)]
    items = [{"note": 1, "fact": facts[0], "status": "kept", "quote": "cooktop"}, {"note": 1, "fact": facts[2], "status": "kept", "quote": "cracked"},
             {"note": 1, "fact": facts[3], "status": "not_found", "quote": "ignored"}, {"note": 1, "fact": facts[4], "status": "maybe", "quote": ""}]
    rows = {r["fact_id"][-3:]: r for r in ai.parse("```json\n" + json.dumps(items) + "\n```", c, notes)}
    assert len(rows) == 6
    assert rows[facts[0]]["status"] == "" and "quote is not in the note" in rows[facts[0]]["problem"]
    assert rows[facts[2]]["status"] == "kept" and rows[facts[3]]["status"] == "not_found"
    assert rows[facts[1]]["status"] == "" and rows[facts[4]]["status"] == ""  # missing, and a status that does not exist
    with pytest.raises(ai.Temporary):
        ai.parse("Sorry, I cannot.", c, notes)


def test_run_can_stop_and_continue_and_keeps_even_complaints_apart(data):
    calls = []

    def ask(prompt):
        calls.append(prompt)
        if len(calls) == 11:
            raise ai.Problem("stop")
        return "[]", "fake-model"

    quiet = dict(data=data, sleep=lambda s: None, say=lambda m: None)
    with pytest.raises(ai.Problem):
        ai.run(ask, **quiet)
    assert len(ai.ai_scores(data)) == 300
    assert len(ai.run(ask, **quiet)) == 1800 and len(calls) == 61
    assert {r["fact_id"][:3] for r in ai_notes.read_csv(data / "ai_scores.csv")} == {"C01", "C03", "C05", "C07", "C09"}
