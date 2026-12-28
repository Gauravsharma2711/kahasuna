"""Score tables, scoring pages and agreement for phase R7. Rules: docs/RESEARCH_PROTOCOL.md, sections 5 to 7.

    .venv\\Scripts\\python research\\src\\score.py tables       score by code, add the AI suggestions, list invented facts
    .venv\\Scripts\\python research\\src\\score.py pages        make the data for score.html and the friend's sheet
    .venv\\Scripts\\python research\\src\\score.py save         save the newest answers from Gaurav and the friend
    .venv\\Scripts\\python research\\src\\score.py status       count scores by who gave them
    .venv\\Scripts\\python research\\src\\score.py agree        percent agreement and Cohen's kappa, when both are finished
    .venv\\Scripts\\python research\\src\\score.py settle       save the decisions from private/DISAGREEMENTS.md in settled.csv

Nothing here prints a result by group.
"""

import argparse
import hashlib
import json
import random
import re
import shutil
import sys
from collections import Counter
from datetime import date, datetime
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import scoring
from ai_notes import DATA, GROUPS, PRIVATE, ROOT, Problem, all_notes, load_complaints, read_csv, write_csv
from score_ai import ai_scores

COLUMNS = ["note_id", "fact_id", "status", "scored_by", "needs_check", "comment"]
SETTLED_COLUMNS = ["note_id", "fact_id", "first", "friend", "decision", "reason"]
CHECK_COLUMNS = ["note_id", "fact_id", "ai_status", "gaurav_status"]
INVENTED_COLUMNS = ["note_id", "type", "value", "written_as", "needs_check", "comment"]
STATUSES = ("kept", "changed", "not_found")
SEED = 2026
PAGE = ROOT / "research" / "tools" / "score.html"
LABELS = {"amount": "Amount", "promised_date": "Promised date", "reference": "Reference number", "request": "What the customer asked for"}


# --- Files split into odd (open) and even (held out) ------------------------

def is_open(row):
    return int((row.get("fact_id") or row["note_id"].split("-")[1])[1:3]) % 2 == 1


def both(data, name):
    return read_csv(data / name) + read_csv(data / "held_out" / name)


def write_both(data, name, columns, rows):
    write_csv(data / name, columns, [r for r in rows if is_open(r)])
    write_csv(data / "held_out" / name, columns, [r for r in rows if not is_open(r)])


def all_scores(data=DATA):
    return both(data, "scores.csv")


def pair(row):
    return row["note_id"], row["fact_id"]


# --- Score by code, plus the AI suggestions ---------------------------------

def make_tables(data=DATA):
    """Safe to run again: Gaurav's own scores are always kept."""
    complaints = {c["id"]: c for c in load_complaints(data)}
    mine = {pair(r): r for r in all_scores(data) if r["scored_by"] == "gaurav"}
    suggested = {pair(r): r for r in ai_scores(data)}
    rows, extra = [], []
    for name, note in sorted(all_notes(data).items(), key=lambda item: (item[1]["complaint_id"], item[0])):
        complaint = complaints[note["complaint_id"]]
        scored = {r["fact_id"]: r for r in scoring.score_note(complaint, note["text"])}
        for fact in complaint["facts"]:
            row = scored.get(fact["fact_id"])
            if row is None:
                ai = suggested.get((name, fact["fact_id"]), {"status": "", "quote": "", "problem": "not asked yet"})
                comment = "AI scored" + (f': "{ai["quote"]}"' if ai["quote"] else "")
                row = {"fact_id": fact["fact_id"], "status": ai["status"], "scored_by": "ai" if ai["status"] else "",
                       "needs_check": "no" if ai["status"] else "yes", "comment": comment if ai["status"] else f"AI gave no usable score: {ai['problem']}"}
            row = {"note_id": name, **row}
            rows.append(row if row["status"] else mine.get(pair(row), row))
        extra += [{"note_id": name, **i} for i in scoring.invented(complaint, note["text"])]
    write_both(data, "scores.csv", COLUMNS, rows)
    write_both(data, "invented.csv", INVENTED_COLUMNS, extra)
    return rows, extra


# --- Pages ------------------------------------------------------------------

