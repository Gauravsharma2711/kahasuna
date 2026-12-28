"""The figures in the paper, made with Excalidraw from the result files.

    .venv\\Scripts\\python research\\src\\figures.py

This file only says what goes where. The official Excalidraw library (research/tools/excalidraw) builds each scene and exports it.
Every figure is saved twice in research/report/figures/: an .excalidraw file you can open and edit at excalidraw.com, and the .svg used in the paper.
"""

import json
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from ai_notes import DATA, ROOT, all_notes, load_complaints
from findings import RESULTS, load, pick
from followup import OUTPUT as FOLLOWUP

FOLDER = ROOT / "research" / "report" / "figures"
TOOL = ROOT / "research" / "tools" / "excalidraw"
INK, SOFT, GRID, GREY, BLUE, RED = "#1b1b1f", "#5a5a62", "#dcdce0", "#a3a3ab", "#2f6db5", "#c4124f"
PALE_BLUE, PALE_RED, PALE_GREY = "#e9f1fa", "#fdecf1", "#f4f4f6"
NAMES = {"chatgpt": "ChatGPT", "gemini_list": "Gemini + fact list", "claude": "Claude", "irys": "Irys", "gemini": "Gemini", "people": "People, from memory"}
FACTS = {"reference": "Reference number", "amount": "Amount", "request": "Request", "promised_date": "Promised date"}


class Figure:
    """A list of Excalidraw elements. All sizes are in Excalidraw units; the paper prints 900 units across the text width."""

    def __init__(self, rough=0):
        self.elements, self.rough = [], rough

    def add(self, kind, x, y, **more):
        style = {"roughness": self.rough, "strokeWidth": 1, "strokeColor": INK, "fillStyle": "solid", "backgroundColor": "transparent"}
        self.elements.append({"id": f"e{len(self.elements)}", "type": kind, "x": x, "y": y, **style, **more})

    def text(self, x, y, text, size=16, color=INK, align="left"):
        self.add("text", x, y, text=text, fontSize=size, fontFamily=6, strokeColor=color, textAlign=align)

    def box(self, x, y, w, h, fill="#ffffff", stroke=INK, label=None, size=16, color=INK, round=True, **more):
        extra = {"roundness": {"type": 3}} if round else {}
        if label:
            extra["label"] = {"text": label, "fontSize": size, "fontFamily": 6, "strokeColor": color}
        self.add("rectangle", x, y, width=w, height=h, backgroundColor=fill, strokeColor=stroke, **extra, **more)

    def line(self, *points, color=INK, width=1, style="solid"):
        (x, y), *_ = points
        xs, ys = [p[0] - x for p in points], [p[1] - y for p in points]
        self.add("line", x, y, width=max(xs) - min(xs), height=max(ys) - min(ys), points=[[a, b] for a, b in zip(xs, ys)], strokeColor=color, strokeWidth=width, strokeStyle=style, roughness=0)

    def arrow(self, x1, y1, x2, y2, color=INK):
        self.add("arrow", x1, y1, width=abs(x2 - x1), height=abs(y2 - y1), points=[[0, 0], [x2 - x1, y2 - y1]], strokeColor=color, endArrowhead="triangle")

    def dot(self, x, y, size=11, color=INK):
        self.add("ellipse", x - size / 2, y - size / 2, width=size, height=size, backgroundColor=color, strokeColor=color, roughness=0)


def words(texts, source, lines):
    """A quote split over lines. It must be in the source word for word."""
    if " ".join(" ".join(lines).split()) not in " ".join(texts[source].replace("**", "").split()):
        raise ValueError(f"Not word for word in {source}: {lines}")
    return "\n".join(lines)


def of(s):
    return f"{s['kept']} of {s['facts']}"


