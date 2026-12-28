"""The follow-up test in research/FOLLOWUP_PLAN.md: 20 new complaints, three prompts, Gemini only, scored by code.

    .venv\\Scripts\\python research\\src\\followup.py check      check the 20 complaints
    .venv\\Scripts\\python research\\src\\followup.py run        make or continue the 360 notes
    .venv\\Scripts\\python research\\src\\followup.py results    score them and write research/output/followup.json
"""

import json
import re
import sys
import time
from collections import Counter
from pathlib import Path
from statistics import median

sys.path.insert(0, str(Path(__file__).resolve().parent))
from ai_notes import DATA, PROMPT, ROOT, SECONDS_BETWEEN, WAIT_BEFORE_RETRY, Temporary, ask_gemini, make_row, note_id, read_csv, read_key, timestamp, write_csv
from chains import COLUMNS, Problem
from findings import compare, pick, share
from scoring import _amounts, amounts, dates, invented, references, score_amount, score_date, score_reference
from stats import holm

FOLDER = DATA / "followup"
OUTPUT = ROOT / "research" / "output" / "followup.json"
ARMS, RUNS = ("plain", "reminder", "original"), (1, 2)
SCORED = ("amount", "other_amount", "promised_date", "other_date", "reference")
FIRST_LINE = PROMPT.split("\n")[0]
REMINDER = " Keep every amount, date, reference number and request."
NEEDED = 20 * len(ARMS) * len(RUNS) * 3


def load_complaints(folder=FOLDER):
    return json.loads((folder / "complaints.json").read_text(encoding="utf-8"))


def value(complaint, kind):
    return next(f["normalized"] for f in complaint["facts"] if f["type"] == kind)


def place(complaint, kind):
    return complaint["text"].find(next(f["quote"] for f in complaint["facts"] if f["type"] == kind))


def before(complaint, first, second):
    return place(complaint, first) < place(complaint, second)


def check(complaints):
    problems = []
    for c in complaints:
        text, facts = c["text"], c["facts"]
        if not 150 <= len(text.split()) <= 170:
            problems.append(f"{c['id']}: {len(text.split())} words")
        if sorted(f["type"] for f in facts) != sorted((*SCORED, "request")):
            problems.append(f"{c['id']}: wrong set of facts")
        if any(text.count(f["quote"]) != 1 for f in facts):
            problems.append(f"{c['id']}: a fact does not appear exactly once")
        found = {"amounts": ([v for v, _ in _amounts(text)], {value(c, "amount"), value(c, "other_amount")}),
                 "dates": (dates(text), {value(c, "promised_date"), value(c, "other_date")}), "references": (references(text), {value(c, "reference")})}
        problems += [f"{c['id']}: {name} do not match the facts" for name, (seen, wanted) in found.items() if sorted(seen) != sorted(wanted)]
    if [c["id"] for c in complaints] != [f"F{i:02d}" for i in range(1, 21)] or Counter(c["language"] for c in complaints) != {"English": 10, "Hinglish": 10}:
        problems.append("the 20 complaints are not 10 English and 10 Hinglish")
    orders = Counter((before(c, "promised_date", "amount"), before(c, "promised_date", "other_date")) for c in complaints)
    if sorted(orders.values()) != [5, 5, 5, 5]:
        problems.append("the order of the facts is not balanced")
    return problems


def build_prompt(arm, original, previous, handoff):
    if arm == "reminder":
        return f"{FIRST_LINE}{REMINDER}\n\n{previous}"
    if arm == "original" and handoff > 1:
        return f"{FIRST_LINE}\n\nOriginal complaint:\n{original}\n\nLast note:\n{previous}"
    return PROMPT.replace("{text}", previous)


