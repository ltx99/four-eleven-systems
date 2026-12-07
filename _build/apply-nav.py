#!/usr/bin/env python3
"""
Four Eleven Systems - Nav Build Script
---------------------------------------
Single source of truth for the site nav: _build/nav-fragment.html

Run this from the site root after editing nav-fragment.html, and it
stamps the updated nav into every page listed below, between the
<!-- NAV:START --> / <!-- NAV:END --> markers. The pages that get
uploaded stay plain, static HTML (no JS include, no server-side
include needed) - this script is the "build" step that keeps them
all in sync with one source file.

Usage:
    python3 _build/apply-nav.py
"""
import re
import sys
from pathlib import Path

SITE_ROOT = Path(__file__).resolve().parent.parent
FRAGMENT_PATH = SITE_ROOT / "_build" / "nav-fragment.html"

PAGES = [
    "index.html",
    "about.html",
    "terms.html",
    "privacy.html",
    "404.html",
    "blog/index.html",
    "blog/signs-youve-outgrown-break-fix-it.html",
    "blog/managed-it-cost-small-business.html",
    "blog/whats-included-managed-it.html",
    "services/backup-disaster-recovery.html",
    "services/cybersecurity.html",
    "services/cloud-infrastructure.html",
    "services/managed-it.html",
    "services/ai.html",
]

START_MARKER = "<!-- NAV:START (do not hand-edit below — edit _build/nav-fragment.html and run _build/apply-nav.py) -->"
END_MARKER = "<!-- NAV:END -->"

NAV_BLOCK_RE = re.compile(
    re.escape(START_MARKER) + r"\n(.*?)" + re.escape(END_MARKER) + r"\n",
    re.DOTALL,
)


def main():
    if not FRAGMENT_PATH.exists():
        print(f"ERROR: fragment file not found at {FRAGMENT_PATH}")
        sys.exit(1)

    fragment = FRAGMENT_PATH.read_text(encoding="utf-8")
    replacement = START_MARKER + "\n" + fragment + END_MARKER + "\n"

    changed = []
    unchanged = []
    missing = []

    for rel in PAGES:
        path = SITE_ROOT / rel
        if not path.exists():
            missing.append(rel)
            continue

        content = path.read_text(encoding="utf-8")
        if not NAV_BLOCK_RE.search(content):
            missing.append(f"{rel} (markers not found)")
            continue

        new_content, n = NAV_BLOCK_RE.subn(replacement, content, count=1)
        if new_content != content:
            path.write_text(new_content, encoding="utf-8")
            changed.append(rel)
        else:
            unchanged.append(rel)

    print(f"Updated: {len(changed)}")
    for r in changed:
        print(f"  - {r}")
    print(f"Already up to date: {len(unchanged)}")
    if missing:
        print(f"Missing / skipped: {len(missing)}")
        for r in missing:
            print(f"  - {r}")


if __name__ == "__main__":
    main()
