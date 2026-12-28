"""Tests for the report and carousel in phase R9."""

import re
import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))
import report

COUNT = re.compile(r"\b\d+ of \d+\b")
# Counted by hand in R7 and recorded in STATUS.md
BY_HAND = {"10 of 13"}


@pytest.fixture(scope="module")
def pages():
    values, texts = report.numbers(), report.sources()
    return {name: report.fill(name, values, texts) for name in report.OUTPUTS}


def test_every_number_and_quote_is_filled_in(pages):
    assert all("{{" not in page and "[[" not in page for page in pages.values())


def test_counts_in_the_templates_come_from_the_result_files():
    for name in report.OUTPUTS:
        text = (report.FOLDER / "templates" / f"{name}.html").read_text(encoding="utf-8")
        assert set(COUNT.findall(text)) <= BY_HAND


def test_the_carousel_uses_the_same_counts_as_the_report(pages):
    assert set(COUNT.findall(pages["carousel"])) <= set(COUNT.findall(pages["report"]))


def test_the_headline_numbers(pages):
    for page in pages.values():
        assert "16 of 30" in page and "8 of 30" in page and "30 of 30" in page


def test_a_changed_quote_is_refused():
    texts = {"note": "UPI refund of ₹3,849 is **overdue**."}
    assert report.quote(texts, "note", "refund of [[a:₹3,849]] is overdue") == 'refund of <mark class="a">₹3,849</mark> is overdue'
    with pytest.raises(ValueError):
        report.quote(texts, "note", "refund of [[a:₹3,489]] is overdue")


def test_the_grid_shows_every_gemini_note():
    grid = report.note_grid(10, 40, 12)
    assert (grid.count('"sheet"'), grid.count('"gap promise"'), grid.count('"promise"'), grid.count('"gap amount"')) == (30, 16, 14, 3)


def test_the_files_fit_the_form():
    assert all(0 < pdf.stat().st_size < 5_000_000 for pdf in report.OUTPUTS.values())
