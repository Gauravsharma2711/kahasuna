"""Tests for the analysis in phase R8. Made-up scores only, plus counts of the real files."""

import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))
import findings as f


def row(complaint, status, group="g", handoff=3, kind="amount", run=1):
    return {"complaint_id": complaint, "group": group, "handoff": handoff, "type": kind, "run": run, "status": status}


def test_share_counts_only_kept():
    rows = [row("C01", "kept"), row("C01", "changed"), row("C02", "not_found"), row("C02", "kept")]
    result = f.share(rows)
    assert (result["kept"], result["facts"], result["percent"]) == (2, 4, 50.0)


def test_range_resamples_whole_complaints():
    # Facts inside a complaint are identical, so the range must be as wide as for 2 complaints, not 40 facts
    rows = [row("C01", "kept")] * 20 + [row("C02", "changed")] * 20
    assert f.share(rows)["range"] == [0.0, 100.0]
    assert f.share([row(f"C{i:02d}", "kept") for i in range(1, 11)])["range"] == [100.0, 100.0]


def test_range_is_the_same_every_time():
    rows = [row(f"C{i:02d}", "kept" if i % 3 else "changed") for i in range(1, 11)]
    assert f.share(rows) == f.share(rows)


def test_difference_uses_the_same_complaints_for_both_groups():
    # b is always 50 points better inside every complaint, so there is no uncertainty in the difference
    a = [row(f"C{i:02d}", s) for i in range(1, 11) for s in ("kept" if i > 5 else "changed", "changed")]
    b = [row(f"C{i:02d}", s) for i in range(1, 11) for s in ("kept" if i > 5 else "changed", "kept")]
    assert f.difference(b, a) == {"points": 50.0, "range": [50.0, 50.0]}


def test_real_data_has_every_fact_and_uses_the_settled_scores():
    rows = f.load()
    assert len(rows) == 1200 and all(r["status"] in ("kept", "changed", "not_found") for r in rows)
    size = lambda g, h: sum(r["group"] == g and r["handoff"] == h for r in rows)
    assert [size(g, 3) for g in f.GROUPS] == [40, 40, 40, 120, 120, 40]
    settled = f.both(f.DATA, "settled.csv")
    now = {(r["note_id"], r["fact_id"]): r["status"] for r in rows}
    before = {(r["note_id"], r["fact_id"]): r["status"] for r in f.load(settled=False)}
    assert all(now[r["note_id"], r["fact_id"]] == r["decision"] and before[r["note_id"], r["fact_id"]] == r["first"] for r in settled)
    assert sum(now[k] != before[k] for k in now) == 3


def test_whole_notes_and_lost_dates():
    note = lambda name, **status: [{"note_id": name, "type": t, "status": status.get(t, "kept")} for t in f.TYPES]
    rows = note("whole") + note("no_date", promised_date="not_found") + note("wrong_date", promised_date="changed", amount="changed") + note("no_request", request="changed")
    assert f.whole_notes(rows) == {"whole": 1, "notes": 4}
    assert f.date_gone(rows) == {"notes": 4, "date_not_kept": 2, "date_not_found": 1, "amount_still_kept": 1}


def test_the_chosen_example_uses_exact_words():
    notes = f.all_notes(f.DATA)
    complaint = next(c for c in f.load_complaints(f.DATA) if c["id"] == "C01")["text"]
    assert "Neha, told me the money would reach me by 18 December" in complaint and "furious" not in complaint.lower()
    assert "Customer is furious over severe refund delays (broken promises)" in notes["gemini-C01-r1-h3"]["text"]


def test_results_file_matches_the_scores():
    import json
    saved = json.loads(f.RESULTS.read_text(encoding="utf-8"))
    assert saved == json.loads(json.dumps(f.results()))


def test_the_lowest_type_test_allows_for_picking_it_afterwards():
    lost = [row(f"C{i:02d}", "changed" if t == "promised_date" else "kept", kind=t) for i in range(1, 11) for t in f.TYPES]
    assert f.worst_type(lost)["type"] == "promised_date" and f.worst_type(lost)["p"] < 0.001
    assert f.worst_type([{**r, "status": "kept"} for r in lost])["p"] == 1


def test_compare_counts_whole_complaints():
    a = [row(f"C{i:02d}", "kept") for i in range(1, 11)]
    b = [row(f"C{i:02d}", "kept" if i > 8 else "changed") for i in range(1, 11)]
    assert f.compare(a, b) == {"points": 80.0, "range": [50.0, 100.0], "p": 2 / 2 ** 8, "complaints_higher": 8, "complaints_lower": 0, "complaints_equal": 2}


def test_the_audit_agrees_with_the_main_tables():
    r = f.results()
    a = r["audit"]
    assert {t: a["gemini_by_type_and_handoff"][t]["3"]["kept"] for t in f.TYPES} == {t: r["by_fact_after_3"]["gemini"][t]["kept"] for t in f.TYPES}
    assert sum(a["gemini_promised_date_by_complaint"].values()) == 14 == sum(v["kept"] for v in a["gemini_promised_date_by_language"].values())
    assert sum(v["kept"] for v in a["gemini_by_order_in_complaint"].values()) == r["kept_by_handoff"]["gemini"]["3"]["kept"]
    read = r["other_six_facts"]["code_read_amounts_and_dates_after_3"]["gemini"]
    assert a["other_dates"]["gemini"]["kept"] + a["other_amounts"]["gemini"]["kept"] == read["kept"]
