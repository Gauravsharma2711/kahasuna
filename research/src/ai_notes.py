"""AI handoffs for phase R5, following docs/RESEARCH_PROTOCOL.md, sections 3 to 5.

    .venv\\Scripts\\python research\\src\\ai_notes.py gemini       run or continue the 180 Gemini notes
    .venv\\Scripts\\python research\\src\\ai_notes.py paste        save the notes pasted into paste.html
    .venv\\Scripts\\python research\\src\\ai_notes.py status       count the saved notes in each group

Answers are saved exactly as given. Nothing is rerun because of how a result looks.
Messages never print a note or the key.
"""

import argparse
import csv
import json
import os
import sys
import time
import urllib.error
import urllib.request
from datetime import datetime
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from chains import COLUMNS, DATA, PRIVATE, ROOT, Problem

MODEL = "gemini-3.5-flash-lite"  # fixed by the protocol, so .env cannot change it
URL = f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent"
SECONDS_BETWEEN = 4.5  # the free limit is 15 requests a minute
WAIT_BEFORE_RETRY = 30
PROMPT = "Write a handover note for the next support agent. Maximum 60 words.\n\n{text}"
FACT_LIST = "\n\nKeep these four facts exactly as written:\n- {amount}\n- {promised_date}\n- {reference}\n- {request}"
GROUPS = {"irys": 30, "chatgpt": 30, "claude": 30, "gemini": 90, "gemini_list": 90, "people": 30}
PASTE_GROUPS = ("irys", "chatgpt", "claude")


def load_complaints(data=DATA):
    files = (data / "complaints.json", data / "held_out" / "complaints.json")
    return sorted((c for f in files for c in json.loads(f.read_text(encoding="utf-8"))), key=lambda c: c["id"])


def build_prompt(group, complaint, previous):
    prompt = PROMPT.replace("{text}", previous)
    if group == "gemini_list":
        prompt += FACT_LIST.format(**{f["type"]: f["quote"] for f in complaint["facts"] if f["must_keep"]})
    return prompt


def note_id(group, complaint_id, run, handoff):
    return f"{group}-{complaint_id}-r{run}-h{handoff}"


def make_row(group, complaint_id, run, handoff, when, mode, retry, text):
    return {"note_id": note_id(group, complaint_id, run, handoff), "complaint_id": complaint_id, "group": group,
            "run": str(run), "handoff": str(handoff), "date_time": when, "model_or_mode": mode,
            "word_count": str(len(text.split())), "retry": str(retry), "text": text}


def notes_path(complaint_id, data):
    """Notes on hidden (even) complaints stay in held_out/."""
    return data / "notes.csv" if int(complaint_id[1:]) % 2 else data / "held_out" / "notes.csv"


