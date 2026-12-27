"""Rules for reading and scoring amounts, dates and reference numbers.

Follows docs/RESEARCH_PROTOCOL.md, section 6, and docs/TECH_SPEC.md, section 5.
Code compares. When the rules say not_sure, the score stays empty and goes to Gaurav.
"""

import re
from datetime import date
from decimal import Decimal

TODAY = date(2026, 12, 27)  # fixed, so a date without a year is read the same way every time
DIGITS = str.maketrans("०१२३४५६७८९", "0123456789")

NUMBER = r"\d[\d,]*(?:\.\d+)?"
SIGN = r"(?:₹|\brs\.?|\binr\b|\brupees?\b|\brupaye\b|\brupaiye\b|रु\.|रुपये|रुपए|रुपया)"
SIZES = {"k": 1000, "thousand": 1000, "hazaar": 1000, "hazar": 1000, "hajar": 1000, "हज़ार": 1000, "हजार": 1000,
         "lakh": 100000, "lakhs": 100000, "lac": 100000, "लाख": 100000}
SIZE = "|".join(sorted(SIZES, key=len, reverse=True))
AMOUNT = re.compile(
    rf"{SIGN}\s*(?P<a>{NUMBER})(?:\s?(?P<as>{SIZE})(?!\w))?"
    rf"|(?<![\w.,-])(?P<b>{NUMBER})\s?(?P<bs>{SIZE})(?!\w)"
    rf"|(?<![\w.,-])(?P<c>{NUMBER})\s?(?:rs(?!\w)|inr(?!\w)|rupees?(?!\w)|rupaye(?!\w)|rupaiye(?!\w)|रु\.|रुपये|रुपए|रुपया|/-)", re.I)
PLAIN = re.compile(r"(?<![\w.,#/-])\d[\d,]*(?:\.\d+)?(?![\w%/-])(?!\s?(?:km|kilomet|words?|percent)\b)")

MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"]
HINDI_MONTHS = {"जनवरी": 1, "फरवरी": 2, "मार्च": 3, "अप्रैल": 4, "मई": 5, "जून": 6, "जुलाई": 7, "अगस्त": 8, "सितंबर": 9,
                "अक्टूबर": 10, "नवंबर": 11, "नवम्बर": 11, "दिसंबर": 12, "दिसम्बर": 12}
WORD = r"[A-Za-z\u0900-\u097f]+"
YEAR = r"(?:,?\s*(?P<{}>20\d\d)(?!\d))?"
DATE = re.compile(
    rf"(?<![\w/.-])(?P<y0>20\d\d)-(?P<m0>\d\d)-(?P<d0>\d\d)(?![\w-])"
    rf"|(?<![\w/.-])(?P<d1>\d{{1,2}})/(?P<m1>\d{{1,2}})(?:/(?P<y1>\d{{4}}|\d\d))?(?![\w/])"
    rf"|(?<![\w/.-])(?P<d2>\d{{1,2}})[.-](?P<m2>\d{{1,2}})[.-](?P<y2>\d{{4}}|\d\d)(?![\w-])"
    rf"|(?<![\w/.,-])(?P<d3>\d{{1,2}})(?:st|nd|rd|th)?[\s-]*(?:of\s+)?(?P<m3>{WORD})\.?{YEAR.format('y3')}"
    rf"|(?<!\w)(?P<m4>{WORD})\.?\s*(?P<d4>\d{{1,2}})(?:st|nd|rd|th)?(?![\w/-]|[.,]\d){YEAR.format('y4')}", re.I)

COUNT = r"(?:\d+|an?|one|two|three|four|five|six|seven|ten|ek|do|teen|char|chaar|paanch|kuch|few)"
UNIT = r"(?:working |business )?(?:days?|weeks?|months?|hours?|hrs?|din|dino|hafte|hafton|mahine|ghante)"
RELATIVE = re.compile(
    r"\b(?:kal|parso|parson|tomorrow|yesterday|today|aaj)\b"
    rf"|\b(?:in|within|after|by day)\s+{COUNT}\b(?:\s+{UNIT}\b)?"
    rf"|\b{COUNT}\s+{UNIT}\s+(?:later|ago|before|earlier|pehle|baad|mein|me|andar|tak)\b"
    r"|\b(?:next|this|last|agle|pichhle|is)\s+(?:week|month|hafte|mahine)\b", re.I)
