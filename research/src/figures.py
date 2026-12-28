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
INK, SOFT, GRID, GREY = "#1e1e24", "#565660", "#e3e3e8", "#a3a3ab"
# Excalidraw's own light fills, each with its dark outline. One fact has one colour in every figure.
AMOUNT, DATE, REFERENCE, REQUEST = ("#ffd8a8", "#e8590c"), ("#fcc2d7", "#c2255c"), ("#d0bfff", "#6741d9"), ("#b2f2bb", "#2b8a3e")
SKY, TEAL, SUN, SAND = ("#a5d8ff", "#1971c2"), ("#96f2d7", "#099268"), ("#ffec99", "#e67700"), ("#eaddd7", "#846358")
PALE_SKY, PALE_SUN, PALE_PINK, PALE_ORANGE, PALE_TEAL = "#e7f5ff", "#fff9db", "#fff0f6", "#fff4e6", "#e6fcf5"
FACT_COLOURS = {"amount": AMOUNT, "promised_date": DATE, "reference": REFERENCE, "request": REQUEST, "other_amount": (PALE_ORANGE, AMOUNT[1]), "other_date": (PALE_PINK, DATE[1])}
GROUP_COLOURS = {"irys": SKY, "chatgpt": SKY, "claude": SKY, "gemini": SUN, "gemini_list": TEAL, "people": SAND}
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

    def dot(self, x, y, size=11, color=INK, fill=None):
        self.add("ellipse", x - size / 2, y - size / 2, width=size, height=size, backgroundColor=fill or color, strokeColor=color, roughness=0)

    def area(self, points, fill):
        """A filled shape with no outline."""
        self.line(*points, points[0], color="transparent")
        self.elements[-1].update(backgroundColor=fill, fillStyle="solid")

    def person(self, x, y, colours):
        """A small person, 28 wide and 30 high."""
        fill, dark = colours
        shoulders = [(0, 30), (1, 23), (5, 18), (10, 16), (18, 16), (23, 18), (27, 23), (28, 30), (0, 30)]
        self.line(*((x + a, y + b) for a, b in shoulders), color=dark)
        self.elements[-1].update(backgroundColor=fill)
        self.dot(x + 14, y + 7, 14, dark, "#ffffff")

    def robot(self, x, y, colours):
        """A small robot, 28 wide and 30 high."""
        fill, dark = colours
        self.line((x + 14, y + 8), (x + 14, y + 3), color=dark, width=2)
        self.dot(x + 14, y + 2, 5, dark)
        self.box(x, y + 8, 28, 22, fill, dark, roughness=0)
        for eye in (9, 19):
            self.dot(x + eye, y + 17, 5, dark)
        self.line((x + 10, y + 24), (x + 18, y + 24), color=dark, width=2)

    def tick(self, x, y, colours):
        self.dot(x + 11, y + 11, 22, colours[1], colours[0])
        self.line((x + 6, y + 11), (x + 10, y + 15), (x + 16, y + 7), color=colours[1], width=2)

    def cross(self, x, y, colours):
        self.dot(x + 11, y + 11, 22, colours[1], colours[0])
        self.line((x + 7, y + 7), (x + 15, y + 15), color=colours[1], width=2)
        self.line((x + 15, y + 7), (x + 7, y + 15), color=colours[1], width=2)


def words(texts, source, lines):
    """A quote split over lines. It must be in the source word for word."""
    if " ".join(" ".join(lines).split()) not in " ".join(texts[source].replace("**", "").split()):
        raise ValueError(f"Not word for word in {source}: {lines}")
    return "\n".join(lines)


def of(s):
    return f"{s['kept']} of {s['facts']}"


