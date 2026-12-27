"""WhatsApp chains: progress table and notes.csv rows.

    .venv\\Scripts\\python research\\src\\chains.py status        show the progress table
    .venv\\Scripts\\python research\\src\\chains.py notes         write the replies to notes.csv
    .venv\\Scripts\\python research\\src\\chains.py build         remake the complaint file for chain.html

Both status and notes use the newest progress file in private/ or Downloads, unless you name one.
Replies are saved exactly as typed. Messages here never print a reply.
"""

import argparse
import csv
import json
import re
import sys
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / "research" / "data"
PRIVATE = ROOT / "private"
PAGE_DATA = DATA / "held_out" / "chain_complaints.js"
COLUMNS = ["note_id", "complaint_id", "group", "run", "handoff", "date_time", "model_or_mode", "word_count", "retry", "text"]
PRIVATE_PATTERNS = {
    "a phone number": r"(?:\+?91[\s-]?)?\b[6-9]\d{4}[\s-]?\d{5}\b",
    "an email address": r"\S+@\S+\.\S+",
    "a copied WhatsApp name and time": r"(?m)^\s*\[[^\]\n]*\d{1,2}:\d{2}[^\]\n]*\]\s[^\n:]+:",
}


class Problem(Exception):
    pass


def complaints():
    files = (DATA / "complaints.json", DATA / "held_out" / "complaints.json")
    items = [c for f in files for c in json.loads(f.read_text(encoding="utf-8"))]
    return {c["id"]: c["text"] for c in sorted(items, key=lambda c: c["id"])}


def page_data():
    return "window.CHAIN_COMPLAINTS = " + json.dumps(complaints(), ensure_ascii=False, indent=2) + ";\n"


def newest():
    folders = (PRIVATE, Path.home() / "Downloads")
    found = [f for d in folders if d.is_dir() for f in d.glob("kahasuna-chains-*.json") if "TEST" not in f.name]
    if not found:
        raise Problem("No progress file found. Press 'Download my progress' on the page first.")
    return max(found, key=lambda f: datetime.fromisoformat(json.loads(f.read_text(encoding="utf-8"))["saved_at"]))


def load(path, allow_test=False):
    progress = json.loads(Path(path).read_text(encoding="utf-8"))
    if progress.get("format") != "kahasuna-chains" or progress.get("version") != 1:
        raise Problem("This is not a Kahasuna progress file.")
    if progress.get("test") and not allow_test:
        raise Problem("This is a TEST file with fake replies. It cannot become research data.")
    if len(progress["chains"]) != 10:
        raise Problem("The file does not have 10 chains.")
    for i, chain in enumerate(progress["chains"]):
        codes = [f"P{3 * i + p:02d}" for p in (1, 2, 3)]
        if chain["complaint_id"] != f"C{i + 1:02d}" or [s["code"] for s in chain["steps"]] != codes:
            raise Problem(f"Chain {i + 1} does not match the sending plan.")
        done = [s["reply"] is not None for s in chain["steps"]]
        if done != sorted(done, reverse=True):
            raise Problem(f"Chain {i + 1} has a reply after a gap.")
        for step in chain["steps"]:
            if step["reply"] is not None and not (step["reply"].strip() and step["consent_at"] and step["sent_at"] and step["reply_at"]):
                raise Problem(f"{step['code']} has a reply without words, a YES or a time.")
    return progress


def current(chain):
    return next((s for s in chain["steps"] if s["reply"] is None), None)


def stage(chain):
    step = current(chain)
    if chain["stopped_at"]:
        return "stopped"
    if step is None:
        return "finished"
    if step["sent_at"]:
        return "waiting"
    return "not started" if step["position"] == 1 else "ready to send"


