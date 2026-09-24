from __future__ import annotations

import hashlib
import re
import shutil
import subprocess
import sys
from pathlib import Path

from pypdf import PdfReader

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "resume" / "Naga_Sai_Rahul_Vudumula_Amazon_SDE_Resume.pdf"
PDF = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else ROOT / "public" / "resume.pdf"
PREVIEW = ROOT / ".preview" / "resume-page"
EXPECTED_SHA256 = "66d3e4578b8b4052880d07ab5e074c14f81b90fcffb8a1bf0330792da0fcf828"
EXPECTED_MEDIA_BOX = (612.0, 792.0)  # US Letter, as authored in the selected PDF.

EXPECTED_TEXT = (
    "Naga Sai Rahul Vudumula",
    "Bengaluru, India",
    "Rank 17 of 3,062",
    "Application Developer",
    "PulseBLR",
    "Anime Character Generator",
    "Rank 62 of 15,000+",
    "Claude Certified",
)

EXPECTED_URLS = {
    "mailto:nagasairahulvudumula@gmail.com",
    "https://www.linkedin.com/in/naga-sai-rahul-vudumula-93419524b/",
    "https://github.com/Rahul21sai",
    "https://portfolio-website-rosy-nu.vercel.app/",
}


def resolved(value):
    return value.get_object() if hasattr(value, "get_object") else value


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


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


assert SOURCE.exists(), f"canonical resume source missing: {SOURCE}"
assert PDF.exists(), f"resume missing: {PDF}"
assert sha256(SOURCE) == EXPECTED_SHA256, "canonical resume source differs from the selected PDF"
assert sha256(PDF) == EXPECTED_SHA256, "public resume differs from the selected PDF"
reader = PdfReader(str(PDF))
assert len(reader.pages) == 1, f"expected one page, found {len(reader.pages)}"

page = reader.pages[0]
text = page.extract_text() or ""
compact = re.sub(r"\s+", " ", text).strip()
assert len(compact) > 3500, f"selectable text is unexpectedly short: {len(compact)} chars"
for expected in EXPECTED_TEXT:
    assert expected.casefold() in compact.casefold(), f"missing expected text: {expected}"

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
expected_width, expected_height = EXPECTED_MEDIA_BOX
assert abs(width - expected_width) < 1 and abs(height - expected_height) < 1, (width, height)

renderer = shutil.which("pdftoppm")
assert renderer, "pdftoppm is required to render the final PDF"
PREVIEW.parent.mkdir(parents=True, exist_ok=True)
subprocess.run(
    [renderer, "-f", "1", "-singlefile", "-png", "-r", "160", str(PDF), str(PREVIEW)],
    check=True,
)
print(
    f"verified exact user-selected one-page resume; {len(compact)} selectable chars; "
    f"{len(annotations)} URL annotations"
)
print(f"rendered {PREVIEW}.png")
