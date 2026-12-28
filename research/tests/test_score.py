"""Tests for the scoring tables, the scoring pages and the agreement numbers. All answers here are fake."""

import json
import shutil
import sys
from collections import Counter
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))
import score
from ai_notes import load_complaints, read_csv


@pytest.fixture(scope="module")
def base(tmp_path_factory):
    """Built once, then copied for each test."""
    folder = tmp_path_factory.mktemp("base")
    data, private = folder / "data", folder / "private"
    (data / "held_out").mkdir(parents=True)
    private.mkdir()
    for name in ("complaints.json", "held_out/complaints.json", "notes.csv", "held_out/notes.csv"):
        shutil.copy(score.DATA / name, data / name)
    rows = [{"note_id": n, "fact_id": f["fact_id"], "status": "kept", "quote": "x", "model": "fake", "date_time": "t", "problem": ""}
            for n, note in score.all_notes(data).items() for c in load_complaints(data) if c["id"] == note["complaint_id"]
            for f in c["facts"] if not f["must_keep"]]
    for path, wanted in ((data / "ai_scores.csv", 1), (data / "held_out" / "ai_scores.csv", 0)):
        score.write_csv(path, list(rows[0]), [r for r in rows if int(r["fact_id"][1:3]) % 2 == wanted])
    score.make_tables(data)
    score.build_pages(data, private)
    return folder


@pytest.fixture()
def place(base, tmp_path):
    shutil.copytree(base, tmp_path / "copy")
    return tmp_path / "copy" / "data", tmp_path / "copy" / "private"


def answers(private, who, pick, test=False):
    page = score.read_page(private, who)
    given = {q["id"]: {"status": pick(q), "at": "2026-12-28T10:00:00+05:30"} for p in page["parts"] for q in p["questions"]}
    return {"format": "kahasuna-scores", "version": 1, "who": who, "set": page["set"], "test": test, "saved_at": "2026-12-28T10:00:00+05:30", "answers": given}


def test_table_has_every_fact_once(place):
    rows = score.all_scores(place[0])
    assert len(rows) == 3000 and len({(r["note_id"], r["fact_id"]) for r in rows}) == 3000
    assert list(rows[0]) == ["note_id", "fact_id", "status", "scored_by", "needs_check", "comment"]
    assert Counter(r["scored_by"] for r in rows)["ai"] == 1800
    assert all(r["scored_by"] == "" and r["needs_check"] == "yes" for r in rows if not r["status"])
    assert {int(r["fact_id"][1:3]) % 2 for r in read_csv(place[0] / "scores.csv")} == {1}


def test_gauravs_page_has_the_right_questions_and_hides_the_group(place):
    page = score.read_page(place[1], "gaurav")
    empty = [r for r in score.all_scores(place[0]) if not r["status"]]
    assert [len(p["questions"]) for p in page["parts"]] == [300, len(empty) - 300, 180]
    text = json.dumps(page, ensure_ascii=False)
    for note in score.all_notes(place[0]).values():
        assert note["note_id"] not in text
    for word in ("gemini_list", "gemini-3.5", "GPT-6", "Quick Mode", "claude-opus", "chatgpt", "ai suggest", '"kept"'):
        assert word not in text
    order = [q["complaint"] for q in page["parts"][0]["questions"]]
    assert order != sorted(order)


def test_friends_sheet_has_ten_notes_from_each_group_and_no_scores(place):
    data, private = place
    page, key = score.read_page(private, "friend"), score.read_key(private)
    questions = [q for p in page["parts"] for q in p["questions"]]
    assert len(questions) == 240
    picked = {key["friend"][q["id"]][0] for q in questions}
    assert Counter(score.all_notes(data)[n]["group"] for n in picked) == dict.fromkeys(score.GROUPS, 10)
    assert picked == set(score.pick_sixty(data)) == set(score.pick_sixty(data))
    html = (private / "kahasuna-friend-sheet.html").read_text(encoding="utf-8")
    assert "score_page_data" not in html and "SCORE_DATA" in html
    assert not any(n in html for n in score.all_notes(data)) and "gemini" not in html.lower()


