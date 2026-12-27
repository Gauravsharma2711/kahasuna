"""Checks the 10 complaints against docs/RESEARCH_PROTOCOL.md, section 2.

Run: .venv\\Scripts\\python research\\src\\check_complaints.py

Messages name only the complaint and fact, never the text, so held-out text is not printed.
"""

import json
import re
import sys
from datetime import date
from pathlib import Path

DATA = Path(__file__).resolve().parents[1] / "data"
FILES = {"odd": DATA / "complaints.json", "even": DATA / "held_out" / "complaints.json"}
MUST_KEEP = ["amount", "promised_date", "reference", "request"]
TOPICS = {
    "refund", "broadband", "insurance", "bank charge", "train ticket", "courier",
    "hospital bill", "coaching fees", "rental deposit", "appliance repair",
}
MONTHS = {"november": (2026, 11), "december": (2026, 12), "january": (2027, 1)}
WORDS = (135, 165)  # "about 150 words"


def amounts(text):
    """Every rupee amount, in paise."""
    return [str(int(m.replace(",", "")) * 100) for m in re.findall(r"₹\s?(\d[\d,]*)", text)]


def dates(text):
    """Every fixed date, as YYYY-MM-DD."""
    found = re.findall(r"\b(\d{1,2}) (November|December|January)\b", text, re.I)
    return [date(*MONTHS[month.lower()], int(day)).isoformat() for day, month in found]


def references(text):
    """Every code that mixes capitals and digits, without hyphens."""
    codes = re.findall(r"\b[A-Z]{2,}-?\d{4,}\b", text)
    return [code.replace("-", "") for code in codes]


def order(complaint):
    """Must-keep fact types in the order they appear in the text."""
    keep = [f for f in complaint["facts"] if f["must_keep"]]
    return [f["type"] for f in sorted(keep, key=lambda f: complaint["text"].find(f["quote"]))]


def check_complaint(c):
    problems = []
    text, facts = c["text"], c["facts"]

    def bad(message):
        problems.append(f"{c['id']}: {message}")

    if not WORDS[0] <= len(text.split()) <= WORDS[1]:
        bad(f"has {len(text.split())} words")
    if c["language"] not in ("English", "Hinglish"):
        bad("language is not English or Hinglish")
    if len(facts) != 10:
        bad(f"has {len(facts)} facts, not 10")
    if len({f["fact_id"] for f in facts}) != len(facts) or len({f["quote"] for f in facts}) != len(facts):
        bad("has a repeated fact")
    if sorted(f["type"] for f in facts if f["must_keep"]) != MUST_KEEP:
        bad("must-keep facts are not exactly amount, promised date, reference and request")

    for f in facts:
        name = f["fact_id"]
        if f["quote"] not in text:
            bad(f"{name} is not in the complaint")
        if not f["normalized"]:
            bad(f"{name} has no normalized value")
        if "₹" in f["quote"] and amounts(f["quote"]) != [f["normalized"]]:
            bad(f"{name} amount does not match its quote")
        if f["type"].endswith("_date") and dates(f["quote"]) != [f["normalized"]]:
            bad(f"{name} date does not match its quote")
        if f["type"] == "reference" and references(f["quote"]) != [f["normalized"]]:
            bad(f"{name} reference does not match its quote")
        if not f["must_keep"]:
            continue

        # The value itself, not just the quote, must appear exactly once.
        if f["type"] == "request":
            action = f["normalized"].split(":")[0]
            count = len(re.findall(action, text, re.I))
        else:
            reader = {"amount": amounts, "promised_date": dates, "reference": references}[f["type"]]
            count = reader(text).count(f["normalized"])
        if count != 1 or text.count(f["quote"]) != 1:
            bad(f"{name} must-keep fact does not appear exactly once")

    if len(set(amounts(text))) < 2 and len(set(dates(text))) < 2:
        bad("has no other amount or date")
    return problems


def check_all(odd, even):
    everything = odd + even
    problems = [p for c in everything for p in check_complaint(c)]
    if [c["id"] for c in odd] != ["C01", "C03", "C05", "C07", "C09"]:
        problems.append("complaints.json must hold C01, C03, C05, C07 and C09")
    if [c["id"] for c in even] != ["C02", "C04", "C06", "C08", "C10"]:
        problems.append("held_out/complaints.json must hold C02, C04, C06, C08 and C10")
    if {c["topic"] for c in everything} != TOPICS:
        problems.append("the 10 topics are not all covered")
    for place, name in ((0, "first"), (-1, "last")):
        if len({order(c)[place] for c in everything}) < 4:
            problems.append(f"not every must-keep type takes a turn at being {name}")
    return problems


def load():
    return [json.loads(path.read_text(encoding="utf-8")) for path in FILES.values()]


def main():
    odd, even = load()
    problems = check_all(odd, even)
    facts = sum(len(c["facts"]) for c in odd + even)
    print(f"Checked {len(odd + even)} complaints and {facts} facts.")
    print("\n".join(problems) if problems else "No problems found.")
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())
