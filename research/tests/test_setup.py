"""Checks that the research tools work: read a notes table, count by group, draw a chart."""

import io

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import pandas as pd


def test_table_and_chart_work(tmp_path):
    # Made-up setup data, not a research result.
    csv = 'note_id,group,text\nT1,test,"₹4,999 due"\nT2,test,refund pending\n'
    notes = pd.read_csv(io.StringIO(csv))

    assert notes.loc[0, "text"] == "₹4,999 due"
    counts = notes.groupby("group").size()
    assert counts["test"] == 2

    chart = tmp_path / "chart.png"
    counts.plot.bar()
    plt.savefig(chart)
    plt.close()
    assert chart.stat().st_size > 0