def test_gauravs_answers_are_saved_and_never_replaced(place):
    data, private = place
    file = answers(private, "gaurav", lambda q: "changed")
    before = {(r["note_id"], r["fact_id"]): r for r in score.all_scores(data)}
    score.save_answers(file, data, private)
    after = {(r["note_id"], r["fact_id"]): r for r in score.all_scores(data)}
    for k, r in after.items():
        if before[k]["status"]:
            assert r == before[k]
        else:
            assert (r["status"], r["scored_by"]) == ("changed", "gaurav")
    assert len(score.both(data, "ai_check.csv")) == 180
    score.save_answers(file, data, private)  # the same file again changes nothing
    assert {(r["note_id"], r["fact_id"]): r for r in score.all_scores(data)} == after
    with pytest.raises(score.Problem, match="never replaced"):
        score.save_answers(answers(private, "gaurav", lambda q: "kept"), data, private)
    score.make_tables(data)  # scoring by code again keeps Gaurav's answers
    assert {(r["note_id"], r["fact_id"]): r for r in score.all_scores(data)} == after


def test_missing_answers_stay_empty(place):
    data, private = place
    file = answers(private, "gaurav", lambda q: "kept")
    gone = next(iter(file["answers"]))
    del file["answers"][gone]
    score.save_answers(file, data, private)
    note, fact = score.read_key(private)["gaurav"][gone]
    row = next(r for r in score.all_scores(data) if (r["note_id"], r["fact_id"]) == (note, fact))
    assert row["status"] == "" and row["needs_check"] == "yes"
    with pytest.raises(score.Problem, match="not finished"):
        score.agreement(data)


def test_test_files_and_wrong_files_are_refused(place):
    data, private = place
    with pytest.raises(score.Problem, match="TEST"):
        score.save_answers(answers(private, "gaurav", lambda q: "kept", test=True), data, private)
    wrong = answers(private, "friend", lambda q: "kept")
    wrong["set"] = "other"
    with pytest.raises(score.Problem):
        score.save_answers(wrong, data, private)


def test_agreement_waits_for_both_and_lists_every_disagreement(place):
    data, private = place
    score.save_answers(answers(private, "gaurav", lambda q: "kept"), data, private)
    with pytest.raises(score.Problem, match="friend"):
        score.agreement(data)
    score.save_answers(answers(private, "friend", lambda q: "kept"), data, private)
    result = score.agreement(data)
    first = {(r["note_id"], r["fact_id"]): r["status"] for r in score.all_scores(data)}
    second = score.both(data, "second_scorer.csv")
    assert len(second) == 240 and {r["scored_by"] for r in second} == {"friend"}
    different = [r for r in second if first[r["note_id"], r["fact_id"]] != "kept"]
    assert result["all"]["same"] == 240 - len(different) and len(result["disagreements"]) == len(different)


def test_decisions_go_in_their_own_file_and_change_no_score(place):
    data, private = place
    score.save_answers(answers(private, "gaurav", lambda q: "kept"), data, private)
    file = answers(private, "friend", lambda q: "kept")
    first = {(r["note_id"], r["fact_id"]): r["status"] for r in score.all_scores(data)}
    for q, a in file["answers"].items():
        a["status"] = first[tuple(score.read_key(private)["friend"][q])]
    odd_one = next(q for q, pair in score.read_key(private)["friend"].items() if pair[1] == "C01-F04")
    file["answers"][odd_one]["status"] = "changed"
    score.save_answers(file, data, private)
    before = (score.all_scores(data), score.both(data, "second_scorer.csv"), score.agreement(data))
    page = "# List\n\n## 1. {}\n\n- Decision: {}\n- Reason: {}\n"
    for bad in (page.format(odd_one, "", ""), page.format(odd_one, "Kept or Changed", "x"), page.format(odd_one, "Kept", ""), "# nothing"):
        with pytest.raises(score.Problem):
            score.settle(bad, data, private)
    rows = score.settle(page.format(odd_one, "We say Kept.", "Same meaning"), data, private)
    assert [(r["first"], r["friend"], r["decision"], r["reason"]) for r in rows] == [("kept", "changed", "kept", "Same meaning")]
    assert (score.all_scores(data), score.both(data, "second_scorer.csv"), score.agreement(data)) == before
    with pytest.raises(score.Problem, match="never replaced"):
        score.settle(page.format(odd_one, "Changed", "x"), data, private)


def test_kappa_with_known_answers():
    # The standard example: 20 yes/yes, 5 yes/no, 10 no/yes, 15 no/no gives kappa 0.4
    pairs = [("y", "y")] * 20 + [("y", "n")] * 5 + [("n", "y")] * 10 + [("n", "n")] * 15
    assert score.agree(pairs) == {"pairs": 50, "same": 35, "percent": 70.0, "kappa": 0.4}
    assert score.agree([("a", "a")] * 5)["kappa"] is None  # only one status used, so kappa has no value
    assert score.agree([("a", "b"), ("b", "a")])["kappa"] == -1.0
