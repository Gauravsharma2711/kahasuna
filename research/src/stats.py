"""Exact tests for small samples. The unit is always a whole complaint, never a single fact."""

from collections import Counter
from fractions import Fraction


def sign_flip(gaps):
    """Two-sided exact sign-flip test. If two conditions were the same, each complaint's gap could as easily have the other sign."""
    ways = Counter({0: 1})
    for gap in map(Fraction, gaps):
        step = Counter()
        for total, count in ways.items():
            step[total + gap] += count
            step[total - gap] += count
        ways = step
    seen = abs(sum(map(Fraction, gaps)))
    return sum(count for total, count in ways.items() if abs(total) >= seen) / 2 ** len(gaps)


def holm(ps):
    """Holm's correction for several tests."""
    out, highest = [0.0] * len(ps), 0.0
    for rank, i in enumerate(sorted(range(len(ps)), key=ps.__getitem__)):
        highest = max(highest, min(1.0, (len(ps) - rank) * ps[i]))
        out[i] = highest
    return out


def most_unseen(units, confidence=0.95):
    """The highest true rate of trouble that would still show none in this many units, this often: (1 - rate) ** units = 1 - confidence."""
    return 1 - (1 - confidence) ** (1 / units)
