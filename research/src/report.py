"""Builds the paper and the carousel from the same numbers.

    .venv\\Scripts\\python research\\src\\report.py

Numbers come from research/output/ and the score files. Quotes are checked word for word against the notes, complaints and interviews.
Figures come from research/report/figures/, made by figures.py with Excalidraw.
In a template, {{name}} is a number, {{q:SOURCE|text}} is a quote and {{fig:NAME|description}} is a figure. Inside a quote, [[a:...]] marks the amount and [[p:...]] the promise.
"""

import csv
import json
import re
import subprocess
import sys
from html import escape
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from ai_notes import DATA, GROUPS, ROOT, all_notes, load_complaints, read_csv
from findings import RESULTS, TYPES
from followup import OUTPUT as FOLLOWUP
from score import both

FOLDER = ROOT / "research" / "report"
BUILD = FOLDER / "build"
OUTPUTS = {"report": FOLDER / "Kahasuna-The-Clean-Note-Trap.pdf", "carousel": FOLDER / "Kahasuna-carousel.pdf"}
BROWSERS = [Path(p) for p in (r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe", r"C:\Program Files\Google\Chrome\Application\chrome.exe")]
FULL_WIDTH = 912  # Excalidraw units across the text
MARK = re.compile(r"\[\[([apx]):(.*?)\]\]")


def of(kept, total):
    return f"{kept} of {total}"


def p_value(p):
    return "&lt; 0.001" if p < 0.001 else f"{p:.3f}" if p < 0.1 else f"{p:.2f}"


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
    a = r["audit"]
    three = lambda values: "{}, {} and {}".format(*values)
    out |= {"p_list": p_value(a["list_minus_no_list"]["p"]), "list_higher": a["list_minus_no_list"]["complaints_higher"], "p_lowest": p_value(a["gemini_lowest_type"]["p"]),
            "by_run": three(a["gemini_by_run"]["promised_date"]), "no_loss_limit": f"{a['highest_rate_that_could_still_show_no_loss']:.0f}%"}
    for g in GROUPS:
        out |= {f"other_{k}_{g}": of(a[f"other_{k}"][g]["kept"], a[f"other_{k}"][g]["facts"]) for k in ("dates", "amounts")}
    out |= follow_up_numbers(signed) | {"all_notes": len(all_notes(DATA)) + json.loads(FOLLOWUP.read_text(encoding="utf-8"))["notes"]}
    checks, scored = both(DATA, "ai_check.csv"), [s["scored_by"] for s in both(DATA, "scores.csv")]
    out |= {"blind": of(sum(x["ai_status"] == x["gaurav_status"] for x in checks), len(checks)), "blind_differ": sum(x["ai_status"] != x["gaurav_status"] for x in checks), "by_code": scored.count("code"), "by_hand": scored.count("gaurav"),
            "by_ai": f"{sum(bool(x['status']) for x in both(DATA, 'ai_scores.csv')):,}", "notes": len(all_notes(DATA)), "complaints": len(load_complaints(DATA)),
            "people": len({n["model_or_mode"] for n in all_notes(DATA).values() if n["group"] == "people"})}
    return out


def follow_up_numbers(signed):
    r = json.loads(FOLLOWUP.read_text(encoding="utf-8"))
    out = {"fu_notes": r["notes"], "fu_dates_p": p_value(r["promised_date_minus_other_date_plain"]["p"])}
    for i, test in enumerate(r["main_predictions"].values(), 1):
        out |= {f"fu_p{i}": signed(test), f"fu_p{i}_p": p_value(test["p_holm"])}
    for arm, facts in r["kept"].items():
        after = r["counted_after_seeing_the_results"][arm]
        out |= {f"fu_{arm}_{fact}": of(by["3"]["kept"], by["3"]["facts"]) for fact, by in facts.items()}
        out |= {f"fu_{arm}_lost": of(after["notes"] - after["kept_amount_promised_date_and_reference"], after["notes"]), f"fu_{arm}_key": of(after["kept_amount_promised_date_and_reference"], after["notes"]), f"fu_{arm}_changed": after["amount_changed"],
                f"fu_{arm}_complaints": after["complaints_with_a_loss_or_change"], f"fu_{arm}_chains": of(after["chains_with_an_invented_value"], after["notes"]),
                f"fu_{arm}_words": f"{r['median_words_after_3'][arm]:g}"}
    return out


def sources():
    texts = {k: n["text"] for k, n in all_notes(DATA).items()} | {c["id"]: c["text"] for c in load_complaints(DATA)}
    texts |= {n["note_id"]: n["text"] for n in read_csv(DATA / "followup" / "notes.csv")}
    return texts | {"interviews": (ROOT / "research" / "INTERVIEW_THEMES.md").read_text(encoding="utf-8")}


def squash(text):
    return re.sub(r"\s+", " ", text)


def quote(texts, source, marked):
    plain = MARK.sub(r"\2", marked)
    if squash(plain) not in squash(texts[source].replace("**", "")):
        raise ValueError(f"Not word for word in {source}: {plain}")
    return MARK.sub(lambda m: f'<mark class="{m[1]}">{m[2]}</mark>', escape(marked, quote=False))


def figure(name, description):
    """An Excalidraw picture. Every figure is shown at the same scale, so the letters are the same size everywhere."""
    width = float(re.search(r'width="([\d.]+)"', (FOLDER / "figures" / f"{name}.svg").read_text(encoding="utf-8")[:600])[1])
    return f'<img src="../figures/{name}.svg" style="width:{min(100, 100 * width / FULL_WIDTH):.1f}%" alt="{escape(" ".join(description.split()))}">'


def fill(name, values, texts):
    page = (FOLDER / "templates" / f"{name}.html").read_text(encoding="utf-8")
    page = page.replace("{{style}}", (FOLDER / "templates" / "style.css").read_text(encoding="utf-8"))
    page = re.sub(r"\{\{q:([^|}]+)\|(.*?)\}\}", lambda m: quote(texts, m[1], m[2]), page, flags=re.S)
    page = re.sub(r"\{\{whole:([\w-]+)\}\}", lambda m: "<br>".join(escape(line, quote=False) for line in texts[m[1]].replace("**", "").split("\n") if line.strip()), page)
    page = page.replace("{{paper_style}}", (FOLDER / "templates" / "paper.css").read_text(encoding="utf-8"))
    page = re.sub(r"\{\{(\w+)\}\}", lambda m: str(values[m[1]]), page)
    return re.sub(r"\{\{fig:([\w-]+)\|(.*?)\}\}", lambda m: figure(m[1], m[2]), page, flags=re.S)


def to_pdf(page, pdf):
    browser = next(b for b in BROWSERS if b.exists())
    subprocess.run([str(browser), "--headless=new", "--disable-gpu", "--no-pdf-header-footer", "--generate-pdf-document-outline", f"--user-data-dir={BUILD / 'browser'}", f"--print-to-pdf={pdf}", page.as_uri()],
                   check=True, capture_output=True, timeout=120)


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    BUILD.mkdir(parents=True, exist_ok=True)
    values, texts = numbers(), sources()
    for name, pdf in OUTPUTS.items():
        page = BUILD / f"{name}.html"
        page.write_text(fill(name, values, texts), encoding="utf-8")
        to_pdf(page, pdf)
        print(pdf.name, f"{pdf.stat().st_size / 1e6:.2f} MB")


if __name__ == "__main__":
    main()
