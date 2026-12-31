"""Puts the checked subtitle lines (src/captions.txt) on the word times that the speech reader found. Writes src/captions.json."""
import difflib, json, re, sys
heard = json.load(open(sys.argv[1], encoding="utf-8"))
key = lambda w: re.sub(r"[^a-z0-9]", "", w.lower().replace("seven", "7").replace("’s", "").replace("'s", ""))
# "8 ,900 rupees" is one word in the subtitles: ₹8,900
words = []
for w in heard:
    k = key(w["w"])
    if words and w["w"].startswith((",", "-")): words[-1].update(k=words[-1]["k"] + k, e=w["e"]); continue
    if words and k in ("rupees", "rupee"): words[-1]["e"] = w["e"]; continue
    words.append(dict(k=k, s=w["s"], e=w["e"]))
lines = [l.split() for l in open("src/captions.txt", encoding="utf-8").read().splitlines() if l.strip()]
flat = [(i, w) for i, l in enumerate(lines) for w in l]
times = [None] * len(flat); unsure = []
for op, a, b, c, d in difflib.SequenceMatcher(None, [key(w) for _, w in flat], [w["k"] for w in words], autojunk=False).get_opcodes():
    if op == "equal" or (op == "replace" and b - a == d - c):
        for x, y in zip(range(a, b), range(c, d)): times[x] = (words[y]["s"], words[y]["e"])
    if op != "equal": unsure.append((" ".join(w for _, w in flat[a:b]), " ".join(w["k"] for w in words[c:d]), round(words[min(c, len(words) - 1)]["s"], 1)))
    if op == "replace" and b - a != d - c:
        s, e = words[c]["s"], words[d - 1]["e"]
        for n, x in enumerate(range(a, b)): times[x] = (s + (e - s) * n / (b - a), s + (e - s) * (n + 1) / (b - a))
for x, t in enumerate(times):
    if t is None:
        s = times[x - 1][1]; nxt = next(t[0] for t in times[x + 1:] if t); times[x] = (s, max(s, min(nxt, s + 0.2)))
out = []
for i, l in enumerate(lines):
    out.append([dict(w=w, s=round(times[x][0], 2), e=round(times[x][1], 2)) for x, (j, w) in enumerate(flat) if j == i])
# Heard late by the reader; these times come from the sound itself (tools/voice.py, mouth.json)
for w, (s, e) in zip(next(l for l in out if l[-1]["w"] == "it?")[-5:], [(140.96, 141.15), (141.54, 141.68), (141.68, 141.82), (141.82, 142.0), (142.0, 142.2)]): w.update(s=s, e=e)
flat_s = [w["s"] for l in out for w in l]
assert flat_s == sorted(flat_s), "times go backwards"
json.dump(out, open("src/captions.json", "w", encoding="utf-8"), ensure_ascii=False)
for u in unsure: print(u)
print(len(out), "lines; longest", max(sum(len(w["w"]) + 1 for w in l) for l in out), "characters; shortest on screen", min(round(l[-1]["e"] - l[0]["s"], 2) for l in out))