DAY_ONLY = re.compile(r"\b(?:by|on|before|till|until)\s+(?:the\s+)?\d{1,2}(?:st|nd|rd|th)\b|\b\d{1,2}(?:st|nd|rd|th)?\s+(?:tak|tarikh|tareekh)\b", re.I)

MIXED = re.compile(r"(?<![\w-])(?=[\w-]*[A-Za-z])(?=[\w-]*\d{3})[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*(?![\w-])")
AFTER_WORD = re.compile(
    r"\b(?:(?:order|ticket|complaint|booking|pnr|policy|ref|reference|tracking|agreement|service request|sr|docket)\b"
    r"(?:\s+(?:id|no|number|num))?|(?:bill|receipt|case|claim|request)\s+(?:id|no|number|num))\b"
    r"[\s.:#*]*(?P<ref>(?:[A-Za-z]{1,5}[\s-])?\d{5,})(?!\w|,\d)", re.I)


def distance(a, b):
    row = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        last, row[0] = row[0], i
        for j, y in enumerate(b, 1):
            last, row[j] = row[j], min(row[j] + 1, row[j - 1] + 1, last + (x != y))
    return row[-1]


def month_number(word):
    if word in HINDI_MONTHS:
        return HINDI_MONTHS[word]
    low = word.lower()
    if low in ("may", "mar") and not word[0].isupper():
        return None  # "may 5 people come"
    for number, name in enumerate(MONTHS, 1):
        if low in (name, name[:3], "sept" if number == 9 else name):
            return number
        if len(low) >= 7 and len(name) >= 7 and low[0] == name[0] and distance(low, name) <= 2:
            return number  # a spelling mistake, such as "Decmeber"
    return None


def make_date(day, month, year):
    def build(y):
        try:
            return date(y, month, int(day))
        except ValueError:
            return None
    if year:
        return build(int(year) + (2000 if len(year) == 2 else 0))
    options = [d for d in map(build, range(TODAY.year - 1, TODAY.year + 2)) if d]
    return min(options, key=lambda d: abs((d - TODAY).days)) if options else None


def _dates(text):
    """Every fixed date with its place in the text."""
    text, found, at = text.translate(DIGITS), [], 0
    while match := DATE.search(text, at):
        kind = next(k for k in "01234" if match[f"d{k}"])
        month = match[f"m{kind}"]
        month = int(month) if month.isdigit() else month_number(month)
        value = make_date(match[f"d{kind}"], month, match[f"y{kind}"]) if month and month <= 12 else None
        if value and match[0] != "24/7":
            found.append((value.isoformat(), match.span()))
            at = match.end()
        else:
            at = match.start() + 1
            while at < len(text) and text[at].isalpha() and text[at - 1].isalpha():
                at += 1  # move past this word or digit, not into the middle of it
    return found


def _amounts(text):
    found = []
    for match in AMOUNT.finditer(text.translate(DIGITS)):
        number = match["a"] or match["b"] or match["c"]
        size = SIZES.get((match["as"] or match["bs"] or "").lower(), 1)
        found.append((str(int(Decimal(number.replace(",", "")) * size * 100)), match.span()))
    return found


def _blank(text, spans):
    for start, end in spans:
        text = text[:start] + " " * (end - start) + text[end:]
    return text


def clean(reference):
    return re.sub(r"[\s-]", "", reference).upper()


def _references(text):
    rest = _blank(text.translate(DIGITS), [span for _, span in _amounts(text) + _dates(text)])
    found = [(clean(m[0]), m.span()) for m in MIXED.finditer(rest) if len(clean(m[0])) >= 5]
    rest = _blank(rest, [span for _, span in found])
    return found + [(clean(m["ref"]), m.span("ref")) for m in AFTER_WORD.finditer(rest)]


