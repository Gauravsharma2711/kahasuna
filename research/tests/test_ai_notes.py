"""Tests for the AI handoff tools. All answers here are fake and stay in a temporary folder."""

import shutil
import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))
import ai_notes as ai


@pytest.fixture()
def data(tmp_path):
    (tmp_path / "held_out").mkdir()
    for name in ("complaints.json", "held_out/complaints.json"):
        shutil.copy(ai.DATA / name, tmp_path / name)
    return tmp_path


def run(ask, data):
    return ai.run_gemini(ask, data, sleep=lambda s: None, say=lambda m: None)


def test_prompt_is_exactly_the_protocol():
    c = ai.load_complaints()[0]
    assert ai.build_prompt("gemini", c, "TEXT {amount}") == "Write a handover note for the next support agent. Maximum 60 words.\n\nTEXT {amount}"
    facts = {f["type"]: f["quote"] for f in c["facts"] if f["must_keep"]}
    assert ai.build_prompt("gemini_list", c, "TEXT").endswith(
        f"TEXT\n\nKeep these four facts exactly as written:\n- {facts['amount']}\n- {facts['promised_date']}\n- {facts['reference']}\n- {facts['request']}")
    protocol = (ai.ROOT / "docs" / "RESEARCH_PROTOCOL.md").read_text(encoding="utf-8")
    assert "Write a handover note for the next support agent. Maximum 60 words.\n\n{previous text}" in protocol
    assert "Keep these four facts exactly as written:\n- {amount}\n- {promised date}\n- {reference number}\n- {request}" in protocol


def test_full_run_makes_180_notes_and_each_handoff_sees_only_the_note_before(data):
    prompts = []

    def ask(prompt):
        prompts.append(prompt)
        return f"fake note {len(prompts)}\n", "fake-model"

    assert run(ask, data) == 180
    notes = ai.all_notes(data)
    assert len(notes) == 180 and len(prompts) == 180
    text = ai.load_complaints(data)[0]["text"]
    assert text in prompts[0] and text not in prompts[1]
    assert prompts[1].endswith("\n\nfake note 1\n") and prompts[2].endswith("\n\nfake note 2\n")
    assert "Keep these four facts" not in prompts[0] and all("Keep these four facts" in p for p in prompts[3:6])
    assert notes["gemini-C01-r1-h1"]["text"] == "fake note 1\n"
    assert {r["complaint_id"] for r in ai.read_csv(data / "notes.csv")} == {"C01", "C03", "C05", "C07", "C09"}


def test_one_error_is_tried_again_and_recorded(data):
    calls = []

    def ask(prompt):
        calls.append(prompt)
        if len(calls) == 1:
            raise ai.Temporary("HTTP 503")
        return "fake", "fake-model"

    run(ask, data)
    assert calls[0] == calls[1]
    assert ai.all_notes(data)["gemini-C01-r1-h1"]["retry"] == "1"
    assert len(ai.read_csv(data / "gemini_errors.csv")) == 1


def test_two_errors_stop_the_run_and_it_continues_later(data):
    calls = []

    def fails_after_five(prompt):
        calls.append(prompt)
        if len(calls) > 5:
            raise ai.Temporary("HTTP 429")
        return f"first run {len(calls)}", "fake-model"

    with pytest.raises(ai.Problem, match="5 of 180"):
        run(fails_after_five, data)
    before = ai.all_notes(data)
    assert run(lambda prompt: ("second run", "fake-model"), data) == 180
    after = ai.all_notes(data)
    assert all(after[k] == before[k] for k in before)


def test_run_keeps_the_people_notes(data):
    ai.add_note(ai.make_row("people", "C01", 1, 1, "t", "P01", 0, "fake person"), data)
    run(lambda prompt: ("fake", "m"), data)
    assert ai.all_notes(data)["people-C01-r1-h1"]["text"] == "fake person"


def paste(notes, test=False):
    full = {k: {"text": t, "mode": "fake mode", "retry": False, "saved_at": "2026-12-28T10:00:00+05:30"} for k, t in notes.items()}
    return {"format": "kahasuna-paste", "version": 1, "test": test, "saved_at": "2026-12-28T10:00:00+05:30", "notes": full}


def test_pasted_notes_are_added_once_and_never_replaced(data):
    first = paste({"irys-C01-r1-h1": " fake one\n", "claude-C02-r1-h1": "fake two"})
    assert ai.save_paste(first, data) == (2, 2)
    assert ai.save_paste(first, data) == (0, 2)
    assert ai.all_notes(data)["irys-C01-r1-h1"]["text"] == " fake one\n"
    with pytest.raises(ai.Problem, match="irys-C01-r1-h1"):
        ai.save_paste(paste({"irys-C01-r1-h1": "different"}), data)


@pytest.mark.parametrize("bad", [
    paste({"irys-C01-r1-h1": "x"}, test=True), paste({"irys-C01-r1-h2": "x"}), paste({"irys-C01-r1-h1": "  "}), paste({"other-C01-r1-h1": "x"})])
def test_bad_paste_files_are_refused(data, bad):
    with pytest.raises(ai.Problem):
        ai.save_paste(bad, data)
    assert ai.all_notes(data) == {}


def test_paste_page_uses_the_protocol_prompt_and_no_internet():
    page = (ai.ROOT / "research" / "tools" / "paste.html").read_text(encoding="utf-8")
    assert '"Write a handover note for the next support agent. Maximum 60 words.\\n\\n"' in page
    assert "Keep these four facts" not in page and "http://" not in page and "https://" not in page
