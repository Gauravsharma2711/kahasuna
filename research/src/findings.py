"""Results for phase R8, following docs/RESEARCH_PROTOCOL.md, section 7.

    .venv\\Scripts\\python research\\src\\findings.py        write research/output/results.json and print the tables

Kept is the only status that counts as survived. Ranges resample whole complaints 10,000 times.
"""

import json
import sys
from collections import Counter
from statistics import median
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from ai_notes import DATA, GROUPS, ROOT, all_notes, load_complaints
from score import all_scores, both, pair
from scoring import amounts, dates

RESULTS = ROOT / "research" / "output" / "results.json"
RESAMPLES, SEED = 10_000, 2026
TYPES = ("amount", "promised_date", "reference", "request")


def load(data=DATA, settled=True):
    """One row for each note and must-keep fact. The settled decision wins for the 12 discussed notes."""
    complaints, notes = {c["id"]: c for c in load_complaints(data)}, all_notes(data)
    types = {f["fact_id"]: f["type"] for c in complaints.values() for f in c["facts"] if f["must_keep"]}
    decided = {pair(r): r["decision"] for r in both(data, "settled.csv")} if settled else {}
    rows = []
    for r in all_scores(data):
        if r["fact_id"] in types:
            n = notes[r["note_id"]]
            rows.append({"note_id": r["note_id"], "fact_id": r["fact_id"], "complaint_id": n["complaint_id"], "group": n["group"], "run": int(n["run"]),
                         "handoff": int(n["handoff"]), "type": types[r["fact_id"]], "language": complaints[n["complaint_id"]]["language"],
                         "words": int(n["word_count"]), "status": decided.get(pair(r), r["status"])})
    return rows


def pick(rows, **want):
    return [r for r in rows if all(r[k] == v for k, v in want.items())]


def per_complaint(rows, names):
    kept, total = Counter(r["complaint_id"] for r in rows if r["status"] == "kept"), Counter(r["complaint_id"] for r in rows)
    return np.array([kept[c] for c in names]), np.array([total[c] for c in names])


def draws(count):
    return np.random.default_rng(SEED).integers(0, count, (RESAMPLES, count))


def middle95(values):
    return [round(float(v), 1) for v in np.percentile(values, [2.5, 97.5])]


def share(rows):
    names = sorted({r["complaint_id"] for r in rows})
    kept, total = per_complaint(rows, names)
    chosen = draws(len(names))
    sampled = 100 * kept[chosen].sum(axis=1) / total[chosen].sum(axis=1)
    return {"kept": int(kept.sum()), "facts": int(total.sum()), "percent": round(100 * float(kept.sum() / total.sum()), 1), "range": middle95(sampled)}


def difference(first, second):
    """First minus second, in percentage points. Both use the same complaints in every resample."""
    names = sorted({r["complaint_id"] for r in first} | {r["complaint_id"] for r in second})
    (k1, t1), (k2, t2) = per_complaint(first, names), per_complaint(second, names)
    chosen = draws(len(names))
    rate = lambda k, t: 100 * k[chosen].sum(axis=1) / t[chosen].sum(axis=1)
    return {"points": round(100 * float(k1.sum() / t1.sum() - k2.sum() / t2.sum()), 1), "range": middle95(rate(k1, t1) - rate(k2, t2))}


def results(data=DATA):
    rows, notes = load(data), all_notes(data)
    last = pick(rows, handoff=3)
    invented = both(data, "invented.csv")
    out = {"kept_by_handoff": {g: {str(h): share(pick(rows, group=g, handoff=h)) for h in (1, 2, 3)} for g in GROUPS},
           "status_after_3": {g: dict(Counter(r["status"] for r in pick(last, group=g))) for g in GROUPS},
           "by_fact_after_3": {g: {t: share(pick(last, group=g, type=t)) for t in TYPES} for g in GROUPS},
           "list_minus_no_list_after_3": difference(pick(last, group="gemini_list"), pick(last, group="gemini")),
           "invented": {g: {"values": sum(notes[i["note_id"]]["group"] == g for i in invented),
                            "notes_with_one": len({i["note_id"] for i in invented if notes[i["note_id"]]["group"] == g}),
                            "notes": sum(n["group"] == g for n in notes.values())} for g in GROUPS}}
    out["whole_notes_after_3"] = {g: whole_notes(pick(last, group=g)) for g in GROUPS}
    out["promised_date_not_kept_after_3"] = {g: date_gone(pick(last, group=g)) for g in GROUPS}
    out["invented_by_chain"] = {g: invented_chains(g, invented, notes) for g in GROUPS}
    out["median_words_after_3"] = {g: median(r["words"] for r in pick(last, group=g, type="amount")) for g in GROUPS}
    out["checks"] = checks(rows, data)
    out["other_six_facts"] = other_facts(data)
    return out


def by_note(rows):
    notes = {}
    for r in rows:
        notes.setdefault(r["note_id"], {})[r["type"]] = r["status"]
    return list(notes.values())


def whole_notes(rows):
    """Notes that kept all four must-keep facts. Counted after seeing the results."""
    notes = by_note(rows)
    return {"whole": sum(all(n[t] == "kept" for t in TYPES) for n in notes), "notes": len(notes)}


