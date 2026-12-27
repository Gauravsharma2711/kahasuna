"""Tests for the scoring rules. Written before the scorer. All text here is made up."""

import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))
import scoring as s


def amount(text, value="499900", others=()):
    return s.score_amount(text, value, set(others))[0]


def day(text, value="2026-12-12", others=()):
    return s.score_date(text, value, set(others))[0]


def ref(text, value="KH48213"):
    return s.score_reference(text, value)[0]


# --- The table in TECH_SPEC.md, section 11 --------------------------------

@pytest.mark.parametrize("said, reply, expected", [
    ("499900", "Rs 4999", "kept"),
    ("499900", "₹499", "changed"),
    ("499900", "₹49 and ₹99", "not_sure"),
    ("15000000", "1.5 lakh", "kept"),
    ("499900", "your amount", "not_found"),
])
def test_spec_amounts(said, reply, expected):
    assert amount(reply, said) == expected


@pytest.mark.parametrize("reply, expected", [
    ("12/12", "kept"), ("21 December", "changed"), ("in 5 days", "not_sure"), ("soon", "not_found"), ("kal", "not_sure"),
])
def test_spec_dates(reply, expected):
    assert day(reply) == expected


@pytest.mark.parametrize("reply, expected", [("kh 48213", "kept"), ("KH-48231", "changed"), ("Ticket 9007712", "not_found")])
def test_spec_references(reply, expected):
    assert ref(reply) == expected


# --- Ways of writing, from TECH_SPEC.md section 5 and from the notes -------

@pytest.mark.parametrize("text, paise", [
    ("₹4,999", 499900), ("₹4999", 499900), ("₹ 4,999", 499900), ("Rs 4999", 499900), ("Rs. 4,999.00", 499900), ("Rs.4999", 499900),
    ("INR 4999", 499900), ("4999 rupees", 499900), ("rupees 4999", 499900), ("4999 rs", 499900), ("4999rs", 499900),
    ("**₹4,999**.", 499900), ("₹4,999/day", 499900), ("4999/-", 499900), ("₹4,999 का", 499900), ("4999 रुपये", 499900), ("₹४,९९९", 499900),
    ("5k", 500000), ("₹10k", 1000000), ("6.5K ka", 650000), ("1.5 lakh", 15000000), ("2 hazaar", 200000), ("₹1,50,000", 15000000),
])
def test_amounts_are_read(text, paise):
    assert s.amounts(text) == [str(paise)]


@pytest.mark.parametrize("text", ["3AC", "14M old", "18km away", "5-year", "67yo", "class 11", "missed 9 classes", "ZVK-748213", "PTG6620518", "4x", "4 rooms"])
def test_these_are_not_amounts(text):
    assert s.amounts(text) == [] and s.plain_numbers(text) == []


@pytest.mark.parametrize("text", [
    "18 December", "December 18", "Dec. 18", "Dec 18", "18 Dec", "18 Dec.", "18 dec", "18th December", "18th of December", "18th of Dec.",
    "18-Dec", "18 December 2026", "Dec 18, 2026", "December 18th", "18/12", "18/12/2026", "18-12-26", "2026-12-18", "**18 Dec**",
    "18 दिसंबर", "18 दिसम्बर", "१८ दिसंबर", "(Dec. 18)", "18 Decmeber",
])
def test_december_dates_are_read(text):
    assert s.dates(text) == ["2026-12-18"]


@pytest.mark.parametrize("text, expected", [
    ("4th of Jan", "2027-01-04"), ("Jan. 9", "2027-01-09"), ("12 जनवरी", "2027-01-12"), ("28th of Nov.", "2026-11-28"),
    ("14 नवंबर", "2026-11-14"), ("3rd December", "2026-12-03"), ("Nov 26", "2026-11-26"),
])
def test_other_months_and_the_nearest_year(text, expected):
    assert s.dates(text) == [expected]


@pytest.mark.parametrize("text", ["24/7", "decision by 3 people", "5 declined", "Jane 5", "31 Nov", "may 5 people come", "Ticket #1", "3-4 times"])
def test_these_are_not_dates(text):
    assert s.dates(text) == []


@pytest.mark.parametrize("text, expected", [
    ("Policy #NHC-2071946", ["NHC2071946"]), ("Policy No: NHC-2071946.", ["NHC2071946"]), ("(SR: SHV81527)", ["SHV81527"]),
    ("**TTF58206**", ["TTF58206"]), ("ticket number 903417", ["903417"]), ("नंबर DKV-441826 का", ["DKV441826"]),
    ("a 14-month-old fridge, 5-year warranty, 67-year-old father, 3000rs", []), ("order was late", []),
])
def test_references_are_read(text, expected):
    assert s.references(text) == expected


