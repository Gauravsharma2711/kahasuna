"""The three charts for phase R8, drawn only from research/output/results.json.

    .venv\\Scripts\\python research\\src\\charts.py
"""

import json
import sys
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt

sys.path.insert(0, str(Path(__file__).resolve().parent))
from findings import RESULTS

FOLDER = RESULTS.parent / "charts"
INK, SOFT, GRID, AXIS, BLUE, ORANGE, PALE = "#191919", "#666666", "#e7e7e7", "#c2c2c2", "#257de0", "#f47230", "#c2c2c2"
NAMES = {"irys": "Irys", "chatgpt": "ChatGPT", "claude": "Claude", "gemini": "Gemini", "gemini_list": "Gemini + fact list", "people": "People, from memory"}
FACTS = {"amount": "Amount", "promised_date": "Promised date", "reference": "Reference number", "request": "Request"}
plt.rcParams.update({"font.family": ["Segoe UI", "DejaVu Sans"], "font.size": 12, "text.color": INK, "axes.edgecolor": AXIS, "axes.labelcolor": SOFT,
                     "xtick.color": SOFT, "ytick.color": SOFT, "axes.spines.top": False, "axes.spines.right": False, "axes.axisbelow": True,
                     "xtick.major.size": 0, "ytick.major.size": 0, "svg.fonttype": "path", "svg.hashsalt": "kahasuna"})


def frame(fig, title, subtitle, note):
    h = fig.get_figheight()
    fig.text(0.03, 1 - 0.22 / h, title, fontsize=18, fontweight="semibold", va="top")
    fig.text(0.03, 1 - 0.68 / h, subtitle, fontsize=12, color=SOFT, va="top")
    fig.text(0.03, 0.16 / h, note, fontsize=10, color=SOFT, va="bottom", linespacing=1.5)


def percent_axis(axis):
    axis.set_ticks([0, 25, 50, 75, 100], ["0%", "25%", "50%", "75%", "100%"])


def of(s):
    return f"{s['kept']} of {s['facts']}"


def survival(r, bare=False):
    """Small multiples: one group in colour, the others in grey for context. A bare chart has no title or note, for the report."""
    fig, axes = plt.subplots(2, 3, figsize=(8.6, 5.3) if bare else (11, 7.6), sharex=True, sharey=True)
    data = {g: [100] + [r["kept_by_handoff"][g][h]["percent"] for h in "123"] for g in NAMES}
    for ax, g in zip(axes.flat, NAMES):
        for other in NAMES:
            if other != g:
                ax.plot(range(4), data[other], color=GRID, lw=1.5, zorder=1)
        last = r["kept_by_handoff"][g]["3"]
        ax.plot([3, 3], last["range"], color=BLUE, lw=6, alpha=0.25, solid_capstyle="round", zorder=2)
        ax.plot(range(4), data[g], color=BLUE, lw=2, solid_joinstyle="round", zorder=3)
        ax.scatter(3, data[g][3], s=70, color=BLUE, edgecolor="white", linewidth=2, zorder=4)
        ax.set_title(NAMES[g], loc="left", fontsize=13, fontweight="semibold", color=INK, pad=12)
        ax.annotate(of(last), (3, last["range"][0]), (0, -10), textcoords="offset points", ha="center", va="top", fontsize=12, color=INK,
                    bbox={"facecolor": "white", "edgecolor": "none", "pad": 1.5}, zorder=5)
        ax.set(xlim=(-0.15, 3.45), ylim=(0, 106))
        ax.set_xticks(range(4), ["Start", "1", "2", "3"])
        percent_axis(ax.yaxis)
        ax.grid(axis="y", color=GRID, lw=0.8)
        ax.spines["left"].set_visible(False)
    if bare:
        for ax in axes.flat:
            ax.tick_params(axis="x", pad=9)
        fig.supxlabel("Handoffs", fontsize=12, color=SOFT, y=0.005)
        fig.subplots_adjust(left=0.075, right=0.985, top=0.93, bottom=0.13, hspace=0.36, wspace=0.12)
        return fig
    fig.supxlabel("Handoffs", fontsize=12, color=SOFT, y=0.125)
    frame(fig, "How many must-keep facts survived each handoff", "Share of amounts, promised dates, reference numbers and requests kept, compared with the original complaint",
          "10 made-up complaints, 4 facts each. Gemini ran 3 times. The pale bar is the 95% range after handoff 3. Grey lines are the other groups.\n"
          "Small rises come from uneven scoring of requests. People retold from memory; AIs had the text in front of them.")
    fig.subplots_adjust(left=0.07, right=0.97, top=0.80, bottom=0.205, hspace=0.38, wspace=0.12)
    return fig