def date_gone(rows):
    """Notes that did not keep the promised date, and how many of them still have the amount. Counted after seeing the results."""
    notes = by_note(rows)
    gone = [n for n in notes if n["promised_date"] != "kept"]
    return {"notes": len(notes), "date_not_kept": len(gone), "date_not_found": sum(n["promised_date"] == "not_found" for n in gone),
            "amount_still_kept": sum(n["amount"] == "kept" for n in gone)}


def invented_chains(group, invented, notes):
    """A value that is copied from note to note is one mistake, not three. Added after Irys questioned the count."""
    chain = lambda n: (n["complaint_id"], n["run"])
    seen = {(*chain(notes[i["note_id"]]), i["type"], i["value"]) for i in invented if notes[i["note_id"]]["group"] == group}
    return {"different_values": len(seen), "chains_with_one": len({s[:2] for s in seen}), "chains": len({chain(n) for n in notes.values() if n["group"] == group})}


def others(data):
    """The six other facts: as scored by AI, and separately the amounts and dates that code can read."""
    complaints, notes, ai, code = {c["id"]: c for c in load_complaints(data)}, all_notes(data), [], []
    place = lambda n: {"complaint_id": n["complaint_id"], "group": n["group"], "handoff": int(n["handoff"])}
    for r in both(data, "ai_scores.csv"):
        if r["status"]:
            ai.append({**place(notes[r["note_id"]]), "status": r["status"]})
    for n in notes.values():
        for f in complaints[n["complaint_id"]]["facts"]:
            if not f["must_keep"] and (f["type"] == "other_amount" or f["type"].endswith("_date")):
                found = (amounts if f["type"] == "other_amount" else dates)(n["text"])
                code.append({**place(n), "status": "kept" if f["normalized"] in found else "not_kept"})
    return ai, code


def other_facts(data):
    ai, code = others(data)
    versus = lambda rows: difference(pick(rows, group="gemini_list", handoff=3), pick(rows, group="gemini", handoff=3))
    return {"ai_scored_by_handoff": {g: {str(h): share(pick(ai, group=g, handoff=h)) for h in (1, 2, 3)} for g in GROUPS},
            "ai_scored_list_minus_no_list_after_3": versus(ai),
            "code_read_amounts_and_dates_after_3": {g: share(pick(code, group=g, handoff=3)) for g in ("gemini", "gemini_list")},
            "code_read_list_minus_no_list_after_3": versus(code)}


def checks(rows, data):
    """Attempts to break the main result. Every line repeats 'with the list minus without' in another way."""
    last = pick(rows, handoff=3)
    versus = lambda rs: difference(pick(rs, group="gemini_list"), pick(rs, group="gemini"))
    no_request = [r for r in last if r["type"] != "request"]
    place = {(r["group"], r["complaint_id"], r["run"], r["type"], r["handoff"]): r["status"] for r in rows}
    back = Counter(k[3] for k, status in place.items() if k[4] > 1 and status == "kept" and place[(*k[:4], k[4] - 1)] != "kept")
    without_one = [versus([r for r in last if r["complaint_id"] != c])["points"] for c in sorted({r["complaint_id"] for r in rows})]
    words = {g: [r["words"] for r in pick(rows, group=g, type="amount")] for g in GROUPS}
    return {"without_the_request": versus(no_request),
            "kept_after_3_without_the_request": {g: share(pick(no_request, group=g)) for g in GROUPS},
            "without_the_promised_date": versus([r for r in last if r["type"] != "promised_date"]),
            "scores_before_discussion": versus(pick(load(data, settled=False), handoff=3)),
            "every_request_without_the_list_counted_as_kept": versus([{**r, "status": "kept"} if r["type"] == "request" and r["group"] == "gemini" else r for r in last]),
            "changed_counted_as_kept": versus([{**r, "status": "kept" if r["status"] == "changed" else r["status"]} for r in last]),
            "leaving_out_one_complaint": {"lowest": min(without_one), "highest": max(without_one)},
            "facts_that_came_back": {t: back[t] for t in TYPES},
            "notes_over_60_words": {g: f"{sum(w > 60 for w in words[g])} of {len(words[g])}" for g in GROUPS}}


def table(result):
    cell = lambda s: f"{s['kept']} of {s['facts']} ({s['percent']:g}%)"
    lines = ["| Group | After 1 | After 2 | After 3 | 95% range after 3 | Changed | Not found |", "| --- | --- | --- | --- | --- | --- | --- |"]
    for g, by in result["kept_by_handoff"].items():
        s = result["status_after_3"][g]
        lines.append(f"| {g} | {cell(by['1'])} | {cell(by['2'])} | {cell(by['3'])} | {by['3']['range'][0]:g} to {by['3']['range'][1]:g} | {s.get('changed', 0)} | {s.get('not_found', 0)} |")
    lines += ["", "| Group | " + " | ".join(TYPES) + " | Invented values | Notes with one |", "| --- |" + " --- |" * 6]
    for g, by in result["by_fact_after_3"].items():
        i = result["invented"][g]
        lines.append(f"| {g} | " + " | ".join(cell(by[t]) for t in TYPES) + f" | {i['values']} | {i['notes_with_one']} of {i['notes']} |")
    d = result["list_minus_no_list_after_3"]
    return "\n".join(lines + ["", f"With the fact list minus without, after 3 handoffs: {d['points']:+g} points (95% range {d['range'][0]:+g} to {d['range'][1]:+g})"])


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    result = results()
    RESULTS.write_text(json.dumps(result, indent=1) + "\n", encoding="utf-8", newline="\n")
    print(table(result))


if __name__ == "__main__":
    main()