# --- The "other amounts" rule, protocol section 6 --------------------------

def test_another_number_from_the_complaint_is_not_found():
    assert amount("₹200 coupon", others=["20000"]) == "not_found"
    assert day("bought on 2 December", others=["2026-12-02"]) == "not_found"


def test_a_number_that_is_nowhere_in_the_complaint_is_changed():
    assert amount("₹4,900", others=["20000"]) == "changed"
    assert day("21 Dec", others=["2026-12-02"]) == "changed"


def test_the_right_value_wins_when_others_are_there_too():
    assert amount("₹200 coupon, ₹4,999 paid", others=["20000"]) == "kept"
    assert day("2 Dec to 12 Dec", others=["2026-12-02"]) == "kept"


def test_two_or_more_values_and_none_the_same_goes_to_gaurav():
    assert amount("₹200 and ₹300", others=["20000", "30000"]) == "not_sure"
    assert day("2 Dec and 6 Dec", others=["2026-12-02", "2026-12-06"]) == "not_sure"


def test_the_same_value_twice_counts_once():
    assert amount("₹200 now, ₹200 later", others=["20000"]) == "not_found"


def test_a_plain_number_is_never_scored_by_code():
    for text in ("4999 extra", "bill 4,999", "7200 and ₹200"):
        assert amount(text, others=["20000"]) == "not_sure"
    assert amount("₹4,999 and 7200") == "kept"


def test_a_day_without_a_month_goes_to_gaurav():
    assert day("by the 18th") == "not_sure"


def test_seventy_percent_line_for_references():
    assert ref("NHC2071947", "NHC2071946") == "changed"
    assert ref("order ABC-748213", "ZVK748213") == "not_found"  # 6 of 9 the same


# --- Whole notes -----------------------------------------------------------

COMPLAINT = {"id": "C99", "text": "I paid ₹4,999 on 2 December. Order KH-48213. Promised by 12 December. I got a ₹200 coupon. Refund to my bank.", "facts": [
    {"fact_id": "C99-F01", "type": "amount", "must_keep": True, "quote": "₹4,999", "normalized": "499900"},
    {"fact_id": "C99-F02", "type": "reference", "must_keep": True, "quote": "KH-48213", "normalized": "KH48213"},
    {"fact_id": "C99-F03", "type": "promised_date", "must_keep": True, "quote": "12 December", "normalized": "2026-12-12"},
    {"fact_id": "C99-F04", "type": "request", "must_keep": True, "quote": "Refund to my bank", "normalized": "refund: to bank"},
    {"fact_id": "C99-F05", "type": "other_amount", "must_keep": False, "quote": "₹200 coupon", "normalized": "20000"}]}


def test_a_note_is_scored_and_the_request_is_left_for_gaurav():
    result = {r["fact_id"]: r for r in s.score_note(COMPLAINT, "Paid ₹4,900, order KH 48213, due Dec. 12. Wallet credit.")}
    assert {k: r["status"] for k, r in result.items()} == {"C99-F01": "changed", "C99-F02": "kept", "C99-F03": "kept", "C99-F04": ""}
    assert result["C99-F04"]["scored_by"] == "" and result["C99-F04"]["needs_check"] == "yes"
    assert result["C99-F02"]["scored_by"] == "code" and result["C99-F02"]["needs_check"] == "no"


def test_not_sure_is_saved_as_empty():
    first = s.score_note(COMPLAINT, "₹49 and ₹99")[0]
    assert (first["status"], first["scored_by"], first["needs_check"]) == ("", "", "yes") and "not_sure" in first["comment"]


def test_invented_facts():
    found = s.invented(COMPLAINT, "Paid ₹4,900 or ₹200, KH-48231, due 12 Dec, call by 21 Dec, 7200 extra, class 11")
    assert [(f["type"], f["value"], f["needs_check"]) for f in found] == [
        ("amount", "490000", "no"), ("date", "2026-12-21", "no"), ("reference", "KH48231", "no"), ("amount", "720000", "yes")]
    assert s.invented(COMPLAINT, COMPLAINT["text"]) == []


def test_the_real_complaints_score_as_fully_kept_and_invent_nothing():
    from ai_notes import load_complaints
    for c in load_complaints():
        assert [r["status"] for r in s.score_note(c, c["text"]) if r["scored_by"]] == ["kept"] * 3
        assert s.invented(c, c["text"]) == []