def trap(texts):
    """Figure 1: one complaint, three notes."""
    f, q = Figure(rough=1), lambda source, *lines: words(texts, source, lines)
    cards = [("Customer writes", "Made-up complaint", "“" + q("C01", "Neha, told me the money", "would reach me", "by 18 December.") + "”", True),
             ("AI note 1", "Sees the complaint", "“" + q("gemini-C01-r1-h1", "UPI refund of ₹3,849", "is overdue, despite Neha’s", "Dec 18 promise.") + "”", True),
             ("AI note 2", "Sees only note 1", "“" + q("gemini-C01-r1-h2", "UPI refund of ₹3,849", "is severely overdue", "(broken promise by Neha", "on Dec 18).") + "”", True),
             ("AI note 3", "Sees only note 2", "“" + q("gemini-C01-r1-h3", "Customer is furious over", "severe refund delays", "(broken promises)") + "” […]\n“" + q("gemini-C01-r1-h3", "process the full ₹3,849", "UPI refund") + "”", False)]
    w, gap = 207, 24
    for i, (title, under, said, kept) in enumerate(cards):
        x = i * (w + gap)
        f.box(x, 0, w, 262, "#ffffff" if kept else PALE_RED, INK if kept else RED)
        f.text(x + 15, 13, title, 18, INK if kept else RED)
        f.text(x + 15, 40, under, 13, SOFT)
        f.text(x + 15, 72, said, 14)
        f.box(x + 13, 184, w - 26, 28, PALE_GREY, GREY, "Amount: ₹3,849", 14, roughness=0)
        f.box(x + 13, 220, w - 26, 28, PALE_BLUE if kept else RED, BLUE if kept else RED, "Promised: 18 December" if kept else "Promised date: missing", 14, INK if kept else "#ffffff", roughness=0)
        if i:
            f.arrow(x - gap + 2, 131, x - 3, 131)
    return f


def design():
    """Figure 2: how one chain works, who writes, and how it is scored."""
    f = Figure(rough=1)
    f.box(0, 0, 226, 196, PALE_GREY)
    f.text(16, 13, "10 complaints", 18)
    f.text(16, 40, "5 English, 5 Hinglish", 14, SOFT)
    f.text(16, 68, "4 must-keep facts:\namount, promised date,\nreference number, request", 14)
    f.text(16, 136, "6 other facts, such as\na second date or amount", 14)
    w, gap = 190, 35
    for i, (title, sees) in enumerate((("Handoff 1", "The writer sees the\nfull complaint"), ("Handoff 2", "A new writer sees\nonly note 1"), ("Handoff 3", "A new writer sees\nonly note 2"))):
        x = 226 + gap + i * (w + gap)
        f.box(x, 0, w, 122)
        f.text(x + 16, 13, title, 18)
        f.text(x + 16, 42, sees, 14, SOFT)
        f.box(x + 14, 86, 100, 26, PALE_BLUE, BLUE, f"Note {i + 1}", 14, roughness=0)
        f.arrow(x - gap + 3, 60, x - 4, 60)
        f.arrow(x + 64, 125, x + 64, 150, BLUE)
    f.box(226 + gap, 154, 3 * w + 2 * gap, 42, PALE_BLUE, BLUE, "Every note is compared with the original complaint, not with the last note", 15)
    f.arrow(229, 175, 226 + gap - 4, 175, BLUE)
    f.text(0, 218, "Six groups, 300 notes", 16)
    groups = [("Irys", "30 notes"), ("ChatGPT", "30 notes"), ("Claude", "30 notes"), ("Gemini", "90 notes, 3 runs"), ("Gemini + fact list", "90 notes, 3 runs"), ("People", "30 notes, by memory")]
    w, gap = 138, 14.4
    for i, (name, notes) in enumerate(groups):
        x = i * (w + gap)
        f.box(x, 246, w, 56, "#ffffff", GREY, roughness=0)
        f.text(x + w / 2, 253, name, 14, INK, "center")
        f.text(x + w / 2, 276, notes, 12, SOFT, "center")
    return f


def scale(f, left, width, top, bottom):
    """A light 0 to 100% scale for bars."""
    for p in (0, 25, 50, 75, 100):
        x = left + width * p / 100
        f.line((x, top), (x, bottom), color=GREY if p == 0 else GRID)
        f.text(x, bottom + 5, f"{p}%", 13, SOFT, "center")


def after_three(r):
    """Figure 3: must-keep facts kept after three handoffs, with the 95% range."""
    f, left, width, step, tall = Figure(), 190, 540, 38, 20
    scale(f, left, width, 0, step * len(NAMES))
    for i, (g, name) in enumerate(NAMES.items()):
        s, y = r["kept_by_handoff"][g]["3"], i * step + 9
        f.text(left - 14, y - 1, name, 16, INK, "right")
        f.box(left, y, width * s["percent"] / 100, tall, RED if g == "gemini" else BLUE if g == "gemini_list" else GREY, "transparent", round=False)
        low, high = (left + width * v / 100 for v in s["range"])
        if high > low:
            f.line((low, y + tall / 2), (high, y + tall / 2), color=INK, width=2)
            for x in (low, high):
                f.line((x, y + 5), (x, y + tall - 5), color=INK, width=2)
        f.text(left + width + 28, y - 1, f"{of(s)} ({s['percent']:g}%)", 16)
    return f


