"""Tests for the follow-up test. No network: a fake AI writes the notes."""

import json
import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))
import followup as f
import stats


def test_the_real_complaints_pass_every_check():
    assert f.check(f.load_complaints()) == []


def test_the_check_finds_a_repeated_amount_and_a_lost_balance():
    complaints = f.load_complaints()
    amount = next(x["quote"] for x in complaints[0]["facts"] if x["type"] == "amount")
    complaints[0]["text"] += f" {amount}"
    assert any(p.startswith("F01") for p in f.check(complaints))
    assert "the order of the facts is not balanced" in f.check(f.load_complaints()[:19])


def test_prompts_follow_the_plan():
    plain = "Write a handover note for the next support agent. Maximum 60 words."
    assert f.build_prompt("plain", "ORIGINAL", "LAST", 2) == f"{plain}\n\nLAST"
    assert f.build_prompt("reminder", "ORIGINAL", "LAST", 2) == f"{plain} Keep every amount, date, reference number and request.\n\nLAST"
    assert f.build_prompt("original", "ORIGINAL", "LAST", 2) == f"{plain}\n\nOriginal complaint:\nORIGINAL\n\nLast note:\nLAST"
    assert f.build_prompt("original", "ORIGINAL", "ORIGINAL", 1) == f.build_prompt("plain", "ORIGINAL", "ORIGINAL", 1)
    plan = (f.ROOT / "research" / "FOLLOWUP_PLAN.md").read_text(encoding="utf-8")
    assert f.REMINDER.strip() in plan


def test_scoring_uses_the_main_rules():
    c = f.load_complaints()[0]
    assert set(f.score(c, c["text"]).values()) == {"kept"}
    only_other = f.score(c, "Flight on 11 December, voucher ₹500")
    assert only_other == {"amount": "not_found", "other_amount": "kept", "promised_date": "not_found", "other_date": "kept", "reference": "not_found"}


def test_run_stops_resumes_and_never_replaces(tmp_path):
    (tmp_path / "complaints.json").write_text(json.dumps(f.load_complaints()), encoding="utf-8")
    prompts = []

    def ask(prompt):
        prompts.append(prompt)
        if len(prompts) > 7:
            raise f.Temporary("HTTP 429")
        return f"note {len(prompts)}", "fake"
    quiet = {"folder": tmp_path, "sleep": lambda s: None, "clock": lambda: 0, "say": lambda m: None}
    with pytest.raises(f.Problem, match="7 of 360"):
        f.run(ask, **quiet)
    with pytest.raises(f.Problem, match="analyse nothing"):
        f.load(tmp_path)
    assert f.run(lambda prompt: (prompt[-40:], "fake"), **quiet) == 360
    rows = f.read_csv(tmp_path / "notes.csv")
    assert [r["text"] for r in rows[:7]] == [f"note {i}" for i in range(1, 8)] and rows[7]["retry"] == "2"
    assert prompts[1].endswith("note 1") and "Original complaint" in prompts[-1]


def test_sign_flip():
    assert stats.sign_flip([1] * 10) == 2 / 1024
    assert stats.sign_flip([0, 0]) == 1 and stats.sign_flip([1, -1]) == 1
    assert stats.sign_flip([2, 1, 0]) == 0.5  # only +2+1 and -2-1 are as extreme


def test_holm_and_the_bound():
    assert stats.holm([0.01, 0.04, 0.03]) == pytest.approx([0.03, 0.06, 0.06])
    assert round(stats.most_unseen(10), 3) == 0.259
