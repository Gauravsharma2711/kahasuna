"""Makes the paper sounds and the clean voice track. All sounds are calculated here, so nothing has a copyright."""
import sys, wave
import numpy as np
R = 48000; rng = np.random.default_rng(7)
def save(name, x, level):
    x = x / np.abs(x).max() * level; w = wave.open(f"public/{name}.wav", "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((x * 32767).astype(np.int16).tobytes()); w.close()
def band(x, low, high):
    f = np.fft.rfft(x); q = np.fft.rfftfreq(len(x), 1 / R); f *= 1 / (1 + (low / np.maximum(q, 1)) ** 4) / (1 + (q / high) ** 4); return np.fft.irfft(f, len(x))
def noise(s): return rng.normal(size=int(s * R))
def t(s): return np.arange(int(s * R)) / R
a = t(.42); save("slide", band(noise(.42), 900, 5200) * np.sin(np.pi * a / .42) ** 1.6 * (1 + .35 * band(noise(.42), 5, 40) * 20), .5)
a = t(.2); save("land", band(noise(.2), 90, 900) * np.exp(-a * 42) + .8 * np.sin(2 * np.pi * 95 * a) * np.exp(-a * 38), .6)
a = t(.5); crackle = (rng.random(len(a)) < .012) * rng.normal(size=len(a)) * 9; save("tear", band(noise(.5) * .5 + crackle, 1500, 9000) * np.minimum(a / .03, 1) * np.exp(-a * 3.2), .55)
a = t(.16); save("stamp", np.sin(2 * np.pi * 70 * a) * np.exp(-a * 30) + .5 * band(noise(.16), 200, 2500) * np.exp(-a * 60), .75)
a = t(.05); save("tap", band(noise(.05), 1200, 6000) * np.exp(-a * 130), .5)
a = t(.9); save("walk", band(noise(.9), 300, 2600) * np.sin(np.pi * a / .9) ** 2, .35)
