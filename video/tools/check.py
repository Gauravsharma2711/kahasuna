"""Checks the video's words: subtitle times against the sound of the voice, reading speed, and every number against our files."""
import json, re, sys
lines = json.load(open("video/src/captions.json", encoding="utf-8")); mouth = json.load(open("video/src/mouth.json")); bad = []
for i, l in enumerate(lines):
    text = " ".join(w["w"] for w in l); end = min(l[-1]["e"] + .7, lines[i + 1][0]["s"] - .12 if i + 1 < len(lines) else 1e9); shown = end - l[0]["s"] + .12
    if len(text) / shown > 25: bad.append(f"fast: {text} ({len(text) / shown:.0f} letters a second)")
    if len(text) > 46: bad.append(f"long: {text}")
    for w in l:
        if max(mouth[max(0, int(w["s"] * 30) - 2): int(w["e"] * 30) + 3]) < .08: bad.append(f"no voice at {w['s']}: {w['w']}")
R = lambda p: open(p, encoding="utf-8").read()
proof = json.loads(R("app/proof/results.json")); app = proof["all"]["app"]; status = R("STATUS.md"); trap = R("app/src/data/trap.ts"); irys = R("irys/FINDINGS.md") + R("irys/findings.json")
checks = {"17 of 22": (app["caught"], app["lost"]) == (17, 22), "1 of 138": (app["false_alarms"], app["kept"]) == (1, 138), "40 notes": proof["notes"] == 40, "3 of 7": "3 of 7" in status, "21 of 40, 0 of 40": all(x in R("README.md") + status for x in ("21 of 40", "0 of 40")), "amounts in the notes": all(x in trap for x in ("₹8,900", "₹400", "₹9,300")), "Irys quote": "Datadog reported net income of $485.2 million for the fiscal year ended December 31, 2025" in irys, "filing": "$107.7 million, page 79" in irys, "7 facts": "7 facts with a different amount" in irys, "20 complaints, twice": "20" in status}
for b in bad: print("LOOK", b)
print({k: v for k, v in checks.items() if not v} or f"all {len(checks)} number checks pass"); print(len(lines), "lines,", len(bad), "to look at"); sys.exit(not all(checks.values()))
