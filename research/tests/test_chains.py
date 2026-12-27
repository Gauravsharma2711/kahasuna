"""Tests for the WhatsApp chain tools. Every reply here is fake and stays in memory or a temporary folder."""

import csv
import json
import sys
from datetime import datetime
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))
import chains

T = "2026-12-27T{}:00+05:30"
FAKE = 'fake replly, with "quotes",\n  a new line and ₹1 '


def progress():
    return {
        "format": "kahasuna-chains", "version": 1, "test": False, "saved_at": T.format("18:00"),
        "chains": [
            {"chain": i + 1, "complaint_id": f"C{i + 1:02d}", "stopped_at": None, "stop_reason": None,
             "steps": [{"code": f"P{3 * i + p:02d}", "position": p, "consent_at": None, "sent_at": None, "reply": None, "reply_at": None}
                       for p in (1, 2, 3)]}
            for i in range(10)
        ],
    }


def send(p, chain, position, at="15:00", reply=None):
    step = p["chains"][chain - 1]["steps"][position - 1]
    step.update(consent_at=T.format(at), sent_at=T.format(at))
    if reply is not None:
        step.update(reply=reply, reply_at=T.format(at))


@pytest.fixture()
def mixed():
    p = progress()
    for position in (1, 2, 3):
        send(p, 1, position, reply=FAKE)
    send(p, 2, 1, reply="fake two")
    send(p, 2, 2, at="15:00")
    send(p, 3, 1, reply="fake three")
    p["chains"][2].update(stopped_at=T.format("17:00"), stop_reason="No reply")
    send(p, 4, 1, at="17:30")
    return p


def save(folder, p):
    path = folder / "file.json"
    path.write_text(json.dumps(p), encoding="utf-8")
    return path


def read(path):
    with path.open(encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def test_status(mixed):
    text = chains.status(mixed, now=datetime.fromisoformat(T.format("18:00")))
    assert "Finished 1 | Waiting for reply 2 (oldest: P05, 3 hours) | Ready to send 0 | Not started 6 | Stopped 1" in text
    assert "| 3 | C03 | 1 of 3 | Stopped at P08: No reply |" in text
    assert "fake" not in text


def test_notes_keep_replies_exactly_and_hide_even_complaints(tmp_path, mixed):
    (tmp_path / "held_out").mkdir()
    assert chains.write_notes(mixed, tmp_path, names={}) == [4, 1]
    odd, even = read(tmp_path / "notes.csv"), read(tmp_path / "held_out" / "notes.csv")
    assert odd[0]["text"] == FAKE
    assert (odd[0]["note_id"], odd[0]["group"], odd[0]["model_or_mode"], odd[0]["handoff"]) == ("people-C01-r1-h1", "people", "P01", "1")
    assert {r["complaint_id"] for r in odd} == {"C01", "C03"}  # the stopped chain keeps its finished note
    assert {r["complaint_id"] for r in even} == {"C02"}


def test_running_twice_makes_no_copies_and_keeps_other_groups(tmp_path, mixed):
    (tmp_path / "held_out").mkdir()
    chains.write_notes(mixed, tmp_path, names={})
    with (tmp_path / "notes.csv").open("a", encoding="utf-8", newline="") as f:
        f.write("gemini-C01-r1-h1,C01,gemini,1,1,x,x,1,0,other\n")
    chains.write_notes(mixed, tmp_path, names={})
    groups = [r["group"] for r in read(tmp_path / "notes.csv")]
    assert groups.count("people") == 4 and groups.count("gemini") == 1


@pytest.mark.parametrize("reply", ["call me 98765 43210", "mail a@b.co", "[4:15 pm, 27/12/2026] Someone: hi", "yeh Testname ne likha"])
def test_private_details_stop_the_save(tmp_path, reply):
    (tmp_path / "held_out").mkdir()
    p = progress()
    send(p, 1, 1, reply=reply)
    with pytest.raises(chains.Problem, match="P01"):
        chains.write_notes(p, tmp_path, names={"P01": "Testname"})
    assert not (tmp_path / "notes.csv").exists()


def test_complaint_numbers_are_not_mistaken_for_phone_numbers():
    p = progress()
    for i, text in enumerate(chains.complaints().values(), 1):
        send(p, i, 1, reply=text)
    assert chains.private_details(p, {}) == {}


def test_bad_files_are_refused(tmp_path, mixed):
    mixed["test"] = True
    with pytest.raises(chains.Problem, match="TEST"):
        chains.load(save(tmp_path, mixed))
    gap = progress()
    send(gap, 1, 2, reply="fake")
    with pytest.raises(chains.Problem, match="gap"):
        chains.load(save(tmp_path, gap))


def test_page_has_the_current_complaints_and_needs_no_internet():
    assert chains.PAGE_DATA.read_text(encoding="utf-8") == chains.page_data()
    page = (chains.ROOT / "research" / "tools" / "chain.html").read_text(encoding="utf-8")
    assert "http://" not in page and "https://" not in page
    for text in chains.complaints().values():
        assert text[:60] not in page  # hidden complaints stay in held_out/
