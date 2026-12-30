"""Builds two pictures from the real app: the link preview (app/src/app/opengraph-image.png) and the app clip (assets/app.gif).

    .venv\\Scripts\\python assets\\app\\build.py https://kahasuna.vercel.app/

The clip shows the made-up sample, with its real speed. Run it again after the first screen changes.
"""

import json
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image, ImageChops

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent


def gif(folder, target):
    files, times = sorted(folder.glob("clip-*.png")), json.loads((folder / "times.json").read_text())
    # One palette for the whole clip, so flat colours do not flicker
    sample = [Image.open(files[i * (len(files) - 1) // 7]).convert("RGB") for i in range(8)]
    sheet = Image.new("RGB", (sample[0].width * 8, sample[0].height))
    for i, picture in enumerate(sample):
        sheet.paste(picture, (i * picture.width, 0))
    palette = sheet.quantize(colors=255, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    frames, lasts = [], []
    for i, file in enumerate(files):
        frame, last = Image.open(file).convert("RGB").quantize(palette=palette, dither=Image.Dither.NONE), times[i + 1] - times[i]
        if frames and not ImageChops.difference(frames[-1], frame).getbbox():
            lasts[-1] += last
        else:
            frames.append(frame)
            lasts.append(last)
    frames[0].save(target, save_all=True, append_images=frames[1:], duration=[round(t, -1) for t in lasts], loop=0, disposal=1)
    print(f"{target.name}: {len(frames)} frames, {sum(lasts) / 1000:.1f} seconds, {frames[0].size}, {target.stat().st_size / 1e6:.2f} MB")


def main():
    with tempfile.TemporaryDirectory() as folder:
        subprocess.run(["node", str(HERE / "capture.mjs"), sys.argv[1], folder], check=True, timeout=120)
        preview = ROOT / "app/src/app/opengraph-image.png"
        Image.open(Path(folder) / "preview.png").convert("RGB").quantize(colors=256, dither=Image.Dither.NONE).save(preview, optimize=True)
        print(f"{preview.name}: {preview.stat().st_size / 1e3:.0f} KB")
        gif(Path(folder), ROOT / "assets/app.gif")


if __name__ == "__main__":
    main()
