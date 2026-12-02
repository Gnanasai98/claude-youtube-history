"""Mechanical script checks, so reviewers judge numbers instead of counting by hand.

  python pp.py stats [slug] [draft_v2.md]
  python src/script/script_stats.py <file.md> [--words-target 1500] [--wpm 150] [--banned style_guide.md]

Writes stats_vN.json next to the draft (when the name has _vN) and prints one summary line.
Measures: narration words and minutes, sentence-length spread, Script DNA marker positions
(twist by word 40, [TITLE] at 100-200 words, skits, cards, chapters, stamps, longest gap
without a skit), banned phrases, and quotes over 15 words.
"""
from __future__ import annotations

import argparse
import json
import re
import statistics
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from core.markup import blocks, sentences, spoken_text, words  # noqa: E402

TWIST = re.compile(r"\b(but here's|but there's|here's the strange|the strange part|the twist|but that's not|that's not even)\b", re.I)


def banned_phrases(style_guide: Path | None) -> list[str]:
    if not style_guide or not style_guide.exists():
        return []
    txt = style_guide.read_text()
    m = re.search(r"## Banned\s*\n(.+?)(\n## |\Z)", txt, re.S)
    if not m:
        return []
    return [p.strip() for p in re.findall(r'"([^"]+)"', m.group(1))]


def analyse(md: str, target: int | None, wpm: int, banned: list[str]) -> dict:
    bl = blocks(md)
    spoken = spoken_text(md)
    nw = len(words(spoken))
    sents = sentences(spoken.replace("\n\n", "\n"))
    lens = [len(words(s)) for s in sents if words(s)]

    # positions of markers, measured in spoken words before them
    pos, count, title_at, skit_runs, cards_first_min = 0, {}, None, [], 0
    first_min_words = wpm
    last_skit_end, gaps = 0, []
    in_skit = False
    for b in bl:
        for t in b.tags:
            count[t] = count.get(t, 0) + 1
            if t == "TITLE" and title_at is None:
                title_at = pos
            if t == "CARD" and pos <= first_min_words:
                cards_first_min += 1
        n = len(words(b.text)) if b.kind != "tag" else 0
        if b.kind == "skit":
            if not in_skit:
                skit_runs.append(pos)
                gaps.append(pos - last_skit_end)
            in_skit = True
            last_skit_end = pos + n
        elif b.kind == "para" and n:
            in_skit = False
        pos += n
    gaps.append(pos - last_skit_end)

    first40 = " ".join(words(spoken)[:45])
    twist_word = None
    m = TWIST.search(spoken)
    if m:
        twist_word = len(words(spoken[: m.start()]))

    low = spoken.lower()
    hits = sorted({b for b in banned if b.lower() in low})
    long_quotes = [q for q in re.findall(r"[\"“]([^\"”]{3,})[\"”]", spoken) if len(words(q)) > 15]

    res = {
        "narration_words": nw,
        "minutes_at_wpm": round(nw / wpm, 2),
        "target_words": target,
        "within_5pct": (abs(nw - target) <= 0.05 * target) if target else None,
        "sentences": len(lens),
        "avg_sentence_words": round(statistics.mean(lens), 1) if lens else 0,
        "median_sentence_words": statistics.median(lens) if lens else 0,
        "pct_under_10": round(100 * sum(l < 10 for l in lens) / len(lens), 1) if lens else 0,
        "pct_over_20": round(100 * sum(l > 20 for l in lens) / len(lens), 1) if lens else 0,
        "dna": {
            "twist_word": twist_word,
            "title_word": title_at,
            "skits": len(skit_runs),
            "first_skit_word": skit_runs[0] if skit_runs else None,
            "max_gap_words_without_skit": max(gaps) if gaps else nw,
            "cards": count.get("CARD", 0),
            "cards_first_minute": cards_first_min,
            "chapters": count.get("CHAPTER", 0),
            "stamps": count.get("STAMP", 0),
            "scenes": count.get("SCENE", 0),
            "quotes": count.get("QUOTE", 0),
            "todos": count.get("TODO", 0),
        },
        "banned_phrases_found": hits,
        "quotes_over_15_words": long_quotes,
        "first_45_words": first40,
    }
    flags = []
    if target and not res["within_5pct"]:
        flags.append(f"length {nw} vs {target}")
    if twist_word is None or twist_word > 40:
        flags.append("no twist by word 40")
    if title_at is None or not 100 <= title_at <= 200:
        flags.append(f"[TITLE] at word {title_at}")
    if res["dna"]["max_gap_words_without_skit"] > 225:
        flags.append(f"skit gap {res['dna']['max_gap_words_without_skit']} words")
    if not 3 <= cards_first_min <= 5:
        flags.append(f"{cards_first_min} cards in first minute")
    if hits:
        flags.append(f"banned: {', '.join(hits)}")
    if long_quotes:
        flags.append(f"{len(long_quotes)} quote(s) over 15 words")
    res["flags"] = flags
    return res


def summary(r: dict) -> str:
    d = r["dna"]
    return (f"{r['narration_words']} words (~{r['minutes_at_wpm']} min) · median sentence {r['median_sentence_words']} · "
            f"twist@{d['twist_word']} title@{d['title_word']} · skits {d['skits']} · cards {d['cards']} "
            f"({d['cards_first_minute']} in min 1) · chapters {d['chapters']} · "
            + ("flags: " + "; ".join(r["flags"]) if r["flags"] else "no flags"))


def run(path: Path, target: int | None, wpm: int, style_guide: Path | None) -> dict:
    r = analyse(path.read_text(), target, wpm, banned_phrases(style_guide))
    m = re.search(r"_v(\d+)", path.stem)
    out = path.with_name(f"stats_v{m.group(1)}.json" if m else f"{path.stem}_stats.json")
    out.write_text(json.dumps(r, indent=1, ensure_ascii=False))
    r["_written"] = str(out)
    return r


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("file")
    ap.add_argument("--words-target", type=int)
    ap.add_argument("--wpm", type=int, default=150)
    ap.add_argument("--banned", help="style guide with a '## Banned' section")
    a = ap.parse_args()
    r = run(Path(a.file), a.words_target, a.wpm, Path(a.banned) if a.banned else None)
    print(summary(r))


if __name__ == "__main__":
    main()
