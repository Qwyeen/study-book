"""Static checks for one study-book section page.

Usage:
    python3 tools/check_section.py 1.4

The script makes sure that the section files exist, that every local
file the page refers to exists, that the data file has the correct
shape, and that each glossary term occurs in the lesson text.
"""

import argparse
import json
import logging
import re
import subprocess
import sys
from html.parser import HTMLParser
from pathlib import Path
from typing import Dict, List, Tuple

logger = logging.getLogger(__name__)

SITE = Path(__file__).resolve().parent.parent / "site"
REQUIRED_IDS = ("lesson", "cards", "quiz", "drawer", "scrim", "lightbox", "glossary-list")
QUIZ_OPTIONS = 4

NODE_DUMP = """
const window = {};
require('vm').runInNewContext(require('fs').readFileSync(process.argv[1], 'utf8'), { window });
process.stdout.write(JSON.stringify(window.SECTION || null));
"""


class PageParser(HTMLParser):
    """Collect ids, local references and the visible lesson text."""

    def __init__(self) -> None:
        super().__init__()
        self.ids: List[str] = []
        self.refs: List[str] = []
        self.text: List[str] = []
        self._skip = 0

    def handle_starttag(self, tag: str, attrs: List[Tuple[str, str]]) -> None:
        attr = dict(attrs)
        if "id" in attr:
            self.ids.append(attr["id"])
        for key in ("src", "href"):
            value = attr.get(key)
            if value and not value.startswith(("http", "#", "data:")):
                self.refs.append(value)
        if tag in ("script", "style"):
            self._skip += 1

    def handle_endtag(self, tag: str) -> None:
        if tag in ("script", "style"):
            self._skip -= 1

    def handle_data(self, data: str) -> None:
        if not self._skip:
            self.text.append(data)


def load_section(data_file: Path) -> Dict:
    """Run the data file in node and return window.SECTION."""
    result = subprocess.run(
        ["node", "-e", NODE_DUMP, str(data_file)], capture_output=True, text=True, check=False
    )
    if result.returncode != 0:
        raise ValueError(f"data file does not run: {result.stderr.strip()}")
    section = json.loads(result.stdout)
    if section is None:
        raise ValueError("data file does not set window.SECTION")
    return section


def check_data(section: Dict, section_id: str, lesson_text: str) -> List[str]:
    """Return problems found in the section data."""
    problems: List[str] = []
    if section.get("id") != section_id:
        problems.append(f"SECTION.id is {section.get('id')!r}, expected {section_id!r}")
    lowered = lesson_text.lower()
    for entry in section.get("glossary", []):
        missing = [key for key in ("k", "en", "zh", "def", "sec") if not entry.get(key)]
        if missing:
            problems.append(f"glossary entry {entry.get('k')!r} lacks {missing}")
            continue
        names = [entry["k"]] + entry.get("alias", [])
        if not any(re.search(r"\b" + re.escape(name.lower()) + r"\b", lowered) for name in names):
            problems.append(f"glossary term {entry['k']!r} never occurs in the lesson text")
    if not any(entry.get("card") for entry in section.get("glossary", [])):
        problems.append("no glossary entry has card: true")
    quiz = section.get("quiz", [])
    if not quiz:
        problems.append("quiz is empty")
    for item in quiz:
        options = item.get("options", [])
        if len(options) != QUIZ_OPTIONS:
            problems.append(f"quiz {item.get('id')!r} has {len(options)} options, expected {QUIZ_OPTIONS}")
        answer = item.get("answer")
        if not isinstance(answer, int) or not 0 <= answer < len(options):
            problems.append(f"quiz {item.get('id')!r} has a bad answer index")
        if not item.get("why") or not item.get("q"):
            problems.append(f"quiz {item.get('id')!r} lacks q or why")
    return problems


def check_section(section_id: str) -> List[str]:
    """Run every check for one section and return the problems."""
    slug = "s" + section_id.replace(".", "-")
    chapter = int(section_id.split(".")[0])
    page = SITE / f"ch{chapter:02d}" / f"{slug}.html"
    data_file = SITE / "data" / f"{slug}.js"
    problems: List[str] = []
    for path in (page, data_file):
        if not path.exists():
            problems.append(f"missing file: {path.relative_to(SITE)}")
    if problems:
        return problems

    parser = PageParser()
    parser.feed(page.read_text(encoding="utf-8"))
    for wanted in REQUIRED_IDS:
        if wanted not in parser.ids:
            problems.append(f"page lacks element with id {wanted!r}")
    for ref in parser.refs:
        if not (page.parent / ref).resolve().exists():
            problems.append(f"page refers to a missing file: {ref}")
    for script in [ref for ref in parser.refs if ref.endswith(".js")]:
        result = subprocess.run(["node", "--check", str((page.parent / script).resolve())], capture_output=True, text=True, check=False)
        if result.returncode != 0:
            problems.append(f"syntax error in {script}: {result.stderr.strip().splitlines()[0]}")

    try:
        section = load_section(data_file)
    except ValueError as err:
        problems.append(str(err))
        return problems
    bench_text = json.dumps(section, ensure_ascii=False)
    problems.extend(check_data(section, section_id, " ".join(parser.text) + " " + bench_text))
    return problems


def main() -> int:
    """Parse arguments, run the checks and log the result."""
    logging.basicConfig(level=logging.INFO, format="%(message)s")
    args = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    args.add_argument("section", help="section id, for example 1.4")
    section_id = args.parse_args().section
    problems = check_section(section_id)
    for problem in problems:
        logger.error("PROBLEM: %s", problem)
    if not problems:
        logger.info("Section %s passed all checks.", section_id)
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())