def run(ask, folder=FOLDER, sleep=time.sleep, clock=time.monotonic, say=print):
    """Make every missing note. Safe to stop and start again. Saved notes are never replaced."""
    path, errors_file = folder / "notes.csv", folder / "errors.csv"
    rows, last = read_csv(path), None
    done = {r["note_id"]: r["text"] for r in rows}
    for number in RUNS:
        for c in load_complaints(folder):
            for arm in ARMS:
                previous = c["text"]
                for handoff in (1, 2, 3):
                    name = note_id(arm, c["id"], number, handoff)
                    if name in done:
                        previous = done[name]
                        continue
                    for attempt in (1, 2):
                        if last is not None:
                            sleep(max(0, SECONDS_BETWEEN - (clock() - last)))
                        last = clock()
                        try:
                            text, model = ask(build_prompt(arm, c["text"], previous, handoff))
                            break
                        except Temporary as error:
                            write_csv(errors_file, ["note_id", "date_time", "problem"], read_csv(errors_file) + [{"note_id": name, "date_time": timestamp(), "problem": str(error)}])
                            say(f"{name}: {error}")
                            if attempt == 2:
                                raise Problem(f"{name} failed twice, so I stopped. {len(rows)} of {NEEDED} are saved. Run again later to continue.") from None
                            sleep(WAIT_BEFORE_RETRY)
                    retry = sum(e["note_id"] == name for e in read_csv(errors_file))
                    rows.append(make_row(arm, c["id"], number, handoff, timestamp(), model, retry, text))
                    write_csv(path, COLUMNS, rows)
                    done[name] = previous = text
                    if len(rows) % 30 == 0:
                        say(f"{len(rows)} of {NEEDED} saved")
    return len(rows)


def score(complaint, text):
    """The status of the five facts, by the main test's rules."""
    other = lambda read, kind: set(read(complaint["text"])) - {value(complaint, kind)}
    out = {}
    for kind in SCORED:
        if kind == "reference":
            out[kind] = score_reference(text, value(complaint, kind))[0]
        else:
            rule, read = (score_amount, amounts) if kind.endswith("amount") else (score_date, dates)
            out[kind] = rule(text, value(complaint, kind), other(read, kind))[0]
    return out


def load(folder=FOLDER):
    complaints, notes = {c["id"]: c for c in load_complaints(folder)}, read_csv(folder / "notes.csv")
    if len(notes) != NEEDED:
        raise Problem(f"Only {len(notes)} of {NEEDED} notes are saved. The plan says to analyse nothing before all of them exist.")
    return [{"note_id": n["note_id"], "complaint_id": n["complaint_id"], "group": n["group"], "run": int(n["run"]), "handoff": int(n["handoff"]), "type": kind,
             "language": complaints[n["complaint_id"]]["language"], "words": int(n["word_count"]), "status": status,
             "date_first": before(complaints[n["complaint_id"]], "promised_date", "amount")} for n in notes for kind, status in score(complaints[n["complaint_id"]], n["text"]).items()]


def comparisons(rows):
    last = pick(rows, handoff=3)
    of = lambda arm, kind: pick(last, group=arm, type=kind)
    main = {"promised_date_minus_amount_plain": compare(of("plain", "promised_date"), of("plain", "amount")),
            "promised_date_reminder_minus_plain": compare(of("reminder", "promised_date"), of("plain", "promised_date")),
            "promised_date_original_minus_plain": compare(of("original", "promised_date"), of("plain", "promised_date"))}
    for name, p in zip(main, holm([m["p"] for m in main.values()])):
        main[name]["p_holm"] = p
    return main