def read_csv(path):
    if not path.exists():
        return []
    with path.open(encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def write_csv(path, columns, rows):
    temporary = path.with_suffix(".tmp")
    with temporary.open("w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, columns, lineterminator="\n")
        writer.writeheader()
        writer.writerows(rows)
    temporary.replace(path)


def all_notes(data=DATA):
    return {r["note_id"]: r for p in (data / "notes.csv", data / "held_out" / "notes.csv") for r in read_csv(p)}


def add_note(row, data=DATA):
    path = notes_path(row["complaint_id"], data)
    rows = read_csv(path)
    if any(r["note_id"] == row["note_id"] for r in rows):
        raise Problem(f"{row['note_id']} is already saved. Notes are never replaced.")
    write_csv(path, COLUMNS, rows + [row])


def timestamp():
    return datetime.now().astimezone().isoformat(timespec="seconds")


# --- Gemini ---------------------------------------------------------------

def read_key():
    if os.environ.get("GEMINI_API_KEY"):
        return os.environ["GEMINI_API_KEY"]
    for name in (".env.local", ".env"):
        path = ROOT / name
        for line in path.read_text(encoding="utf-8-sig").splitlines() if path.exists() else []:
            if line.startswith("GEMINI_API_KEY=") and line.split("=", 1)[1].strip():
                return line.split("=", 1)[1].strip().strip("\"'")
    raise Problem("No Gemini key found. Put it after GEMINI_API_KEY= in .env.local.")


class Temporary(Exception):
    """A technical error or an empty answer. The protocol allows one more try."""


def ask_gemini(prompt, key):
    """One new request with no memory and default settings. Returns the text and the model name."""
    body = json.dumps({"contents": [{"role": "user", "parts": [{"text": prompt}]}]}).encode()
    request = urllib.request.Request(URL, body, {"Content-Type": "application/json", "x-goog-api-key": key})
    try:
        with urllib.request.urlopen(request, timeout=90) as response:
            answer = json.load(response)
    except urllib.error.HTTPError as error:
        if error.code in (408, 429) or error.code >= 500:
            raise Temporary(f"HTTP {error.code}") from None
        raise Problem(f"Gemini refused the request (HTTP {error.code}). Check the key and the model name.") from None
    except (urllib.error.URLError, TimeoutError, ConnectionError, json.JSONDecodeError) as error:
        raise Temporary(type(error).__name__) from None
    candidate = (answer.get("candidates") or [{}])[0]
    parts = candidate.get("content", {}).get("parts", [])
    text = "".join(p.get("text", "") for p in parts if not p.get("thought"))
    if not text.strip():
        raise Temporary(f"empty answer ({candidate.get('finishReason', 'no reason given')})")
    return text, answer.get("modelVersion", MODEL)


def run_gemini(ask, data=DATA, sleep=time.sleep, clock=time.monotonic, say=print):
    """Fill in every missing Gemini note. Safe to stop and start again."""
    errors_file = data / "gemini_errors.csv"
    done, last = all_notes(data), None
    plan = [(run, c, group) for run in (1, 2, 3) for c in load_complaints(data) for group in ("gemini", "gemini_list")]
    count = sum(k.startswith("gemini") for k in done)
    for run, complaint, group in plan:
        previous = complaint["text"]
        for handoff in (1, 2, 3):
            name = note_id(group, complaint["id"], run, handoff)
            if name in done:
                previous = done[name]["text"]
                continue
            prompt = build_prompt(group, complaint, previous)
            for attempt in (1, 2):
                if last is not None:
                    sleep(max(0, SECONDS_BETWEEN - (clock() - last)))
                last = clock()
                try:
                    text, model = ask(prompt)
                    break
                except Temporary as error:
                    errors = read_csv(errors_file) + [{"note_id": name, "date_time": timestamp(), "problem": str(error)}]
                    write_csv(errors_file, ["note_id", "date_time", "problem"], errors)
                    say(f"{name}: {error}")
                    if attempt == 2:
                        raise Problem(f"{name} failed twice, so I stopped. {count} of 180 are saved. Run the same command later to continue.") from None
                    sleep(WAIT_BEFORE_RETRY)
            retry = sum(e["note_id"] == name for e in read_csv(errors_file))
            row = make_row(group, complaint["id"], run, handoff, timestamp(), model, retry, text)
            add_note(row, data)
            done[name], previous, count = row, text, count + 1
            if count % 20 == 0:
                say(f"{count} of 180 saved")
    return count


# --- Pasted notes ---------------------------------------------------------

def newest_paste():
    folders = (PRIVATE, Path.home() / "Downloads")
    found = [f for d in folders if d.is_dir() for f in d.glob("kahasuna-paste-*.json") if "TEST" not in f.name]
    if not found:
        raise Problem("No paste file found. Press 'Download my progress' on the page first.")
    return max(found, key=lambda f: datetime.fromisoformat(json.loads(f.read_text(encoding="utf-8"))["saved_at"]))


def paste_rows(progress):
    if progress.get("format") != "kahasuna-paste" or progress.get("version") != 1:
        raise Problem("This is not a Kahasuna paste file.")
    if progress.get("test"):
        raise Problem("This is a TEST file with fake notes. It cannot become research data.")
    notes, rows = dict(progress["notes"]), []
    for group in PASTE_GROUPS:
        for number in range(1, 11):
            cid, gap = f"C{number:02d}", False
            for handoff in (1, 2, 3):
                note = notes.pop(note_id(group, cid, 1, handoff), None)
                if note is None:
                    gap = True
                    continue
                if gap or not note["text"].strip() or not note["mode"].strip():
                    raise Problem(f"{group} {cid} handoff {handoff} has no text, no model name, or comes after a gap.")
                rows.append(make_row(group, cid, 1, handoff, note["saved_at"], note["mode"].strip(), int(bool(note["retry"])), note["text"]))
    if notes:
        raise Problem("The file has notes that are not in the plan.")
    return rows


def save_paste(progress, data=DATA):
    """Add the new notes. A saved note that differs from the file is reported, never replaced."""
    rows, done = paste_rows(progress), all_notes(data)
    clash = [r["note_id"] for r in rows if r["note_id"] in done and done[r["note_id"]]["text"] != r["text"]]
    if clash:
        raise Problem("Nothing was saved. These notes changed after they were saved: " + ", ".join(clash))
    new = [r for r in rows if r["note_id"] not in done]
    for row in new:
        add_note(row, data)
    return len(new), len(rows)


def status(data=DATA):
    notes = all_notes(data).values()
    lines = ["| Group | Saved | Needed | Longer than 60 words | Tried again |", "| --- | --- | --- | --- | --- |"]
    for group, needed in GROUPS.items():
        mine = [r for r in notes if r["group"] == group]
        long = "no limit" if group == "people" else sum(int(r["word_count"]) > 60 for r in mine)
        lines.append(f"| {group} | {len(mine)} | {needed} | {long} | {sum(int(r['retry']) > 0 for r in mine)} |")
    return "\n".join(lines + [f"Total {len(notes)} of {sum(GROUPS.values())}"])


def main():
    sys.stdout.reconfigure(encoding="utf-8", line_buffering=True)
    parser = argparse.ArgumentParser()
    parser.add_argument("command", choices=["gemini", "paste", "status"])
    parser.add_argument("file", nargs="?")
    args = parser.parse_args()
    try:
        if args.command == "gemini":
            key = read_key()
            print(f"Done: {run_gemini(lambda prompt: ask_gemini(prompt, key))} of 180 Gemini notes saved.")
        elif args.command == "paste":
            path = Path(args.file) if args.file else newest_paste()
            new, total = save_paste(json.loads(path.read_text(encoding="utf-8")))
            print(f"File: {path.name}. Added {new} new notes. The file holds {total} of 90.")
        else:
            print(status())
        return 0
    except Problem as problem:
        print(problem)
        return 1


if __name__ == "__main__":
    sys.exit(main())
