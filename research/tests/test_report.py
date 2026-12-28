"""Tests for the report and carousel in phase R9."""

import json
import re
import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))
import report

COUNT = re.compile(r"\b\d+ of \d+\b")
# Counted by hand in R7 and recorded in STATUS.md
BY_HAND = {"10 of 13"}


@pytest.fixture(scope="module")
def pages():
    values, texts = report.numbers(), report.sources()
    return {name: report.fill(name, values, texts) for name in report.OUTPUTS}


def test_every_number_and_quote_is_filled_in(pages):
    assert all("{{" not in page and "[[" not in page for page in pages.values())


def test_counts_in_the_templates_come_from_the_result_files():
    for name in report.OUTPUTS:
        text = (report.FOLDER / "templates" / f"{name}.html").read_text(encoding="utf-8")
        assert set(COUNT.findall(text)) <= BY_HAND


def test_the_carousel_uses_the_same_counts_as_the_report(pages):
    assert set(COUNT.findall(pages["carousel"])) <= set(COUNT.findall(pages["report"]))


def test_the_headline_numbers(pages):
    for page in pages.values():
        assert all(count in page for count in ("16 of 30", "27 of 40", "28 of 40", "21 of 40", "0 of 40"))


def test_the_failed_prediction_is_in_the_abstract(pages):
    abstract = pages["report"].split("<h2>1. Introduction")[0]
    assert "did <i>not</i> confirm" in abstract and "one small model" in abstract


def test_a_changed_quote_is_refused():
    texts = {"note": "UPI refund of ₹3,849 is **overdue**."}
    assert report.quote(texts, "note", "refund of [[a:₹3,849]] is overdue") == 'refund of <mark class="a">₹3,849</mark> is overdue'
    with pytest.raises(ValueError):
        report.quote(texts, "note", "refund of [[a:₹3,489]] is overdue")


def test_figures_are_excalidraw_files_made_from_the_current_results():
    import figures
    for name, plan in figures.plans().items():
        scene = json.loads((figures.FOLDER / f"{name}.excalidraw").read_text(encoding="utf-8"))
        assert scene["type"] == "excalidraw"
        wanted = [e.get("text") or e.get("label", {}).get("text") for e in plan["elements"]]
        shown = [e["originalText"] for e in scene["elements"] if e["type"] == "text"]
        assert sorted(filter(None, wanted)) == sorted(shown)
        boxes = [[e for e in items if e["type"] == "rectangle"] for items in (plan["elements"], scene["elements"])]
        assert len(boxes[0]) == len(boxes[1])
        for planned, drawn in zip(*boxes):
            assert drawn["width"] == pytest.approx(planned["width"])
            assert drawn["height"] == pytest.approx(planned["height"], abs=1)  # Excalidraw stretches a box when its label does not fit


def test_the_sheets_show_every_gemini_note():
    import figures
    boxes = [e for e in figures.sheets().elements if e["type"] == "rectangle"]
    lost = lambda color: sum(e.get("strokeStyle") == "dotted" and e["strokeColor"] == color for e in boxes)
    assert (len(boxes), lost(figures.DATE[1]), lost(figures.AMOUNT[1])) == (90, 16, 3)


def test_every_figure_table_and_reference_is_used():
    text = (report.FOLDER / "templates" / "report.html").read_text(encoding="utf-8")
    for kind, tag in (("Figure", "figcaption"), ("Table", "caption")):
        numbers = [int(n) for n in re.findall(rf"<{tag}><b>{kind} (\d+)\.", text)]
        assert numbers == list(range(1, len(numbers) + 1))
        assert all(re.search(rf"{kind}s? {n}(?!\d)(?!\.</b>)|{kind} \d and {kind} {n}\b", text) for n in numbers)
    body, references = text.split("<h2>References</h2>")
    listed = re.findall(r"<li>\[(\d+)\]", references)
    assert set(re.findall(r"\[(\d)\]", body)) == set(listed)


def test_the_paper_is_readable_by_software():
    """Real text in reading order, a title and accessibility tags."""
    import pypdfium2
    pdf = pypdfium2.PdfDocument(report.OUTPUTS["report"])
    text = " ".join(" ".join(page.get_textpage().get_text_range().split()) for page in pdf)
    places = [text.find(name) for name in ("Abstract", "1. Introduction", "2. Related work", "3. Method", "4. Results of the main test", "7. Limitations", "8. Conclusion", "Appendix A. Prompts", "Appendix B. One full chain")]
    assert -1 not in places and places == sorted(places)
    assert "₹3,849" in text and pypdfium2.raw.FPDFCatalog_IsTagged(pdf)
    assert "Clean Note Trap" in pdf.get_metadata_dict()["Title"]


def test_the_files_fit_the_form():
    assert all(0 < pdf.stat().st_size < 5_000_000 for pdf in report.OUTPUTS.values())
