"""Compares Irys's published examples: which amounts are in the notebook, and which are in the finished document?

    git clone https://github.com/dl1683/irys-stateful-swarms.git
    git -C irys-stateful-swarms checkout df4904836f9132288ecc110192798d59ab00f943
    python irys/compare.py irys-stateful-swarms

It uses only Python and `pdftotext`, no AI. It writes irys/findings.json. It stops if a quote below is not word for word in Irys's files.
"""
import html
import json
import re
import subprocess
import sys
import zipfile
from pathlib import Path

VERSION = "df4904836f9132288ecc110192798d59ab00f943"
HERE = Path(__file__).parent
NUMBER = re.compile(r"(?<![\d.,])(US\$|\$|USD)?\s?(\d+(?:,\d+)*(?:\.\d+)?)(?:\s?(million|billion|thousand|[MBK])\b)?", re.I)
SIZE = {"": 1, "k": 1e3, "t": 1e3, "m": 1e6, "b": 1e9}

# The Datadog report is the only example whose source files are also published, so only there can we check against the original.
# what, the report's words, the notebook's entry and words, the filing and its words
FILING_2019, FILING_2025 = "2020-02-25_0001564590-20-006422.pdf", "2026-02-18_0001628280-26-008819.pdf"
CHECKED = [
    ("Revenue in 2019", "Datadog reported revenue of $351.4 million for the fiscal year ended December 31, 2019",
     [("e100", "revenue for the fiscal year ended December 31, 2019 was $362.8 million")], FILING_2019, ["Revenue $ 362,780 $ 198,077 $ 164,703"], "$362.8 million",
     "Datadog, Inc. revenue for the fiscal year ended December 31, 2019 was $362.8 million."),
    ("Revenue in 2025", "Datadog reported revenue of $2.66 billion for the fiscal year ended December 31, 2025",
     [("e1403", "Revenue for the fiscal year ended December 31, 2025 was $3,427.2 million")], FILING_2025, ["Revenue $ 3,427,158 $ 2,684,275 $ 742,883"], "$3,427.2 million",
     "Revenue for the fiscal year ended December 31, 2025 was $3,427.2 million"),
    ("Net income in 2025", "Datadog reported net income of $485.2 million for the fiscal year ended December 31, 2025",
     [("e1406", "Net income for the fiscal year ended December 31, 2025 was $107.7 million")], FILING_2025, ["net income of $107.7 million, $183.7 million and $48.6 million for the fiscal years ended December 31, 2025, 2024 and"], "$107.7 million",
     "Net income for the fiscal year ended December 31, 2025 was $107.7 million"),
    ("Research and development in 2019", "In 2019, research and development (R&D) expenses were $135.5 million",
     [("e62", "Research and development expenses for 2019 were $111,425,000")], FILING_2019, ["Research and development $ 111,425 $ 55,176 $ 56,249"], "$111.4 million", None),
    ("Research and development in 2025", "research and development expenses grew to $892.4 million",
     [("e1459", "Research and development expense for 2025 was $1,548,451,000")], FILING_2025, ["Research and development $ 1,548,451 $ 1,152,703 $ 395,748"], "$1,548.5 million", None),
    ("Cash and marketable securities, end of 2019", "Cash, cash equivalents, and marketable securities totaled $783.2 million as of December 31, 2019",
     [], FILING_2019, ["As of December 31, 2019, we had cash and cash equivalents of $597.3 million and marketable securities of $176.7 million."], "$774.0 million ($597.3 million + $176.7 million)", None),
    ("Cash and marketable securities, end of 2025", "cash, cash equivalents, and marketable securities totaled $3.12 billion as of December 31, 2025",
     [("e1401", "had $401.3 million in cash and cash equivalents"), ("e1402", "had $4,073.5 million in marketable securities")], FILING_2025,
     ["cash and cash equivalents of $0.4 billion and marketable securities of $4.1 billion as of December 31, 2025"], "$4,474.8 million ($401.3 million + $4,073.5 million)",
     "as of December 31, 2025, Datadog, Inc. had $401.3 million in cash and cash equivalents, and Datadog, Inc. had $4,073.5 million in marketable securities"),
]


# Names and numbers in a finished document that are in no published file of that example's run: not in any version of its notebook.
# The source files of these examples are not in Irys's repo, so we cannot say more than "not found in the notebook".
UNKNOWN = {
    "extract-lien-and-debt-information": ["Acme Holdings LLC", "State of Delaware Division of Revenue", "2023-0512344", "$342,500.00"],
    "extract-transaction-entity-details": ["Al-Fayed Global Trade Ltd.", "LC-99281-TXF", "CA-2022-089"],
    "compare-merger-remedies": ["M.10412", "SurgiPath"],
}


def flat(text):
    return re.sub(r"\s+", " ", text)


def office_text(path):
    """The visible text of a Word or Excel file."""
    parts = []
    with zipfile.ZipFile(path) as z:
        for name in z.namelist():
            if re.match(r"word/(document|footnotes|endnotes|header\d*|footer\d*)\.xml|xl/(sharedStrings|worksheets/.+)\.xml", name):
                xml = re.sub(r"</w:p>|</w:tc>|<w:br/>|</si>|</c>", "\n", z.read(name).decode("utf8"))
                parts.append(html.unescape(re.sub(r"<[^>]+>", "", xml)))
    return "\n".join(parts)