def rupees(paise):
    """Indian commas, such as 1,50,000."""
    digits = str(int(paise) // 100)
    head, tail = digits[:-3], digits[-3:]
    while len(head) > 2:
        head, tail = head[:-2], head[-2:] + "," + tail
    return "₹" + (head + "," if head else "") + tail


def day(iso):
    d = date.fromisoformat(iso)
    return f"{d.day} {d:%B %Y}"


def question(complaint, fact, note):
    kind = fact["type"] if fact["must_keep"] else "other"
    label = LABELS.get(kind) or fact["type"].replace("_", " ").capitalize()
    also = ""
    if kind == "amount":
        also = ", ".join(rupees(a) for a in sorted(scoring.others(complaint, kind), key=int))
    elif kind == "promised_date":
        also = ", ".join(day(d) for d in sorted(scoring.others(complaint, kind)))
    return {"kind": kind, "label": label, "original": fact["quote"], "also": also, "complaint": complaint["id"], "note": note["text"]}


def pick_sixty(data=DATA):
    """Ten notes from each group, with random seed 2026."""
    chance, notes = random.Random(SEED), all_notes(data)
    return [n for g in GROUPS for n in chance.sample(sorted(k for k, v in notes.items() if v["group"] == g), 10)]


def shuffled(items, name):
    items = sorted(items)
    random.Random(f"{SEED}-{name}").shuffle(items)
    return items


def make_page(who, parts, data):
    complaints, notes = {c["id"]: c for c in load_complaints(data)}, all_notes(data)
    facts = {f["fact_id"]: f for c in complaints.values() for f in c["facts"]}
    key, page_parts = {}, []
    for name, pairs in parts:
        questions = []
        for note_name, fact_id in pairs:
            code = f"Q{len(key) + 1:04d}"
            key[code] = [note_name, fact_id]
            questions.append({"id": code, **question(complaints[fact_id[:3]], facts[fact_id], notes[note_name])})
        page_parts.append({"name": name, "questions": questions})
    page = {"who": who, "complaints": {c: v["text"] for c, v in complaints.items()}, "parts": page_parts}
    page["set"] = hashlib.sha256(json.dumps([page, key], ensure_ascii=False, sort_keys=True).encode()).hexdigest()[:12]
    return page, key


def build_pages(data=DATA, private=PRIVATE):
    if any((data / n).exists() for n in ("second_scorer.csv", "ai_check.csv")):
        raise Problem("Answers are already saved, so the pages cannot be made again.")
    rows = all_scores(data)
    must = {f["fact_id"]: f["type"] for c in load_complaints(data) for f in c["facts"] if f["must_keep"]}
    requests = [pair(r) for r in rows if must.get(r["fact_id"]) == "request"]
    unsure = [pair(r) for r in rows if must.get(r["fact_id"], "request") != "request" and not r["status"]]
    by_ai = sorted(pair(r) for r in rows if r["scored_by"] == "ai")
    sample = random.Random(SEED).sample(by_ai, round(len(by_ai) / 10))
    gaurav, key = make_page("gaurav", [("Requests", shuffled(requests, "requests")), ("Code was not sure", shuffled(unsure, "unsure")),
                                       ("Check of AI scored facts", shuffled(sample, "sample"))], data)
    order = {"amount": 0, "promised_date": 1, "reference": 2, "request": 3}
    notes = all_notes(data)
    friend_pairs = [(n, f) for n in shuffled(pick_sixty(data), "friend")
                    for f in sorted((f for f in must if f[:3] == notes[n]["complaint_id"]), key=lambda f: order[must[f]])]
    friend, friend_key = make_page("friend", [("All notes", friend_pairs)], data)
    # Safe inside a script tag
    script = lambda page: "window.SCORE_DATA = " + json.dumps(page, ensure_ascii=False, indent=1).replace("</", "<\\/") + ";\n"
    (private / "score_page_data.js").write_text(script(gaurav), encoding="utf-8", newline="\n")
    (private / "friend_page.json").write_text(json.dumps(friend, ensure_ascii=False), encoding="utf-8", newline="\n")
    (private / "score_key.json").write_text(json.dumps({"gaurav": key, "friend": friend_key}, indent=1), encoding="utf-8", newline="\n")
    tag = '<script src="../../private/score_page_data.js"></script>'
    html = PAGE.read_text(encoding="utf-8")
    if html.count(tag) != 1:
        raise Problem("score.html does not have the line that loads the data.")
    (private / "kahasuna-friend-sheet.html").write_text(html.replace(tag, f"<script>\n{script(friend)}</script>"), encoding="utf-8", newline="\n")
    return gaurav, friend


def read_page(private, who):
    if who == "friend":
        return json.loads((private / "friend_page.json").read_text(encoding="utf-8"))
    text = (private / "score_page_data.js").read_text(encoding="utf-8")
    return json.loads(text[text.index("{"):text.rindex(";")])


def read_key(private):
    return json.loads((private / "score_key.json").read_text(encoding="utf-8"))


# --- Answers ----------------------------------------------------------------

def save_answers(file, data=DATA, private=PRIVATE):
    """Add answers. A saved answer is never replaced and a missing one stays empty."""
    if file.get("format") != "kahasuna-scores" or file.get("version") != 1 or file.get("who") not in ("gaurav", "friend"):
        raise Problem("This is not a Kahasuna score file.")
    if file.get("test"):
        raise Problem("This is a TEST file with fake scores. It cannot become research data.")
    who, key = file["who"], read_key(private)[file["who"]]
    if file["set"] != read_page(private, who)["set"] or set(file["answers"]) - set(key):
        raise Problem("This file belongs to a different version of the page.")
    given = {tuple(key[q]): a["status"] for q, a in file["answers"].items()}
    if set(given.values()) - set(STATUSES):
        raise Problem("The file has an answer that is not kept, changed or not_found.")

    ai = {pair(r): r["status"] for r in all_scores(data) if r["scored_by"] == "ai"}
    rows = {pair(r): r for r in all_scores(data)}
    if who == "friend":
        old = {pair(r): r["status"] for r in both(data, "second_scorer.csv")}
    else:
        old = {k: r["status"] for k, r in rows.items() if r["scored_by"] == "gaurav"}
        old |= {pair(r): r["gaurav_status"] for r in both(data, "ai_check.csv")}
    if any(k not in given or given[k] != s for k, s in old.items()):
        raise Problem("Nothing was saved. Some saved answers are different or missing in this file, and saved answers are never replaced.")

    if who == "friend":
        write_both(data, "second_scorer.csv", COLUMNS, [
            {"note_id": n, "fact_id": f, "status": s, "scored_by": "friend", "needs_check": "no", "comment": ""} for (n, f), s in given.items()])
    else:
        for k, status in given.items():
            if k not in ai:
                rows[k] = {**rows[k], "status": status, "scored_by": "gaurav", "needs_check": "no"}
        write_both(data, "scores.csv", COLUMNS, list(rows.values()))
        checked = [{"note_id": k[0], "fact_id": k[1], "ai_status": ai[k], "gaurav_status": s} for k, s in given.items() if k in ai]
        write_both(data, "ai_check.csv", CHECK_COLUMNS, checked)
    return len(given) - len(old), len(given), len(key)


def newest(who, folders=(PRIVATE, Path.home() / "Downloads")):
    found = [f for d in folders if d.is_dir() for f in d.glob(f"kahasuna-scores-{who}-*.json") if "TEST" not in f.name]
    return max(found, key=lambda f: datetime.fromisoformat(json.loads(f.read_text(encoding="utf-8"))["saved_at"]), default=None)


# --- Agreement --------------------------------------------------------------

def agree(pairs):
    """Percent agreement and Cohen's kappa. Kappa has no value when only one status was used."""
    total, same = len(pairs), sum(a == b for a, b in pairs)
    first, second = Counter(a for a, _ in pairs), Counter(b for _, b in pairs)
    chance = sum(first[s] * second[s] for s in first) / total**2
    kappa = None if chance == 1 else round((same / total - chance) / (1 - chance), 3)
    return {"pairs": total, "same": same, "percent": round(100 * same / total, 1), "kappa": kappa}


def agreement(data=DATA):
    kinds = {f["fact_id"]: f["type"] for c in load_complaints(data) for f in c["facts"] if f["must_keep"]}
    first = {pair(r): r for r in all_scores(data) if r["fact_id"] in kinds}
    missing = sum(not r["status"] for r in first.values())
    if missing:
        raise Problem(f"Gaurav's scoring is not finished: {missing} must-keep scores are empty.")
    second = {pair(r): r["status"] for r in both(data, "second_scorer.csv")}
    if len(second) != 240:
        raise Problem(f"The friend's scoring is not finished: {len(second)} of 240 answers are saved.")
    pairs = {k: (first[k]["status"], s) for k, s in second.items()}
    result = {"all": agree(list(pairs.values())),
              "by_fact": {t: agree([p for k, p in pairs.items() if kinds[k[1]] == t]) for t in LABELS}}
    result["disagreements"] = [{"note_id": k[0], "fact_id": k[1], "fact": kinds[k[1]], "first": a, "first_scored_by": first[k]["scored_by"], "friend": b}
                               for k, (a, b) in pairs.items() if a != b]
    return result


def settle(text, data=DATA, private=PRIVATE):
    """Save what the two scorers decided. The original scores and the agreement numbers are not touched."""
    key = read_key(private)["friend"]
    open_cases = {(r["note_id"], r["fact_id"]): r for r in agreement(data)["disagreements"]}
    rows = []
    for part in re.split(r"(?m)^## ", text)[1:]:
        code = re.match(r"\d+\. (Q\d{4})", part)[1]
        said = re.search(r"(?ms)^- Decision:(.*?)^- Reason:(.*)", part)
        words, reason = (" ".join(w.split()) for w in said.groups())
        found = [s for s, w in (("kept", r"\bkept\b"), ("changed", r"\bchanged\b"), ("not_found", r"\bnot found\b")) if re.search(w, words, re.I)]
        if len(found) != 1 or not reason:
            raise Problem(f"{code} needs one clear decision and a reason.")
        case = open_cases.pop(tuple(key[code]), None)
        if case is None:
            raise Problem(f"{code} is not an open disagreement.")
        rows.append({"note_id": case["note_id"], "fact_id": case["fact_id"], "first": case["first"], "friend": case["friend"],
                     "decision": found[0], "reason": reason})
    if open_cases:
        raise Problem(f"{len(open_cases)} disagreements have no decision yet.")
    old = both(data, "settled.csv")
    if old and sorted(old, key=pair) != sorted(rows, key=pair):
        raise Problem("Different decisions are already saved. They are never replaced.")
    write_both(data, "settled.csv", SETTLED_COLUMNS, rows)
    return rows


def status(data=DATA):
    rows = all_scores(data)
    count = Counter(r["scored_by"] or "empty" for r in rows)
    must = {f["fact_id"] for c in load_complaints(data) for f in c["facts"] if f["must_keep"]}
    empty = sum(not r["status"] for r in rows if r["fact_id"] in must)
    return "\n".join([
        "| Scored by | Scores |", "| --- | --- |", f"| Code | {count['code']} |", f"| Gaurav | {count['gaurav']} |",
        f"| AI (six other facts) | {count['ai']} |", f"| Still empty: must-keep facts | {empty} |",
        f"| Still empty: other facts | {count['empty'] - empty} |", f"| All facts | {len(rows)} |",
        f"| Friend's second scores | {len(both(data, 'second_scorer.csv'))} |", f"| AI scores checked by Gaurav | {len(both(data, 'ai_check.csv'))} |"])


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser()
    parser.add_argument("command", choices=["tables", "pages", "save", "status", "agree", "settle"])
    command = parser.parse_args().command
    try:
        if command == "tables":
            _, extra = make_tables()
            print(status())
            print(f"Possible invented facts: {len(extra)}, of which {sum(e['needs_check'] == 'yes' for e in extra)} have no currency sign.")
        elif command == "pages":
            for page in build_pages():
                print(page["who"], {p["name"]: len(p["questions"]) for p in page["parts"]})
        elif command == "save":
            for who in ("gaurav", "friend"):
                path = newest(who)
                if path is None:
                    print(f"{who}: no file yet")
                    continue
                new, total, needed = save_answers(json.loads(path.read_text(encoding="utf-8")))
                if path.parent != PRIVATE:
                    shutil.copy2(path, PRIVATE / path.name)  # the original answers, kept as they came
                print(f"{who}: {path.name}, added {new}, {total} of {needed} answered")
            print(status())
        elif command == "agree":
            result = agreement()
            wrong = result.pop("disagreements")
            (ROOT / "research" / "output" / "agreement.json").write_text(json.dumps(result, indent=2) + "\n", encoding="utf-8", newline="\n")
            code = {tuple(v): k for k, v in read_key(PRIVATE)["friend"].items()}  # a note ID would show the group
            wrong = sorted(({"question": code[pair(r)], **{k: v for k, v in r.items() if k != "note_id"}} for r in wrong), key=lambda r: (r["fact_id"], r["question"]))
            write_csv(PRIVATE / "disagreements.csv", ["question", "fact_id", "fact", "first", "first_scored_by", "friend"], wrong)
            print(json.dumps(result, indent=2))
            print(f"{len(wrong)} disagreements are listed in private/disagreements.csv.")
        elif command == "settle":
            rows = settle((PRIVATE / "DISAGREEMENTS.md").read_text(encoding="utf-8"))
            print(f"Saved {len(rows)} decisions:", dict(Counter(r["decision"] for r in rows)))
            print("Different from Gaurav's first score:", sum(r["decision"] != r["first"] for r in rows))
        else:
            print(status())
        return 0
    except Problem as problem:
        print(problem)
        return 1


if __name__ == "__main__":
    sys.exit(main())