def age(iso, now):
    minutes = max(0, round((now - datetime.fromisoformat(iso)).total_seconds() / 60))
    number, unit = (minutes, "minute") if minutes < 60 else (minutes // 60, "hour")
    return f"{number} {unit}{'' if number == 1 else 's'}"


def status(progress, now=None):
    now = now or datetime.now(timezone.utc)
    chains = progress["chains"]
    count = lambda name: sum(stage(c) == name for c in chains)
    waiting = sorted((current(c) for c in chains if stage(c) == "waiting"), key=lambda s: datetime.fromisoformat(s["sent_at"]))
    oldest = f" (oldest: {waiting[0]['code']}, {age(waiting[0]['sent_at'], now)})" if waiting else ""
    lines = [
        "CHAIN STATUS",
        f"Finished {count('finished')} | Waiting for reply {len(waiting)}{oldest} | Ready to send {count('ready to send')}"
        f" | Not started {count('not started')} | Stopped {count('stopped')}",
        "",
        "| Chain | Complaint | Replies | Now |",
        "| --- | --- | --- | --- |",
    ]
    for c in chains:
        step, name = current(c), stage(c)
        detail = {
            "finished": lambda: "Finished",
            "stopped": lambda: f"Stopped at {step['code']}: {c['stop_reason']}",
            "waiting": lambda: f"Waiting for {step['code']}, {age(step['sent_at'], now)}",
            "ready to send": lambda: f"Ready to send to {step['code']}",
            "not started": lambda: "Not started",
        }[name]()
        lines.append(f"| {c['chain']} | {c['complaint_id']} | {sum(s['reply'] is not None for s in c['steps'])} of 3 | {detail} |")
    return "\n".join(lines)


def player_names():
    """Names from private/players.csv, used only to stop them reaching a public file."""
    path = PRIVATE / "players.csv"
    if not path.exists():
        return {}
    with path.open(encoding="utf-8-sig", newline="") as f:
        return {r["code"].strip(): r["name"].strip() for r in csv.DictReader(f) if (r.get("name") or "").strip()}


def private_details(progress, names):
    """Player codes whose reply may hold a private detail, with the kind of detail."""
    found = {}
    for chain in progress["chains"]:
        for step in chain["steps"]:
            if step["reply"] is None:
                continue
            kinds = [kind for kind, pattern in PRIVATE_PATTERNS.items() if re.search(pattern, step["reply"])]
            words = {w.lower() for name in names.values() for w in name.split() if len(w) > 2}
            if any(re.search(rf"(?<!\w){re.escape(w)}(?!\w)", step["reply"].lower()) for w in words):
                kinds.append("a name from private/players.csv")
            if kinds:
                found[step["code"]] = " and ".join(kinds)
    return found


def rows(progress):
    return [
        {
            "note_id": f"people-{c['complaint_id']}-r1-h{s['position']}",
            "complaint_id": c["complaint_id"],
            "group": "people",
            "run": "1",
            "handoff": str(s["position"]),
            "date_time": s["reply_at"],
            "model_or_mode": s["code"],
            "word_count": str(len(s["reply"].split())),
            "retry": "0",
            "text": s["reply"],
        }
        for c in progress["chains"] for s in c["steps"] if s["reply"] is not None
    ]


def write_notes(progress, data=DATA, names=None, checked=()):
    """Replace the 'people' rows. Notes on hidden (even) complaints stay in held_out/."""
    found = private_details(progress, player_names() if names is None else names)
    blocked = {code: why for code, why in found.items() if code not in checked}
    if blocked:
        raise Problem("Nothing was saved. Look at these replies first:\n" + "\n".join(f"- {c} may contain {why}" for c, why in blocked.items()))
    totals = []
    for path, wanted in ((data / "notes.csv", 1), (data / "held_out" / "notes.csv", 0)):
        new = [r for r in rows(progress) if int(r["complaint_id"][1:]) % 2 == wanted]
        kept = []
        if path.exists():
            with path.open(encoding="utf-8", newline="") as f:
                kept = [r for r in csv.DictReader(f) if r["group"] != "people"]
        temporary = path.with_suffix(".tmp")
        with temporary.open("w", encoding="utf-8", newline="") as f:
            writer = csv.DictWriter(f, COLUMNS, lineterminator="\n")
            writer.writeheader()
            writer.writerows(kept + new)
        temporary.replace(path)
        totals.append(len(new))
    return totals


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser()
    parser.add_argument("command", choices=["status", "notes", "build"])
    parser.add_argument("file", nargs="?")
    parser.add_argument("--checked", nargs="*", default=[], help="codes whose reply Gaurav has looked at and cleared")
    args = parser.parse_args()
    try:
        if args.command == "build":
            PAGE_DATA.write_text(page_data(), encoding="utf-8", newline="\n")
            print("Remade the complaint file for chain.html.")
            return 0
        path = Path(args.file) if args.file else newest()
        progress = load(path, allow_test=args.command == "status")
        print(f"File: {path.name}, saved {progress['saved_at']}")
        if args.command == "status":
            print(status(progress))
        else:
            odd, even = write_notes(progress, checked=args.checked)
            print(f"Saved {odd + even} people notes: {odd} in notes.csv and {even} in held_out/notes.csv.")
        return 0
    except Problem as problem:
        print(problem)
        return 1


if __name__ == "__main__":
    sys.exit(main())
