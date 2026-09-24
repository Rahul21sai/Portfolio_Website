from __future__ import annotations

import re
import shutil
import subprocess
import sys
from pathlib import Path

from pypdf import PdfReader

ROOT = Path(__file__).resolve().parents[1]
PDF = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else ROOT / "public" / "resume.pdf"
PREVIEW = ROOT / ".preview" / "resume-page"

EXPECTED_TEXT = (
    "Naga Sai Rahul Vudumula",
    "Bengaluru, India",
    "#17 / 3,062",
    "#62 / 1,983",
    "250 expense scenarios",
    "987 tests",
    "ProofClock",
    "110 Vitest tests",
    "14 Playwright runs",
    "PulseBLR",
    "800+ events",
    "Claude Certified Architect - Professional",
    "Claude Certified Architect - Foundations",
    "Claude Certified Developer - Foundations",
    "Claude Certified Associate - Foundations",
    "Facial emotion recognition",
    "90.2%",
    "FER2013",
)

FORBIDDEN_TEXT = (
    "15,000+",
    "Anime Character Generator",
    "95% accuracy",
    "75%",
    "1000+ concurrent users",
    "bookings by 30%",
    "ARAMBH",
    "MERN Full Stack Development Certification",
    "production-ready",
    "test-scope analysis",
    "QA engineer",
)

EXPECTED_URLS = {
    "mailto:nagasairahulvudumula@gmail.com",
    "https://www.linkedin.com/in/naga-sai-rahul-vudumula-93419524b/",
    "https://github.com/Rahul21sai",
    "https://portfolio-website-rosy-nu.vercel.app/",
    "https://github.com/Rahul21sai/AI-Legal",
    "https://proofclock-legal.vercel.app/",
    "https://github.com/Rahul21sai/PULSEBLR",
    "https://pulseblr-u9f1.vercel.app/",
}


def resolved(value):
    return value.get_object() if hasattr(value, "get_object") else value


def contains_javascript_action(value, seen=None):
    value = resolved(value)
    if value is None:
        return False
    if seen is None:
        seen = set()
    identity = id(value)
    if identity in seen:
        return False
    seen.add(identity)
    if isinstance(value, dict):
        if value.get("/S") == "/JavaScript":
            return True
        return any(contains_javascript_action(item, seen) for item in value.values())
    if isinstance(value, (list, tuple)):
        return any(contains_javascript_action(item, seen) for item in value)
    return False


assert PDF.exists(), f"resume missing: {PDF}"
reader = PdfReader(str(PDF))
assert len(reader.pages) == 1, f"expected one page, found {len(reader.pages)}"

page = reader.pages[0]
text = page.extract_text() or ""
compact = re.sub(r"\s+", " ", text).strip()
assert len(compact) > 2200, f"selectable text is unexpectedly short: {len(compact)} chars"
for expected in EXPECTED_TEXT:
    assert expected.casefold() in compact.casefold(), f"missing expected text: {expected}"
for forbidden in FORBIDDEN_TEXT:
    assert forbidden.casefold() not in compact.casefold(), f"stale claim present: {forbidden}"

phone = re.compile(r"(?:\+?91[\s.-]*)?[6-9](?:[\s.-]*\d){9}\b")
assert phone.search(compact) is None, "phone number must not appear in public resume"

root = resolved(reader.trailer["/Root"])
assert root.get("/AcroForm") is None, "PDF must not contain forms"
names = resolved(root.get("/Names", {}))
assert not names or names.get("/JavaScript") is None, "PDF must not contain document JavaScript"
assert not contains_javascript_action(root.get("/OpenAction")), "PDF must not contain catalog /OpenAction JavaScript"
assert not contains_javascript_action(root.get("/AA")), "PDF must not contain catalog /AA JavaScript"

annotations = page.get("/Annots", [])
assert len(annotations) == len(EXPECTED_URLS), (
    f"expected {len(EXPECTED_URLS)} link annotations, found {len(annotations)}"
)
urls = set()
for annotation_ref in annotations:
    annotation = resolved(annotation_ref)
    assert annotation.get("/Subtype") == "/Link", f"unexpected annotation: {annotation.get('/Subtype')}"
    action = resolved(annotation.get("/A", {}))
    assert action.get("/S") == "/URI", f"unexpected link action: {action.get('/S')}"
    urls.add(str(action["/URI"]))
missing_urls = EXPECTED_URLS - urls
unexpected_urls = urls - EXPECTED_URLS
assert urls == EXPECTED_URLS, (
    f"link annotations differ; missing: {sorted(missing_urls)}; unexpected: {sorted(unexpected_urls)}"
)

media_box = page.mediabox
width = float(media_box.width)
height = float(media_box.height)
assert abs(width - 595.28) < 1 and abs(height - 841.89) < 1, (width, height)

renderer = shutil.which("pdftoppm")
assert renderer, "pdftoppm is required to render the final PDF"
PREVIEW.parent.mkdir(parents=True, exist_ok=True)
subprocess.run(
    [renderer, "-f", "1", "-singlefile", "-png", "-r", "160", str(PDF), str(PREVIEW)],
    check=True,
)
print(f"verified one-page resume; {len(compact)} selectable chars; {len(annotations)} URL annotations")
print(f"rendered {PREVIEW}.png")
