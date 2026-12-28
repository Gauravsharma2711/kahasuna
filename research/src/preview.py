"""Saves a picture of each report page and slide in research/report/build/, so the layout can be checked by eye.

    .venv\\Scripts\\python research\\src\\preview.py
"""

import subprocess

from PIL import Image

from report import BROWSERS, BUILD


def main():
    browser = next(b for b in BROWSERS if b.exists())
    for name, width, height, scale in (("report", 794, 1123, 1.5), ("carousel", 1080, 1350, 0.5)):
        shot = BUILD / f"{name}.png"
        subprocess.run([str(browser), "--headless=new", "--disable-gpu", "--hide-scrollbars", f"--force-device-scale-factor={scale}", f"--user-data-dir={BUILD / 'browser'}",
                        f"--window-size={width},{height * 8}", f"--screenshot={shot}", (BUILD / f"{name}.html").as_uri()], check=True, capture_output=True, timeout=120)
        whole = Image.open(shot)
        for i in range(8):
            whole.crop((0, i * whole.height // 8, whole.width, (i + 1) * whole.height // 8)).save(BUILD / f"{name}-{i + 1}.png")


if __name__ == "__main__":
    main()