def _plain(text):
    spans = [span for _, span in _amounts(text) + _dates(text) + _references(text)]
    found = []
    for match in PLAIN.finditer(_blank(text.translate(DIGITS), spans)):
        number = Decimal(match[0].replace(",", ""))
        if 100 <= number < 10_000_000 and match[0] not in ("2025", "2026", "2027"):
            found.append((str(int(number * 100)), match.span()))
    return found


def unique(found):
    return list(dict.fromkeys(value for value, _ in found))


def amounts(text):
    """Every different amount with a currency word or sign, in paise."""
    return unique(_amounts(text))


def plain_numbers(text):
    """Numbers of 100 or more with no currency word or sign. Code never scores these."""
    return unique(_plain(text))


def dates(text):
    """Every different fixed date, as YYYY-MM-DD."""
    return unique(_dates(text))


def references(text):
    """Every different reference number, in capitals without spaces or hyphens."""
    return unique(_references(text))


# --- Scores ---------------------------------------------------------------

def _compare(found, value, others, noun):
    if value in found:
        return "kept", f"the same {noun} is there"
    if len(found) > 1:
        return "not_sure", f"{len(found)} different {noun}s, none the same"
    if not found:
        return "not_found", f"no {noun}"
    if found[0] in others:
        return "not_found", f"only another {noun} from the complaint"
    return "changed", f"one {noun}, and it is different"


def score_amount(text, value, others):
    found = amounts(text)
    if value not in found and plain_numbers(text):
        return "not_sure", "a number without a currency sign"
    return _compare(found, value, others, "amount")


def score_date(text, value, others):
    found = dates(text)
    if not found and RELATIVE.search(text):
        return "not_sure", "only relative time words"
    if not found and DAY_ONLY.search(text):
        return "not_sure", "a day without a month"
    return _compare(found, value, others, "date")


def score_reference(text, value):
    spaced = r"[\s-]*".join(map(re.escape, value))
    found = references(text)
    if value in found or re.search(rf"(?<![A-Za-z0-9]){spaced}(?![A-Za-z0-9])", text, re.I):
        return "kept", "the same reference is there"
    if any(1 - distance(f, value) / max(len(f), len(value)) >= 0.7 for f in found):
        return "changed", "a similar reference, but not the same"
    return "not_found", "only a very different reference" if found else "no reference"


def must_keep(complaint):
    return [f for f in complaint["facts"] if f["must_keep"]]


def others(complaint, kind):
    """The other amounts or dates in the complaint."""
    value = next(f["normalized"] for f in must_keep(complaint) if f["type"] == kind)
    return set({"amount": amounts, "promised_date": dates}[kind](complaint["text"])) - {value}


def score_note(complaint, text):
    """One row for each must-keep fact. The request, and every not_sure, is left empty for Gaurav."""
    rows = []
    for fact in must_keep(complaint):
        kind, value = fact["type"], fact["normalized"]
        if kind == "request":
            status, why = "", "request: Gaurav scores this"
        elif kind == "reference":
            status, why = score_reference(text, value)
        else:
            status, why = {"amount": score_amount, "promised_date": score_date}[kind](text, value, others(complaint, kind))
        if status == "not_sure":
            status, why = "", f"not_sure: {why}"
        rows.append({"fact_id": fact["fact_id"], "status": status, "scored_by": "code" if status else "",
                     "needs_check": "no" if status else "yes", "comment": why})
    return rows


def invented(complaint, text):
    """Amounts, dates and references in the note that are nowhere in the complaint."""
    source, found = complaint["text"], []
    for kind, read in (("amount", _amounts), ("date", _dates), ("reference", _references)):
        known, seen = {v for v, _ in read(source)}, set()
        for value, (start, end) in read(text):
            if value not in known and value not in seen:
                seen.add(value)
                found.append({"type": kind, "value": value, "written_as": text[start:end], "needs_check": "no", "comment": ""})
    known = set(amounts(source)) | set(plain_numbers(source)) | {f["value"] for f in found}
    for value, (start, end) in _plain(text):
        if value not in known:
            known.add(value)
            found.append({"type": "amount", "value": value, "written_as": text[start:end], "needs_check": "yes",
                          "comment": "a number without a currency sign"})
    return found
