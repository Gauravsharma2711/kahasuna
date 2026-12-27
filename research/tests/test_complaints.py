"""Checks the real complaints, then breaks copies of them to prove the checker notices."""

import copy
import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))
import check_complaints as cc


@pytest.fixture()
def c01():
    return copy.deepcopy(cc.load()[0][0])


def fact(complaint, kind):
    return next(f for f in complaint["facts"] if f["type"] == kind)


def test_all_complaints_pass():
    assert cc.check_all(*cc.load()) == []


def test_missing_fact_is_caught(c01):
    c01["text"] = c01["text"].replace(fact(c01, "product")["quote"], "thing")
    assert any("not in the complaint" in p for p in cc.check_complaint(c01))


@pytest.mark.parametrize("kind", ["amount", "promised_date", "reference", "request"])
def test_repeated_must_keep_fact_is_caught(c01, kind):
    extra = "refund" if kind == "request" else fact(c01, kind)["quote"]
    c01["text"] += f" {extra}."
    assert any("exactly once" in p for p in cc.check_complaint(c01))


@pytest.mark.parametrize("kind", ["amount", "promised_date", "reference"])
def test_wrong_normalized_value_is_caught(c01, kind):
    fact(c01, kind)["normalized"] = "wrong"
    assert any("does not match its quote" in p for p in cc.check_complaint(c01))


def test_amount_written_another_way_still_counts_as_a_repeat(c01):
    c01["text"] += " " + fact(c01, "amount")["quote"].replace(",", "")
    assert any("exactly once" in p for p in cc.check_complaint(c01))


def test_same_order_everywhere_is_caught():
    odd, _ = cc.load()
    assert any("take" in p for p in cc.check_all([odd[0]] * 5, [odd[0]] * 5))
