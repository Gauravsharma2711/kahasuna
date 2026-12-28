"""The README pages: links must work, numbers must match the result files, and quotes must be word for word."""

import csv
import json
import re
import subprocess
import sys
from pathlib import Path

import pytest
from PIL import Image, ImageSequence

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "research" / "src"))
import followup

README = (ROOT / "README.md").read_text(encoding="utf-8")
STORY = (ROOT / "assets/story/story.html").read_text(encoding="utf-8")
RESULTS = json.loads((ROOT / "research/output/results.json").read_text(encoding="utf-8"))
FOLLOW = json.loads((ROOT / "research/output/followup.json").read_text(encoding="utf-8"))
PAGES = [ROOT / p for p in subprocess.run(["git", "ls-files", "--cached", "--others", "--exclude-standard", "*.md"], cwd=ROOT, capture_output=True, text=True, check=True).stdout.split("\n") if p]


@pytest.mark.parametrize("page", PAGES, ids=lambda p: p.relative_to(ROOT).as_posix())
def test_links_open_a_real_file(page):
    text = page.read_text(encoding="utf-8")
    links = re.findall(r"\]\(([^)\s]+)\)", text) + re.findall(r'(?:src|srcset|href)="([^"]+)"', text)
    for link in links:
        if not re.match(r"https?:|mailto:|#", link):
            assert (page.parent / link.split("#")[0]).exists(), link


def lost(arm):
    after = FOLLOW["counted_after_seeing_the_results"][arm]
    return f"{after['notes'] - after['kept_amount_promised_date_and_reference']} of {after['notes']}"


def test_main_number():
    assert f"**{lost('plain')} → {lost('reminder')}.**" in README
    assert STORY.count(lost("plain")) == 1 and STORY.count(f">{lost('reminder')}<") == 1
    assert "20 made-up complaints, two runs each" in STORY


def test_other_numbers():
    of = lambda s: f"{s['kept']} of {s['facts']}"
    after = {g: of(s["3"]) for g, s in RESULTS["kept_by_handoff"].items()}
    assert f"ChatGPT kept {after['chatgpt']} key facts, Claude {after['claude']}, Irys {after['irys']} and Gemini {after['gemini']}." in README
    assert f"People, retelling from memory, kept {after['people']}." in README
    kept = {arm: {f: of(s["3"]) for f, s in facts.items()} for arm, facts in FOLLOW["kept"].items()}
    assert f"kept {kept['plain']['promised_date']} promised dates and {kept['plain']['amount']} amounts" in README
    assert f"survived in {kept['reminder']['other_amount']} notes, against {kept['plain']['other_amount']} without it" in README
    gain = FOLLOW["main_predictions"]["promised_date_reminder_minus_plain"]
    assert f"{gain['points']:g} points (95% range {gain['range'][0]:g} to {gain['range'][1]:g}, corrected p = {gain['p_holm']:.3f})" in README


def test_the_story_is_complaint_f06_run_2():
    complaint = next(c["text"] for c in json.loads((ROOT / "research/data/followup/complaints.json").read_text(encoding="utf-8")) if c["id"] == "F06")
    with open(ROOT / "research/data/followup/notes.csv", encoding="utf-8", newline="") as file:
        note = next(r["text"] for r in csv.DictReader(file) if r["note_id"] == "plain-F06-r2-h3")
    quote = "Demanding full refund (₹9,300) due to branch closure."
    assert quote in note and quote in README
    quotes = re.findall(r"“(.+?)”", re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", STORY.replace("<br>", " "))))
    assert len(quotes) == 2
    for part in quotes[0].split(" […] "):
        assert part.rstrip(".") in complaint
    assert quotes[1] in note
    assert "MADE-UP COMPLAINT" in STORY


def test_the_sentence_is_the_one_we_tested():
    sentence = "Keep every amount, date, reference number and request."
    assert sentence in followup.REMINDER
    assert README.count(sentence) == 3 and sentence in re.sub(r"<[^>]+>", "", STORY)


def test_the_gif_is_small_enough_and_loops():
    file = ROOT / "assets/story.gif"
    assert file.stat().st_size < 5_000_000
    with Image.open(file) as gif:
        seconds = sum(frame.info["duration"] for frame in ImageSequence.Iterator(gif)) / 1000
        assert gif.size == (1200, 750) and 10 <= seconds <= 14 and gif.info["loop"] == 0
