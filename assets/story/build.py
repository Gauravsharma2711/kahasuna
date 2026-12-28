"""Builds the README story from story.html: the GIF, a still picture of all six scenes, and the GitHub social preview.

    npm install --prefix assets/story
    .venv\\Scripts\\python assets\\story\\build.py

If the GIF gets too big, lower RATE or STEPS. Do not make the text smaller.
"""

import shutil
import subprocess
from pathlib import Path

from PIL import Image, ImageChops

HERE = Path(__file__).resolve().parent
FRAMES = HERE / "frames"
WIDTH, HEIGHT, RATE, STEPS = 1200, 750, 20, 7
NAVY, SKY, CLOUD, WHITE = (21, 23, 61), (142, 214, 255), (201, 236, 255), (255, 255, 255)
PINK, LIME, YELLOW, PURPLE = (255, 142, 198), (201, 242, 75), (255, 219, 61), (187, 164, 255)


def capture(*arguments):
    subprocess.run(["node", str(HERE / "capture.mjs"), *map(str, arguments)], check=True, timeout=180)


def palette():
    """The eight colours and the soft edges between them. An exact palette keeps flat areas flat and text sharp."""
    mix = lambda a, b, steps: [tuple(round(x + (y - x) * i / (steps + 1)) for x, y in zip(a, b)) for i in range(1, steps + 1)]
    papers = [SKY, CLOUD, WHITE, PINK, LIME, YELLOW, PURPLE]
    colours = [NAVY, *papers, *(c for paper in papers for c in mix(NAVY, paper, STEPS)), *mix(SKY, CLOUD, 2)]
    image = Image.new("P", (1, 1))
    image.putpalette([v for c in colours for v in c] + list(NAVY) * (256 - len(colours)))
    return image


def gif(target):
    colours, frames, times = palette(), [], []
    for file in sorted(FRAMES.glob("*.png")):
        frame = Image.open(file).convert("RGB").quantize(palette=colours, dither=Image.Dither.NONE)
        if frames and not ImageChops.difference(frames[-1].convert("RGB"), frame.convert("RGB")).getbbox():
            times[-1] += 1000 // RATE
        else:
            frames.append(frame)
            times.append(1000 // RATE)
    frames[0].save(target, save_all=True, append_images=frames[1:], duration=times, loop=0, optimize=False, disposal=1)
    print(f"{target.name}: {len(frames)} different frames, {sum(times) / 1000:g} seconds, {target.stat().st_size / 1e6:.2f} MB")


def still(target):
    """All six scenes in reading order, two in a row."""
    gap = 24
    sheet = Image.new("RGB", (2 * WIDTH + gap, 3 * HEIGHT + 2 * gap), WHITE)
    for i in range(6):
        sheet.paste(Image.open(FRAMES / f"scene-{i + 1}.png").convert("RGB"), (i % 2 * (WIDTH + gap), i // 2 * (HEIGHT + gap)))
    sheet.quantize(palette=palette(), dither=Image.Dither.NONE).save(target, optimize=True)


def main():
    shutil.rmtree(FRAMES, ignore_errors=True)
    page = HERE / "story.html"
    capture("--film", FRAMES, f"{page}?film", WIDTH, HEIGHT, RATE)
    gif(HERE.parent / "story.gif")
    capture(FRAMES, *(v for i in range(1, 7) for v in (f"scene-{i}", f"{page}?scene={i}", WIDTH, HEIGHT, 1)), "social", f"{page}?scene=social", 1280, 640, 1)
    still(HERE.parent / "story-still.png")
    Image.open(FRAMES / "social.png").convert("RGB").save(HERE.parent / "social-preview.png", optimize=True)


if __name__ == "__main__":
    main()