def spread(wanted, space):
    """Move labels apart so that they never touch."""
    placed = []
    for y in sorted(wanted):
        placed.append(max(y, placed[-1] + space) if placed else y)
    return dict(zip(sorted(wanted), placed))


def grid(f, x0, y0, w, h, gx, gy, columns):
    """One small sheet for each of the 30 final Gemini notes: a bar for the amount and one for the promised date, dotted when it is gone."""
    notes = {}
    for row in pick(load(), group="gemini", handoff=3):
        notes.setdefault((row["complaint_id"], row["run"]), {})[row["type"]] = row["status"] == "kept"
    for i, (_, note) in enumerate(sorted(notes.items(), key=lambda n: (n[1]["promised_date"], not n[1]["amount"], n[0]))):
        x, y = x0 + (i % columns) * (w + gx), y0 + (i // columns) * (h + gy)
        f.box(x, y, w, h, "#ffffff", GREY, round=False)
        for part, fact, color in ((0.24, "amount", GREY), (0.6, "promised_date", RED)):
            f.box(x + w * 0.18, y + h * part, w * 0.64, h * 0.18, color if note[fact] else "#ffffff", color, round=False, **({} if note[fact] else {"strokeStyle": "dotted"}))


def sheets():
    """The 30 notes for the carousel."""
    f = Figure()
    grid(f, 0, 0, 72, 86, 20, 20, 10)
    return f


def gemini_facts(r):
    """Figure 4: which fact Gemini lost, by handoff (left) and in every final note (right)."""
    f, by = Figure(), r["audit"]["gemini_by_type_and_handoff"]
    left, top, width, height = 44, 34, 250, 250
    f.text(0, -4, "(a) Kept after each handoff", 16)
    at = lambda p: top + height * (1 - p / 100)
    for p in (0, 25, 50, 75, 100):
        f.line((left, at(p)), (left + width, at(p)), color=GREY if p == 0 else GRID)
        f.text(left - 8, at(p) - 9, f"{p}%", 13, SOFT, "right")
    ends = {t: at(100 * by[t]["3"]["kept"] / by[t]["3"]["facts"]) for t in FACTS}
    places = spread(ends.values(), 20)
    for t, name in FACTS.items():
        points = [(left, at(100))] + [(left + width * h / 3, at(100 * by[t][str(h)]["kept"] / by[t][str(h)]["facts"])) for h in (1, 2, 3)]
        color = RED if t == "promised_date" else GREY
        f.line(*points, color=color, width=3 if t == "promised_date" else 2)
        for x, y in points[1:]:
            f.dot(x, y, 10, color)
        f.text(left + width + 14, places[ends[t]] - 10, f"{name}, {of(by[t]['3'])}", 14, RED if t == "promised_date" else INK)
    for i, name in enumerate(("Start", "1", "2", "3")):
        f.text(left + width * i / 3, top + height + 7, name, 13, SOFT, "center")
    f.text(left + width / 2, top + height + 26, "Handoff", 13, SOFT, "center")

    x0, w, h, gy = 540, 27, 33, 12
    f.text(x0, -4, "(b) The 30 notes after handoff 3", 16)
    grid(f, x0, 34, w, h, 10, gy, 10)
    y = 34 + 3 * (h + gy) + 14
    gone = r["promised_date_not_kept_after_3"]["gemini"]
    for i, (color, solid, name) in enumerate(((GREY, True, "Amount kept"), (RED, True, "Promised date kept"), (RED, False, "Promised date not kept"))):
        f.box(x0, y + i * 24 + 5, 24, 8, color if solid else "#ffffff", color, round=False, **({} if solid else {"strokeStyle": "dotted"}))
        f.text(x0 + 36, y + i * 24 - 1, name, 14)
    f.text(x0, y + 84, f"{gone['date_not_kept']} of {gone['notes']} notes lost the promised date.\nAll {gone['amount_still_kept']} of them still had the amount.", 15, RED)
    return f


FOLLOW_FACTS = {"amount": "Main amount", "other_amount": "Other amount", "reference": "Reference number", "promised_date": "Promised date", "other_date": "Other date"}
ARM_NAMES = {"plain": "Plain prompt", "reminder": "General reminder", "original": "Original attached"}


def follow_up(r):
    """Figure 5: the follow-up test, one panel for each version of the prompt."""
    f, left, width, step, tall = Figure(), 150, 200, 32, 17
    for i, (arm, title) in enumerate(ARM_NAMES.items()):
        x, top = left + i * (width + 52), 32
        f.text(x, -2, title, 17)
        for p in (0, 50, 100):
            f.line((x + width * p / 100, top), (x + width * p / 100, top + step * 5), color=GREY if p == 0 else GRID)
            f.text(x + width * p / 100, top + step * 5 + 5, f"{p}%", 13, SOFT, "center")
        for j, (fact, name) in enumerate(FOLLOW_FACTS.items()):
            s, y = r["kept"][arm][fact]["3"], top + j * step + 7
            if i == 0:
                f.text(left - 12, y - 2, name, 15, RED if fact == "promised_date" else INK, "right")
            if s["kept"]:
                f.box(x, y, width * s["percent"] / 100, tall, RED if fact == "promised_date" else GREY, "transparent", round=False)
            inside = s["percent"] > 40
            f.text(x + (8 if inside else width * s["percent"] / 100 + 6), y - 1, of(s), 13, "#ffffff" if inside and fact == "promised_date" else INK)
    return f


def fact_strip():
    """Figure 6: a design idea, not something we tested."""
    f = Figure(rough=1)
    f.box(0, 0, 330, 196)
    f.text(18, 13, "Every handover note", 18)
    f.text(18, 42, "The note itself can be rewritten freely.", 14, SOFT)
    f.box(14, 74, 302, 108, PALE_BLUE, BLUE)
    f.text(28, 82, "Fact strip: copied by code, never rewritten", 13, BLUE)
    for i, (name, said) in enumerate((("Amount", "₹3,849"), ("Promised", "18 December"), ("Reference", "ZVK-748213"), ("Request", "Refund to UPI"))):
        x, y = 26 + (i % 2) * 142, 106 + (i // 2) * 35
        f.box(x, y, 136, 28, "#ffffff", BLUE, f"{said}", 14, roughness=0)
    f.arrow(334, 98, 372, 98)
    f.box(376, 46, 216, 104, PALE_GREY)
    f.text(394, 60, "Code checks", 18)
    f.text(394, 88, "Does the new note still\nhave all four facts?", 14)
    f.arrow(596, 76, 640, 48)
    f.arrow(596, 120, 640, 148, RED)
    f.box(644, 14, 256, 62, PALE_GREY)
    f.text(660, 22, "Yes", 16)
    f.text(660, 45, "Pass it on", 14, SOFT)
    f.box(644, 106, 256, 84, PALE_RED, RED)
    f.text(660, 114, "No", 16, RED)
    f.text(660, 138, "“The promised date, 18 December,\nis not in this note.”", 14)
    return f


FIGURES = {"1-clean-note-trap": lambda r, t: trap(t), "2-study-design": lambda r, t: design(), "3-after-three-handoffs": lambda r, t: after_three(r), "4-which-fact-gemini-lost": lambda r, t: gemini_facts(r), "5-follow-up-test": lambda r, t: follow_up(json.loads(FOLLOWUP.read_text(encoding="utf-8"))),
           "6-fact-strip": lambda r, t: fact_strip(), "carousel-notes": lambda r, t: sheets()}


def plans():
    r = json.loads(RESULTS.read_text(encoding="utf-8"))
    texts = {k: n["text"] for k, n in all_notes(DATA).items()} | {c["id"]: c["text"] for c in load_complaints(DATA)}
    return {name: {"elements": draw(r, texts).elements} for name, draw in FIGURES.items()}


def main():
    FOLDER.mkdir(parents=True, exist_ok=True)
    build = ROOT / "research" / "report" / "build"
    build.mkdir(exist_ok=True)
    (build / "plans.json").write_text(json.dumps(plans(), ensure_ascii=False), encoding="utf-8")
    subprocess.run(["node", str(TOOL / "render.mjs"), str(build / "plans.json"), str(FOLDER)], check=True, timeout=120)


if __name__ == "__main__":
    main()