def people_beside_ai(r, bare=False):
    fig, ax = plt.subplots(figsize=(8.6, 3.1) if bare else (11, 5.6))
    for i, g in enumerate(NAMES):
        s = r["kept_by_handoff"][g]["3"]
        ax.barh(i, s["percent"], height=0.42, color=ORANGE if g == "people" else BLUE, zorder=2)
        if s["range"][0] != s["range"][1]:
            ax.plot(s["range"], [i, i], color=INK, lw=1.5, zorder=3, clip_on=False)
            for x in s["range"]:
                ax.plot([x, x], [i - 0.09, i + 0.09], color=INK, lw=1.5, zorder=3, clip_on=False)
        ax.text(103, i, of(s), va="center", fontsize=12.5)
    ax.set_yticks(range(len(NAMES)), NAMES.values(), fontsize=12.5, color=INK)
    ax.invert_yaxis()
    ax.set_xlim(0, 100)
    percent_axis(ax.xaxis)
    ax.grid(axis="x", color=GRID, lw=0.8)
    ax.spines["bottom"].set_visible(False)
    if bare:
        fig.subplots_adjust(left=0.215, right=0.875, top=0.985, bottom=0.105)
        return fig
    frame(fig, "Facts kept after three handoffs: people beside AI", "Not a contest: people read the message once and retold it from memory, while AIs had the text in front of them",
          "10 made-up complaints, 4 must-keep facts each; all 10 WhatsApp chains finished. Gemini ran 3 times. Black lines show the 95% range.\n"
          "Where no line is shown, every fact was kept, so the range has no width. This does not rank the AI companies.")
    fig.subplots_adjust(left=0.19, right=0.89, top=0.80, bottom=0.20)
    return fig


def fact_list(r, bare=False):
    fig, (top, low) = plt.subplots(2, 1, figsize=(8.6, 4.5) if bare else (11, 7.4), gridspec_kw={"height_ratios": [4, 1.25]})
    without, given = r["by_fact_after_3"]["gemini"], r["by_fact_after_3"]["gemini_list"]
    other = r["other_six_facts"]["ai_scored_by_handoff"]
    rows = {top: [(FACTS[t], without[t], given[t]) for t in FACTS], low: [("Six other facts", other["gemini"]["3"], other["gemini_list"]["3"])]}
    for ax, items in rows.items():
        for i, (name, a, b) in enumerate(items):
            ax.plot([a["percent"], b["percent"]], [i, i], color=GRID, lw=6, solid_capstyle="round", zorder=1)
            ax.scatter(a["percent"], i, s=120, color=PALE, edgecolor="white", linewidth=2, zorder=3, label="Without the list" if ax is top and i == 0 else None)
            ax.scatter(b["percent"], i, s=120, color=BLUE, edgecolor="white", linewidth=2, zorder=3, label="With the list" if ax is top and i == 0 else None)
            for s, side in ((a, -1 if a["percent"] < b["percent"] else 1), (b, 1 if a["percent"] < b["percent"] else -1)):
                ax.annotate(of(s), (s["percent"], i), (13 * side, 0), textcoords="offset points", ha="left" if side > 0 else "right", va="center", fontsize=12)
        ax.set_yticks(range(len(items)), [i[0] for i in items], fontsize=12.5, color=INK)
        ax.set(xlim=(0, 112), ylim=(len(items) - 0.4, -0.6))
        percent_axis(ax.xaxis)
        ax.grid(axis="x", color=GRID, lw=0.8)
        ax.spines[["left", "bottom"]].set_visible(False)
    top.tick_params(labelbottom=False)
    top.set_title("The four facts on the list", loc="left", fontsize=13, fontweight="semibold", pad=10)
    low.set_title("Everything else in the complaint (scored by AI)", loc="left", fontsize=13, fontweight="semibold", pad=10)
    fig.legend(*top.get_legend_handles_labels(), loc="upper left", bbox_to_anchor=(0.0, 1.0) if bare else (0.02, 0.875), ncols=2, frameon=False, fontsize=12, handletextpad=0.2)
    if bare:
        fig.subplots_adjust(left=0.20, right=0.985, top=0.83, bottom=0.075, hspace=0.42)
        return fig
    frame(fig, "The list protected its four facts, but other details survived less often", "Share of facts kept after three Gemini handoffs, with and without a four-line fact list added to every prompt",
          "Gemini 3.5 Flash-Lite, 10 made-up complaints, 3 runs each. The list was added again at every handoff.\n"
          "Code scored most amounts, dates and reference numbers. A person scored the requests. Gemini scored the six other facts.")
    fig.subplots_adjust(left=0.18, right=0.97, top=0.76, bottom=0.165, hspace=0.42)
    return fig


CHARTS = (("1_survival_by_handoff", survival), ("2_people_beside_ai", people_beside_ai), ("3_with_and_without_the_list", fact_list))


def main():
    result = json.loads(RESULTS.read_text(encoding="utf-8"))
    FOLDER.mkdir(exist_ok=True)
    for name, draw in CHARTS:
        fig = draw(result)
        for kind in ("png", "svg"):
            fig.savefig(FOLDER / f"{name}.{kind}", dpi=200, facecolor="white", metadata={"Date": None} if kind == "svg" else None)
        plt.close(fig)
        print(name)


if __name__ == "__main__":
    main()
