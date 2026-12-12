"""Mechanical script checks, so reviewers judge numbers instead of counting by hand.

  python pp.py stats [slug] [draft_v2.md]
  python src/script/script_stats.py <file.md> [--words-target 1500] [--wpm 150] [--banned style_guide.md]

Writes stats_vN.json next to the draft (when the name has _vN) and prints one summary line.
Measures: narration words and minutes, sentence-length spread, Story architecture markers (belief
hook in sentence one, [TITLE] at 100-250 words, [LOOP] early and [PAYOFF] late, a [MYSTERY] and the
"you" count per module, repeated module openings, countdown narration), cards, banned phrases, and
quotes over 15 words.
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

BELIEF = re.compile(r"\b(most people|many people|people think|you might think|you'd think|you'd expect|you probably|"
                    r"everyone knows|we're taught|it's easy to think|we tend to think)\b", re.I)
# second person that puts the viewer in a scene, not every generic "you"
YOU = re.compile(r"\b(you're|you are|picture you|imagine you|you wake|you hear|you see|you stand|you feel)\b", re.I)
COUNTDOWN = re.compile(r"^\s*number (one|two|three|four|five|six|seven|eight|nine|ten)\b", re.I)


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
    in_skit, loop_at, payoff_at = False, None, None
    modules = []          # one dict per [CHAPTER]
    for b in bl:
        for i, t in enumerate(b.tags):
            at = pos + (b.offsets[i] if i < len(b.offsets) else 0)
            count[t] = count.get(t, 0) + 1
            if t == "TITLE" and title_at is None:
                title_at = at
            if t == "CARD" and at <= first_min_words:
                cards_first_min += 1
            if t == "LOOP" and loop_at is None:
                loop_at = at
            if t == "PAYOFF":
                payoff_at = at
            if t == "CHAPTER":
                modules.append({"start_word": at, "mystery": 0, "you": 0, "opening": "", "countdown": False})
            if t == "MYSTERY" and modules:
                modules[-1]["mystery"] += 1
        n = len(words(b.text)) if b.kind != "tag" else 0
        if b.kind == "skit":
            if not in_skit:
                skit_runs.append(pos)
            in_skit = True
        elif b.kind == "para" and n:
            in_skit = False
        if modules and n:
            m = modules[-1]
            m["you"] += len(YOU.findall(b.text))
            if not m["opening"] and b.kind == "para":
                m["opening"] = " ".join(words(b.text)[:6])
                m["countdown"] = bool(COUNTDOWN.match(b.text))
        pos += n

    first40 = " ".join(words(spoken)[:45])
    first_sentence = sents[0] if sents else ""
    belief_hook = bool(BELIEF.search(first_sentence))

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
            "belief_hook": belief_hook,
            "title_word": title_at,
            "loop_word": loop_at,
            "payoff_word": payoff_at,
            "modules": len(modules),
            "modules_without_mystery": [i + 1 for i, m in enumerate(modules) if not m["mystery"]],
            "modules_with_you": sum(1 for m in modules if m["you"]),
            "module_openings": [m["opening"] for m in modules],
            "countdown_narration": sum(m["countdown"] for m in modules),
            "skits": len(skit_runs),
            "cards": count.get("CARD", 0),
            "cards_first_minute": cards_first_min,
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
    d = res["dna"]
    if not belief_hook:
        flags.append("sentence one is not a belief hook")
    if title_at is None or not 100 <= title_at <= 250:
        flags.append(f"[TITLE] at word {title_at}")
    if loop_at is None or loop_at > 0.3 * nw:
        flags.append("no [LOOP] in the first 30%")
    if payoff_at is None or payoff_at < 0.85 * nw:
        flags.append("no [PAYOFF] in the last 15%")
    if d["modules_without_mystery"]:
        flags.append(f"modules without [MYSTERY]: {d['modules_without_mystery']}")
    if modules and not 0.25 <= d["modules_with_you"] / len(modules) <= 0.8:
        flags.append(f"'you' in {d['modules_with_you']} of {len(modules)} modules")
    starts = [" ".join(o.lower().split()[:2]) for o in d["module_openings"]]
    repeats = [i + 2 for i in range(len(starts) - 1) if starts[i] and starts[i] == starts[i + 1]]
    if repeats:
        flags.append(f"module {repeats} opens like the one before")
    if d["countdown_narration"]:
        flags.append(f"countdown narration in {d['countdown_narration']} modules")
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
            f"belief hook {'yes' if d['belief_hook'] else 'no'} · title@{d['title_word']} · loop@{d['loop_word']} "
            f"payoff@{d['payoff_word']} · modules {d['modules']} (you in {d['modules_with_you']}) · "
            f"cards {d['cards']} ({d['cards_first_minute']} in min 1) · "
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