def read(match):
    """The value of an amount, one step of its last digit, and if it was written with a sign or a word like "million"."""
    sign, number, unit = match.groups()
    size = SIZE[(unit or "")[:1].lower()]
    return float(number.replace(",", "")) * size, size * 10.0 ** -len(number.partition(".")[2]), bool(sign or unit)


def numbers(text):
    """Every value in the text. A bare number of four digits or more, like 362,780 in a table, may also mean thousands or millions."""
    for match in NUMBER.finditer(text):
        value, step, clear = read(match)
        yield value, step
        if not clear and value >= 1000:
            yield value * 1e3, step * 1e3
            yield value * 1e6, step * 1e6


def missing(text, other):
    """The amounts with a currency sign in one text that are nowhere in the other, each one once.
    $2.68 billion and $2,684,275,000 are the same amount, because one of them is rounded. A very rough one, like $3 billion for $3.12 billion, is not."""
    others = sorted(set(numbers(other)))
    found = {}
    for match in NUMBER.finditer(text):
        if match.group(1):
            value, step, _ = read(match)
            found.setdefault(value, (match.group(0).strip(), step))
    def there(value, step):
        near = max(step, value * 0.05)
        return any(abs(value - o) < 0.005 or abs(value - o) < min(max(step, o_step), value * 0.02) for o, o_step in others if abs(value - o) <= near)
    return len(found), [quote for value, (quote, step) in sorted(found.items()) if not there(value, step)]


def compare(folder):
    notebooks = sorted((folder / "swarm").glob("*_final.json")) or sorted((folder / "swarm").glob("*approved_0.json"))
    entries = json.loads(notebooks[0].read_text("utf8"))["entries"]
    notes = "\n".join(e["content"] + " " + ((e.get("source") or {}).get("evidence") or "") for e in entries)
    files = sorted((folder / "output").glob("*")) or [folder / "output.docx"]
    document = "\n".join(office_text(f) for f in files)
    in_notes, only_notes = missing(notes, document)
    in_document, only_document = missing(document, notes)
    cut = [e for e in entries if re.search(r"\d[\d,.]*$", e["content"][:400]) and re.match(r"[,.]?\d", e["content"][400:])]
    return {
        "example": folder.name, "notebook": notebooks[0].name, "documents": [f.name for f in files], "entries": len(entries),
        "amounts_in_notebook": in_notes, "not_in_document": len(only_notes), "not_in_document_list": only_notes if len(only_notes) <= 40 else [],
        "amounts_in_document": in_document, "not_in_notebook": len(only_document), "not_in_notebook_list": only_document,
        "entries_over_400_characters": sum(len(e["content"]) > 400 for e in entries),
        "numbers_cut_at_400": [{"entry": e["id"], "kept": e["content"][375:400], "lost": e["content"][400:410]} for e in cut],
    }, document, {e["id"]: e["content"] for e in entries}


def check_datadog(repo, document, entries):
    pages = {}
    rows = []
    for what, said, notes, filing, quotes, original, also in CHECKED:
        if filing not in pages:
            pdf = repo / "demo/datadog-strategy/source_documents" / filing
            text = subprocess.run(["pdftotext", "-layout", str(pdf), "-"], capture_output=True, check=True).stdout.decode("utf8", "replace")
            pages[filing] = [flat(p) for p in text.split("\f")]
        assert said in flat(document), said
        assert also is None or also in flat(document), also
        for entry, words in notes:
            assert words in entries[entry], (entry, words)
        where = [next((i for i, p in enumerate(pages[filing], 1) if q in p), None) for q in quotes]
        assert all(where), (filing, quotes)
        rows.append({"what": what, "report_says": said, "notebook": [{"entry": e, "words": w} for e, w in notes], "filing": filing,
                     "filing_page": where, "filing_says": quotes, "original_value": original, "report_also_says": also})
    return rows


def main(repo):
    version = subprocess.run(["git", "-C", str(repo), "rev-parse", "HEAD"], capture_output=True, text=True, check=True).stdout.strip()
    assert version == VERSION, f"Please check out {VERSION}. This is {version}."
    result = {"repo": "https://github.com/dl1683/irys-stateful-swarms", "version": VERSION, "examples": []}
    for folder in sorted((repo / "examples").iterdir()):
        if not (folder / "swarm").is_dir():
            continue
        row, document, entries = compare(folder)
        run = "".join(f.read_text("utf8") for f in (folder / "swarm").glob("*.json"))
        for words in UNKNOWN.get(folder.name, []):
            assert words in document and words.strip("$").removesuffix(".00") not in run, words
        row["names_not_in_notebook"] = UNKNOWN.get(folder.name, [])
        result["examples"].append(row)
        if folder.name.startswith("datadog"):
            result["datadog"] = check_datadog(repo, document, entries)
    (HERE / "findings.json").write_text(json.dumps(result, indent=1, ensure_ascii=False) + "\n", "utf8", newline="\n")
    for row in result["examples"]:
        print({k: v for k, v in row.items() if k not in ("documents", "notebook")})
    for row in result.get("datadog", []):
        print(row["what"], "| page", row["filing_page"], "|", row["original_value"], "| also right in the report:", bool(row["report_also_says"]))


if __name__ == "__main__":
    main(Path(sys.argv[1]))
