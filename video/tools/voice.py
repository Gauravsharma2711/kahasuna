"""Cleans the voice note: less hum and hiss, even loudness. Writes public/voice.wav and src/mouth.json (how far the parrot opens its beak in each picture)."""
import json, sys, wave
import av, numpy as np
STEPS = [("highpass", "f=75"), ("afftdn", "nr=10:nf=-42"), ("acompressor", "threshold=0.1:ratio=2.5:attack=8:release=160"), ("loudnorm", "I=-15:TP=-1.5:LRA=9"), ("aresample", "48000"), ("aformat", "sample_fmts=s16:channel_layouts=mono")]
source = av.open(sys.argv[1]); track = source.streams.audio[0]
graph = av.filter.Graph(); last = graph.add_abuffer(template=track)
for name, options in STEPS:
    step = graph.add(name, options); last.link_to(step); last = step
end = graph.add("abuffersink"); last.link_to(end); graph.configure()
parts = []
def pull():
    while True:
        try: parts.append(graph.pull().to_ndarray().reshape(-1))
        except (BlockingIOError, EOFError, av.error.EOFError): return
for frame in source.decode(track): graph.push(frame); pull()
graph.push(None); pull()
x = np.concatenate(parts)
w = wave.open("public/voice.wav", "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(48000); w.writeframes(x.astype(np.int16).tobytes()); w.close()
f = x / 32768; n = 1600; r = np.sqrt((f[: len(f) // n * n].reshape(-1, n) ** 2).mean(1))
m = np.convolve(np.clip((r - 0.03) / 0.2, 0, 1), [0.25, 0.5, 0.25], "same")
json.dump([round(float(v), 2) for v in m], open("src/mouth.json", "w"))
print(f"{len(f) / 48000:.2f} seconds, peak {np.abs(f).max():.2f}, noise {20 * np.log10(np.percentile(r, 5) + 1e-6):.0f} dB, speech {20 * np.log10(np.percentile(r, 90)):.0f} dB")