def one_sentence(r):
    """Figure 1: the main finding. One small sheet for each final note, with and without the added sentence."""
    f = Figure()
    panels = (("plain", "Without the sentence", PALE_SUN, SUN), ("reminder", "With the sentence", PALE_TEAL, TEAL))
    for i, (arm, title, paper, colours) in enumerate(panels):
        after, x = r["counted_after_seeing_the_results"][arm], i * 462
        lost = after["notes"] - after["kept_amount_promised_date_and_reference"]
        f.box(x, 0, 438, 172, paper, colours[1])
        f.text(x + 18, 12, title, 18)
        f.text(x + 18, 46, f"{lost} of {after['notes']}", 38, DATE[1] if lost else TEAL[1])
        f.text(x + 18, 104, "final notes lost or\nchanged a key fact", 15)
        for n in range(after["notes"]):
            bad = n < lost
            f.box(x + 196 + (n % 10) * 23, 48 + (n // 10) * 28, 17, 21, *(DATE if bad else ("#ffffff", GREY)), round=False)
    return f


def trap(texts):
    """Figure 2: one complaint, three notes."""
    f, q = Figure(rough=1), lambda source, *lines: words(texts, source, lines)
    cards = [("Customer writes", "Made-up complaint", "“" + q("C01", "Neha, told me the money", "would reach me", "by 18 December.") + "”", True),
             ("AI note 1", "Sees the complaint", "“" + q("gemini-C01-r1-h1", "UPI refund of ₹3,849", "is overdue, despite Neha’s", "Dec 18 promise.") + "”", True),
             ("AI note 2", "Sees only note 1", "“" + q("gemini-C01-r1-h2", "UPI refund of ₹3,849", "is severely overdue", "(broken promise by Neha", "on Dec 18).") + "”", True),
             ("AI note 3", "Sees only note 2", "“" + q("gemini-C01-r1-h3", "Customer is furious over", "severe refund delays", "(broken promises)") + "” […]\n“" + q("gemini-C01-r1-h3", "process the full ₹3,849", "UPI refund") + "”", False)]
    w, gap = 207, 24
    looks = ((PALE_SKY, SKY), (PALE_SUN, SUN), (PALE_SUN, SUN), (PALE_PINK, DATE))
    for i, ((title, under, said, kept), (paper, colours)) in enumerate(zip(cards, looks)):
        x = i * (w + gap)
        f.box(x, 0, w, 262, paper, colours[1])
        (f.robot if i else f.person)(x + w - 45, 14, colours)
        f.text(x + 15, 13, title, 18)
        f.text(x + 15, 40, under, 14, SOFT)
        f.text(x + 15, 72, said, 14)
        f.box(x + 13, 184, w - 26, 28, AMOUNT[0], AMOUNT[1], "Amount: ₹3,849", 14, roughness=0)
        if kept:
            f.box(x + 13, 220, w - 26, 28, DATE[0], DATE[1], "Promised: 18 December", 14, roughness=0)
        else:
            f.box(x + 13, 220, w - 26, 28, DATE[1], DATE[1], "Promised date: missing", 14, "#ffffff", roughness=0)
        if i:
            f.arrow(x - gap + 2, 131, x - 3, 131)
    return f


def design():
    """Figure 3: how one chain works, who writes, and how it is scored."""
    f = Figure(rough=1)
    f.box(0, 0, 226, 196, PALE_SKY, SKY[1])
    f.person(182, 13, SKY)
    f.text(16, 13, "10 complaints", 18)
    f.text(16, 40, "5 English, 5 Hinglish", 14, SOFT)
    f.text(16, 63, "4 must-keep facts:", 14)
    for i, (name, kind, across) in enumerate((("Amount", "amount", 80), ("Promised date", "promised_date", 108), ("Reference", "reference", 80), ("Request", "request", 108))):
        f.box(14 + (i % 2) * 86, 84 + (i // 2) * 32, across, 29, *FACT_COLOURS[kind], name, 14, roughness=0)
    f.text(16, 152, "6 other facts, such as\na second date or amount", 14, SOFT)
    w, gap = 190, 35
    steps = (("Handoff 1", "The writer sees the\nfull complaint", PALE_SUN, SUN), ("Handoff 2", "A new writer sees\nonly note 1", PALE_SUN, SUN), ("Handoff 3", "A new writer sees\nonly note 2", PALE_SUN, SUN))
    for i, (title, sees, paper, colours) in enumerate(steps):
        x = 226 + gap + i * (w + gap)
        f.box(x, 0, w, 122, paper, colours[1])
        f.text(x + 16, 13, title, 18)
        f.text(x + 16, 39, sees, 14, SOFT)
        f.box(x + 14, 84, 84, 28, colours[0], colours[1], f"Note {i + 1}", 14, roughness=0)
        f.robot(x + 108, 81, colours)
        f.person(x + 144, 81, colours)
        f.arrow(x - gap + 3, 60, x - 4, 60)
        f.arrow(x + 56, 125, x + 56, 150, TEAL[1])
    f.box(226 + gap, 154, 3 * w + 2 * gap, 42, PALE_TEAL, TEAL[1], "Every note is compared with the original complaint, not with the last note", 15)
    f.arrow(229, 175, 226 + gap - 4, 175, TEAL[1])
    f.text(0, 218, "Six groups, 300 notes", 16)
    groups = [("irys", "Irys", "30 notes"), ("chatgpt", "ChatGPT", "30 notes"), ("claude", "Claude", "30 notes"), ("gemini", "Gemini", "90 notes, 3 runs"), ("gemini_list", "Gemini + fact list", "90 notes, 3 runs"), ("people", "People", "30 notes")]
    w, gap = 138, 14.4
    for i, (code, name, notes) in enumerate(groups):
        x = i * (w + gap)
        f.box(x, 246, w, 56, *GROUP_COLOURS[code], roughness=0)
        f.text(x + w / 2, 253, name, 14, INK, "center")
        f.text(x + w / 2, 276, notes, 14, INK, "center")
    return f


def scale(f, left, width, top, bottom):
    """A light 0 to 100% scale for bars."""
    for p in (0, 25, 50, 75, 100):
        x = left + width * p / 100
        f.line((x, top), (x, bottom), color=GREY if p == 0 else GRID)
        f.text(x, bottom + 5, f"{p}%", 14, SOFT, "center")


def after_three(r):
    """Figure 4: must-keep facts kept after three handoffs, with the 95% range."""
    f, left, width, step, tall = Figure(), 190, 540, 38, 20
    scale(f, left, width, 0, step * len(NAMES))
    for i, (g, name) in enumerate(NAMES.items()):
        s, y = r["kept_by_handoff"][g]["3"], i * step + 9
        f.text(left - 14, y - 1, name, 16, INK, "right")
        f.box(left, y, width * s["percent"] / 100, tall, *GROUP_COLOURS[g], round=False)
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
        f.box(x, y, w, h, "#ffffff" if note["promised_date"] else PALE_PINK, GREY if note["promised_date"] else DATE[1], round=False)
        for part, fact in ((0.2, "amount"), (0.58, "promised_date")):
            fill, dark = FACT_COLOURS[fact]
            f.box(x + w * 0.16, y + h * part, w * 0.68, h * 0.22, fill if note[fact] else "#ffffff", dark, round=False, **({} if note[fact] else {"strokeStyle": "dotted"}))


def sheets():
    """The 30 notes for the carousel."""
    f = Figure()
    grid(f, 0, 0, 72, 86, 20, 20, 10)
    return f


def gemini_facts(r):
    """Figure 5: which fact Gemini lost, by handoff (left) and in every final note (right)."""
    f, by = Figure(), r["audit"]["gemini_by_type_and_handoff"]
    left, top, width, height = 44, 34, 250, 250
    f.text(0, -4, "(a) Kept after each handoff", 16)
    at = lambda p: top + height * (1 - p / 100)
    for p in (0, 25, 50, 75, 100):
        f.line((left, at(p)), (left + width, at(p)), color=GREY if p == 0 else GRID)
        f.text(left - 8, at(p) - 9, f"{p}%", 14, SOFT, "right")
    path = lambda t: [(left, at(100))] + [(left + width * h / 3, at(100 * by[t][str(h)]["kept"] / by[t][str(h)]["facts"])) for h in (1, 2, 3)]
    f.area([(left, at(0)), *path("promised_date"), (left + width, at(0))], PALE_PINK)
    ends = {t: at(100 * by[t]["3"]["kept"] / by[t]["3"]["facts"]) for t in FACTS}
    places = spread(ends.values(), 32)
    for t, name in FACTS.items():
        fill, dark = FACT_COLOURS[t]
        f.line(*path(t), color=dark, width=3 if t == "promised_date" else 2)
        for x, y in path(t)[1:]:
            f.dot(x, y, 12 if t == "promised_date" else 10, dark, fill)
        f.box(left + width + 16, places[ends[t]] - (28 if t != "promised_date" else 14), 196, 28, fill, dark, f"{name}: {of(by[t]['3'])}", 14)
    for i, name in enumerate(("Start", "1", "2", "3")):
        f.text(left + width * i / 3, top + height + 7, name, 14, SOFT, "center")
    f.text(left + width / 2, top + height + 26, "Handoff", 14, SOFT, "center")

    x0, w, h, gy = 540, 27, 33, 12
    f.text(x0, -4, "(b) The 30 notes after handoff 3", 16)
    grid(f, x0, 34, w, h, 10, gy, 10)
    y = 34 + 3 * (h + gy) + 14
    gone = r["promised_date_not_kept_after_3"]["gemini"]
    for i, (kind, kept, name) in enumerate((("amount", True, "Amount kept"), ("promised_date", True, "Promised date kept"), ("promised_date", False, "Promised date not kept"))):
        fill, dark = FACT_COLOURS[kind]
        f.box(x0, y + i * 24 + 3, 26, 11, fill if kept else "#ffffff", dark, round=False, **({} if kept else {"strokeStyle": "dotted"}))
        f.text(x0 + 38, y + i * 24 - 1, name, 14)
    f.box(x0, y + 80, 360, 52, PALE_PINK, DATE[1])
    f.text(x0 + 16, y + 86, f"{gone['date_not_kept']} of {gone['notes']} notes lost the promised date.\nAll {gone['amount_still_kept']} of them still had the amount.", 15)
    return f


FOLLOW_FACTS = {"amount": "Main amount", "other_amount": "Other amount", "reference": "Reference number", "promised_date": "Promised date", "other_date": "Other date"}
ARM_NAMES = {"plain": "Plain prompt", "reminder": "General reminder", "original": "Original attached"}


def follow_up(r):
    """Figure 6: the follow-up test, one panel for each version of the prompt."""
    f, left, width, step, tall = Figure(), 154, 198, 33, 21
    papers = {"plain": (PALE_SUN, SUN[1]), "reminder": (PALE_TEAL, TEAL[1]), "original": (PALE_SKY, SKY[1])}
    for i, (arm, title) in enumerate(ARM_NAMES.items()):
        x, top = left + i * (width + 60), 40
        f.box(x - 20, 0, width + 48, 238, *papers[arm])
        f.text(x, 10, title, 17)
        for p in (0, 50, 100):
            f.line((x + width * p / 100, top), (x + width * p / 100, top + step * 5), color=GREY if p == 0 else "#cfcfd6")
            f.text(x + width * p / 100, top + step * 5 + 7, f"{p}%", 14, SOFT, "center")
        for j, (fact, name) in enumerate(FOLLOW_FACTS.items()):
            s, y = r["kept"][arm][fact]["3"], top + j * step + 6
            if i == 0:
                f.text(left - 30, y, name, 15, INK, "right")
            if s["kept"]:
                f.box(x, y, width * s["percent"] / 100, tall, *FACT_COLOURS[fact], round=False)
            f.text(x + 8, y, of(s), 14)
    return f


def fact_strip():
    """Figure 7: a design idea, not something we tested."""
    f = Figure(rough=1)
    f.box(0, 0, 330, 196, PALE_SUN, SUN[1])
    f.robot(286, 13, SUN)
    f.text(18, 13, "Every handover note", 18)
    f.text(18, 42, "The note itself can be rewritten freely.", 14, SOFT)
    f.box(14, 74, 302, 108, "#ffffff", TEAL[1])
    f.text(28, 81, "Fact strip: copied by code, never rewritten", 14, TEAL[1])
    for i, (kind, said) in enumerate((("amount", "₹3,849"), ("promised_date", "18 December"), ("reference", "ZVK-748213"), ("request", "Refund to UPI"))):
        x, y = 26 + (i % 2) * 142, 106 + (i // 2) * 35
        f.box(x, y, 136, 28, *FACT_COLOURS[kind], said, 14, roughness=0)
    f.arrow(334, 98, 372, 98)
    f.box(376, 46, 216, 104, PALE_SKY, SKY[1])
    f.text(394, 60, "Code checks", 18)
    f.text(394, 88, "Does the new note still\nhave all four facts?", 14)
    f.arrow(596, 76, 640, 48, TEAL[1])
    f.arrow(596, 120, 640, 148, DATE[1])
    f.box(644, 14, 256, 62, PALE_TEAL, TEAL[1])
    f.tick(860, 24, TEAL)
    f.text(660, 22, "Yes", 16)
    f.text(660, 45, "Pass it on", 14, SOFT)
    f.box(644, 106, 256, 84, PALE_PINK, DATE[1])
    f.cross(860, 114, DATE)
    f.text(660, 114, "No", 16)
    f.text(660, 138, "“The promised date, 18 December,\nis not in this note.”", 14)
    return f


FIGURES = {"1-one-sentence": lambda r, t: one_sentence(json.loads(FOLLOWUP.read_text(encoding="utf-8"))),
           "2-clean-note-trap": lambda r, t: trap(t), "3-study-design": lambda r, t: design(), "4-after-three-handoffs": lambda r, t: after_three(r), "5-which-fact-gemini-lost": lambda r, t: gemini_facts(r), "6-follow-up-test": lambda r, t: follow_up(json.loads(FOLLOWUP.read_text(encoding="utf-8"))),
           "7-fact-strip": lambda r, t: fact_strip(), "carousel-notes": lambda r, t: sheets()}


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
