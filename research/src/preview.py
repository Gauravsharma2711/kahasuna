"""Saves a picture of each page of the finished PDFs in research/report/build/, so the layout can be checked by eye.

    .venv\\Scripts\\python research\\src\\preview.py
"""

import pypdfium2

from report import BUILD, OUTPUTS


def main():
    for name, pdf in OUTPUTS.items():
        for old in BUILD.glob(f"{name}*.png"):
            old.unlink()
        for i, page in enumerate(pypdfium2.PdfDocument(pdf), 1):
            page.render(scale=1.45 if name == "report" else 0.65).to_pil().save(BUILD / f"{name}-{i}.png")


if __name__ == "__main__":
    main()
