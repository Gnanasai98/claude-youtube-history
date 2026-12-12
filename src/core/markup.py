"""Script markup: turn script.md / draft_vN.md into what the narrator actually says.

Production markup (never read aloud): [SCENE: ...] [CARD] [CHAPTER: ...] [TITLE]
[STAMP: ...] [QUOTE: ...] [LOOP] [PAYOFF] [MYSTERY], "## N." headings, tables, and everything after a Sources
heading. Skit lines start with "- " and ARE spoken (without the dash).
"""
from __future__ import annotations

import re
from dataclasses import dataclass, field

TAG = re.compile(r"\[(SCENE|CARD|CHAPTER|TITLE|STAMP|QUOTE|TODO|LOOP|PAYOFF|MYSTERY)(:[^\]]*)?\]")
STOP = re.compile(r"^#{1,3}\s*(sources|changes|references|open issues)\b", re.I)
FOOTER = re.compile(r"^(word count|stats):", re.I)


@dataclass
class Block:
    kind: str            # "para" | "skit" | "tag"
    text: str
    tags: list = field(default_factory=list)
    offsets: list = field(default_factory=list)   # spoken words before each tag, inside this block


def body(md: str) -> list[str]:
    """Lines of the script body: after the first '---' rule if the file has a header table."""
    lines = md.splitlines()
    if "---" in [l.strip() for l in lines[:40]]:
        lines = lines[[l.strip() for l in lines].index("---") + 1:]
    out = []
    for l in lines:
        if STOP.match(l.strip()):
            break
        out.append(l)
    return out


def blocks(md: str) -> list[Block]:
    res, para = [], []

    def flush():
        if para:
            raw = " ".join(para)
            ms = list(TAG.finditer(raw))
            res.append(Block("para", clean(raw), [m.group(1) for m in ms],
                             [len(words(clean(raw[:m.start()]))) for m in ms]))
            para.clear()

    for l in body(md):
        s = l.strip()
        if not s or set(s) <= {"-", "*", "_"} or s.startswith("|") or s.startswith("#") or FOOTER.match(s) or s.startswith("<!--"):
            flush()
            continue
        if TAG.fullmatch(s):
            flush()
            res.append(Block("tag", s, [TAG.match(s).group(1)]))
            continue
        if s.startswith("- "):
            flush()
            res.append(Block("skit", clean(s[2:]), [m.group(1) for m in TAG.finditer(s)]))
            continue
        para.append(s)
    flush()
    return res


def clean(text: str) -> str:
    text = TAG.sub("", text)
    text = re.sub(r"\*\*|__|`", "", text)
    return re.sub(r"\s+", " ", text).strip()


def spoken_text(md: str, paragraph_gap: str = "\n\n") -> str:
    """Narration exactly as voiced. Skit lines are kept, one per line."""
    out = []
    for b in blocks(md):
        if b.kind == "para" and b.text:
            out.append(b.text)
        elif b.kind == "skit" and b.text:
            out.append(b.text)
    return paragraph_gap.join(out)


SENT = re.compile(r"(?<=[.!?…])[\"”’)]*\s+(?=[\"“(A-Z0-9])")


def sentences(text: str) -> list[str]:
    out = []
    for para in text.split("\n"):
        para = para.strip()
        if para:
            out += [s.strip() for s in SENT.split(para) if s.strip()]
    return out


def words(text: str) -> list[str]:
    return re.findall(r"[A-Za-z0-9][A-Za-z0-9'’\-]*", text)