def results(folder=FOLDER):
    rows, notes = load(folder), read_csv(folder / "notes.csv")
    complaints, last = {c["id"]: c for c in load_complaints(folder)}, pick(rows, handoff=3)
    of = lambda arm, kind: pick(last, group=arm, type=kind)
    short = lambda rs: {k: share(rs)[k] for k in ("kept", "facts", "percent", "range")}
    words = {a: [r["words"] for r in pick(rows, group=a, type="amount")] for a in ARMS}
    whole = lambda arm: sum(all(r["status"] == "kept" for r in pick(last, note_id=n)) for n in {r["note_id"] for r in pick(last, group=arm)})
    lenient = [{**r, "status": "kept" if r["status"] == "not_sure" else r["status"]} for r in rows]
    return {"notes": len(notes), "main_predictions": comparisons(rows),
            "promised_date_minus_other_date_plain": compare(of("plain", "promised_date"), of("plain", "other_date")),
            "kept": {a: {k: {str(h): short(pick(rows, group=a, type=k, handoff=h)) for h in (1, 2, 3)} for k in SCORED} for a in ARMS},
            "all_five_facts_after_3": {a: {"notes_with_all": whole(a), "notes": len(pick(last, group=a, type="amount"))} for a in ARMS},
            "status_after_3": {a: {k: dict(sorted(Counter(r["status"] for r in of(a, k)).items())) for k in SCORED} for a in ARMS},
            "plain_promised_date_by_order": {name: short(pick(of("plain", "promised_date"), date_first=first)) for name, first in (("before_the_amount", True), ("after_the_amount", False))},
            "plain_promised_date_by_language": {l: short(pick(of("plain", "promised_date"), language=l)) for l in ("English", "Hinglish")},
            "plain_amount_kept_when_promised_date_gone": gone(last),
            "not_sure_counted_as_kept": comparisons(lenient),
            "median_words_after_3": {a: median(r["words"] for r in of(a, "amount")) for a in ARMS},
            "notes_over_60_words": {a: {"over": sum(w > 60 for w in words[a]), "notes": len(words[a])} for a in ARMS},
            "invented": {a: {"values": sum(len(invented(complaints[n["complaint_id"]], n["text"])) for n in notes if n["group"] == a),
                             "notes_with_one": sum(bool(invented(complaints[n["complaint_id"]], n["text"])) for n in notes if n["group"] == a)} for a in ARMS},
            "retries": sum(int(n["retry"]) > 0 for n in notes),
            "counted_after_seeing_the_results": afterwards(last, notes, complaints)}


KEY = ("amount", "promised_date", "reference")
OPEN_GAP = re.compile(r"\b(?:not (?:provided|given|stated|specified|mentioned|available|known|clear)|unknown|unspecified|unclear|missing|pata nahi)\b", re.I)


def afterwards(last, notes, complaints):
    """Not in the plan. We thought of these counts after reading the results."""
    status = {}
    for r in last:
        status.setdefault((r["group"], r["complaint_id"], r["run"]), {})[r["type"]] = r["status"]
    whole = lambda s: all(s[k] == "kept" for k in KEY)
    text = {(n["group"], n["complaint_id"], int(n["run"])): n["text"] for n in notes if n["handoff"] == "3"}
    made_up = {(n["group"], n["complaint_id"], int(n["run"])) for n in notes if invented(complaints[n["complaint_id"]], n["text"])}
    arm = lambda a: {k: s for k, s in status.items() if k[0] == a}
    return {a: {"notes": len(arm(a)), "kept_amount_promised_date_and_reference": sum(map(whole, arm(a).values())),
                "complaints_with_a_loss_or_change": len({k[1] for k, s in arm(a).items() if not whole(s)}),
                "amount_changed": sum(s["amount"] == "changed" for s in arm(a).values()),
                "chains_with_an_invented_value": sum(k[0] == a for k in made_up),
                "notes_with_a_loss_that_use_a_word_for_a_gap": sorted("-".join(map(str, k)) for k, s in arm(a).items() if not whole(s) and OPEN_GAP.search(text[k]))} for a in ARMS}


def gone(last):
    status = {(r["note_id"], r["type"]): r["status"] for r in pick(last, group="plain")}
    lost = [n for (n, kind), s in status.items() if kind == "promised_date" and s != "kept"]
    return {"promised_date_not_kept": len(lost), "amount_kept": sum(status[n, "amount"] == "kept" for n in lost)}


def main():
    sys.stdout.reconfigure(encoding="utf-8", line_buffering=True)
    try:
        command = sys.argv[1] if len(sys.argv) > 1 else ""
        if problems := check(load_complaints()):
            raise Problem("\n".join(problems))
        if command == "check":
            print("20 complaints and 120 facts checked. No problems found.")
        elif command == "run":
            key = read_key()
            print(f"Done: {run(lambda prompt: ask_gemini(prompt, key))} of {NEEDED} notes saved.")
        elif command == "results":
            OUTPUT.write_text(json.dumps(results(), indent=1) + "\n", encoding="utf-8", newline="\n")
            print(f"Saved {OUTPUT.name}")
        else:
            raise Problem("Use check, run or results.")
        return 0
    except Problem as problem:
        print(problem)
        return 1


if __name__ == "__main__":
    sys.exit(main())
