"""Builds the report and the carousel for phase R9 from the same numbers.

    .venv\\Scripts\\python research\\src\\report.py

Numbers come from research/output/ and the score files. Quotes are checked word for word against the notes, complaints and interviews.
In a template, {{name}} is a number and {{q:SOURCE|text}} is a quote. Inside a quote, [[a:...]] marks the amount and [[p:...]] the promise.
"""

import csv
import json
import re
import subprocess
import sys
from html import escape
from pathlib import Path

import matplotlib.pyplot as plt

sys.path.insert(0, str(Path(__file__).resolve().parent))
from ai_notes import DATA, GROUPS, ROOT, all_notes, load_complaints
from charts import CHARTS
from findings import RESULTS, TYPES, load, pick
from score import both

FOLDER = ROOT / "research" / "report"
BUILD = FOLDER / "build"
OUTPUTS = {"report": FOLDER / "Kahasuna-The-Clean-Note-Trap.pdf", "carousel": FOLDER / "Kahasuna-carousel.pdf"}
BROWSERS = [Path(p) for p in (r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe", r"C:\Program Files\Google\Chrome\Application\chrome.exe")]
MARK = re.compile(r"\[\[([apx]):(.*?)\]\]")


def of(kept, total):
    return f"{kept} of {total}"


def numbers():
    """Every measured number used in the report and the carousel."""
    r = json.loads(RESULTS.read_text(encoding="utf-8"))
    agree = json.loads((RESULTS.parent / "agreement.json").read_text(encoding="utf-8"))
    out = {}
    for g in GROUPS:
        for h in "123":
            s = r["kept_by_handoff"][g][h]
            out[f"{g}_{h}"] = of(s["kept"], s["facts"])
        for t in TYPES:
            s = r["by_fact_after_3"][g][t]
            out[f"{g}_{t}"] = of(s["kept"], s["facts"])
        w, i, s = r["whole_notes_after_3"][g], r["invented"][g], r["other_six_facts"]["ai_scored_by_handoff"][g]["3"]
        out[f"{g}_whole"], out[f"{g}_invented"], out[f"{g}_invented_notes"], out[f"{g}_other"] = of(w["whole"], w["notes"]), i["values"], of(i["notes_with_one"], i["notes"]), of(s["kept"], s["facts"])
        missing, changed = (r["status_after_3"][g].get(k, 0) for k in ("not_found", "changed"))
        chains = r["invented_by_chain"][g]
        out[f"{g}_invented_chains"], out[f"{g}_words"] = of(chains["chains_with_one"], chains["chains"]), f"{r['median_words_after_3'][g]:g}"
        out[f"{g}_left_out"], out[f"{g}_long"] = of(missing, missing + changed), r["checks"]["notes_over_60_words"][g]
    gone = r["promised_date_not_kept_after_3"]["gemini"]
    out |= {"gone": gone["date_not_kept"], "gone_of": of(gone["date_not_kept"], gone["notes"]), "gone_amount": gone["amount_still_kept"], "gemini_notes": gone["notes"]}
    signed = lambda d: f"{d['points']:+g} ({d['range'][0]:+g} to {d['range'][1]:+g})".replace("-", "−")
    c, o = r["checks"], r["other_six_facts"]
    out |= {"diff": signed(r["list_minus_no_list_after_3"]), "diff_points": r["list_minus_no_list_after_3"]["points"], "no_request": signed(c["without_the_request"]),
            "no_date": signed(c["without_the_promised_date"]), "before": signed(c["scores_before_discussion"]), "request_kept": signed(c["every_request_without_the_list_counted_as_kept"]),
            "changed_kept": signed(c["changed_counted_as_kept"]), "leave_low": f"{c['leaving_out_one_complaint']['lowest']:+g}", "leave_high": f"{c['leaving_out_one_complaint']['highest']:+g}",
            "came_back": c["facts_that_came_back"]["request"], "cost": signed(o["ai_scored_list_minus_no_list_after_3"]), "cost_code": signed(o["code_read_list_minus_no_list_after_3"])}
    for name, key in (("all", agree["all"]), ("request", agree["by_fact"]["request"]), ("date", agree["by_fact"]["promised_date"])):
        out[f"agree_{name}"], out[f"kappa_{name}"] = of(key["same"], key["pairs"]), key["kappa"]
    with open(RESULTS.parent / "date_meaning.csv", encoding="utf-8", newline="") as f:
        readings = [row["reading"] for row in csv.DictReader(f)]
    out |= {"dates_read": len(readings), "dates_same": readings.count("same")}
    checks, scored = both(DATA, "ai_check.csv"), [s["scored_by"] for s in both(DATA, "scores.csv")]
    out |= {"blind": of(sum(x["ai_status"] == x["gaurav_status"] for x in checks), len(checks)), "blind_differ": sum(x["ai_status"] != x["gaurav_status"] for x in checks), "by_code": scored.count("code"), "by_hand": scored.count("gaurav"),
            "by_ai": f"{sum(bool(x['status']) for x in both(DATA, 'ai_scores.csv')):,}", "notes": len(all_notes(DATA)), "complaints": len(load_complaints(DATA)),
            "people": len({n["model_or_mode"] for n in all_notes(DATA).values() if n["group"] == "people"})}
    return out


def sources():
    texts = {k: n["text"] for k, n in all_notes(DATA).items()} | {c["id"]: c["text"] for c in load_complaints(DATA)}
    return texts | {"interviews": (ROOT / "research" / "INTERVIEW_THEMES.md").read_text(encoding="utf-8")}


def squash(text):
    return re.sub(r"\s+", " ", text)


def quote(texts, source, marked):
    plain = MARK.sub(r"\2", marked)
    if squash(plain) not in squash(texts[source].replace("**", "")):
        raise ValueError(f"Not word for word in {source}: {plain}")
    return MARK.sub(lambda m: f'<mark class="{m[1]}">{m[2]}</mark>', escape(marked, quote=False))


def note_grid(columns, size, gap):
    """One small note for each of the 30 Gemini notes: a bar for the amount and one for the promised date, or a dashed gap."""
    by = {}
    for r in pick(load(), group="gemini", handoff=3):
        by.setdefault((r["complaint_id"], r["run"]), {})[r["type"]] = r["status"] == "kept"
    w, h, cells = size, size * 1.22, []
    for i, (_, note) in enumerate(sorted(by.items(), key=lambda item: (item[1]["promised_date"], not item[1]["amount"], item[0]))):
        x, y = (i % columns) * (w + gap), (i // columns) * (h + gap)
        bar = lambda top, kept, name: (f'<rect class="{name}" x="{x + w * .16:.1f}" y="{y + h * top:.1f}" width="{w * .68:.1f}" height="{h * .16:.1f}" rx="{w * .04:.1f}"/>' if kept else
                                       f'<rect class="gap {name}" x="{x + w * .16:.1f}" y="{y + h * top:.1f}" width="{w * .68:.1f}" height="{h * .16:.1f}" rx="{w * .04:.1f}"/>')
        cells.append(f'<g><rect class="sheet" x="{x:.1f}" y="{y:.1f}" width="{w}" height="{h:.1f}" rx="{w * .06:.1f}"/>'
                     + bar(.24, note["amount"], "amount") + bar(.58, note["promised_date"], "promise") + "</g>")
    rows = -(-len(by) // columns)
    return f'<svg class="notes" viewBox="-1 -1 {columns * (w + gap) - gap + 2} {rows * (h + gap) - gap + 2:.1f}" role="img" aria-label="30 Gemini notes: which kept the amount and the promised date">{"".join(cells)}</svg>'


def fill(name, values, texts):
    page = (FOLDER / "templates" / f"{name}.html").read_text(encoding="utf-8")
    page = page.replace("{{style}}", (FOLDER / "templates" / "style.css").read_text(encoding="utf-8"))
    page = re.sub(r"\{\{q:([^|}]+)\|(.*?)\}\}", lambda m: quote(texts, m[1], m[2]), page, flags=re.S)
    page = re.sub(r"\{\{grid:(\d+)\}\}", lambda m: note_grid(int(m[1]), 40, 12), page)
    return re.sub(r"\{\{(\w+)\}\}", lambda m: str(values[m[1]]), page)


def to_pdf(page, pdf):
    browser = next(b for b in BROWSERS if b.exists())
    subprocess.run([str(browser), "--headless=new", "--disable-gpu", "--no-pdf-header-footer", f"--user-data-dir={BUILD / 'browser'}", f"--print-to-pdf={pdf}", page.as_uri()],
                   check=True, capture_output=True, timeout=120)


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    BUILD.mkdir(parents=True, exist_ok=True)
    result = json.loads(RESULTS.read_text(encoding="utf-8"))
    for name, draw in CHARTS:
        fig = draw(result, bare=True)
        fig.savefig(BUILD / f"{name}.svg", facecolor="white", metadata={"Date": None})
        plt.close(fig)
    values, texts = numbers(), sources()
    for name, pdf in OUTPUTS.items():
        page = BUILD / f"{name}.html"
        page.write_text(fill(name, values, texts), encoding="utf-8")
        to_pdf(page, pdf)
        print(pdf.name, f"{pdf.stat().st_size / 1e6:.2f} MB")


if __name__ == "__main__":
    main()
