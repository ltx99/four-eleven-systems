#!/usr/bin/env python3
"""
Adds a content-based version to every page's links to the site's own CSS and JS,
e.g. /css/tailwind.min.css?v=3f9a1c2b. The version changes only when the file
changes, so browsers fetch the new copy right after an update instead of reusing
a cached old one.

Run after editing css/tailwind.min.css or anything in js/:
    python3 _build/bump-assets.py
"""
import hashlib
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
ASSETS = ["css/tailwind.min.css", "js/icons.js", "js/nav.js"]

versions = {a: hashlib.sha256((ROOT / a).read_bytes()).hexdigest()[:8] for a in ASSETS}

changed = 0
for page in sorted(ROOT.rglob("*.html")):
    if "_build" in page.parts:
        continue
    text = page.read_text(encoding="utf-8")
    new = text
    for asset, v in versions.items():
        new = re.sub(r'(["\'])/' + re.escape(asset) + r'(?:\?v=[0-9a-f]+)?(["\'])', r"\g<1>/" + asset + "?v=" + v + r"\2", new)
    if new != text:
        page.write_text(new, encoding="utf-8")
        changed += 1

for a, v in versions.items():
    print(f"{a}?v={v}")
print(f"pages updated: {changed}")
