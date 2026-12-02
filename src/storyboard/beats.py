"""Make beats.json and a beat-table skeleton from the script and its timings. Pure code.

  python pp.py beats [slug]

Reads scripts/<slug>/script.md and timings.json. Writes:
  beats.json          one beat per spoken sentence: n, chapter, start, end, words, scene hint, stamp
  beat_table.md       the same as a table with empty columns (shot, set, cast, text, build, effect,
                      camera, transition) for Claude to fill in ONE pass
  build_episode.py    the beat template, ready to fill (only if it does not exist yet)
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from core.config import SRC, episode_dir  # noqa: E402
from core.markup import blocks, sentences  # noqa: E402

COLS = ["shot", "set", "cast", "prop", "text", "build", "effect", "camera", "transition"]


def script_sentences(md: str) -> list[dict]:
    out, chapter, scene, stamp, card_next = [], "Cold open", None, None, False
    for b in blocks(md):
        if b.kind == "tag":
            m = re.match(r"\[(\w+)(?::\s*([^\]]*))?\]", b.text)
            kind, val = m.group(1), (m.group(2) or "").strip()
            if kind == "CHAPTER":
                chapter = val
            elif kind == "SCENE":
                scene = val
            elif kind == "STAMP":
                stamp = val
            elif kind == "CARD":
                card_next = True
            continue
        for s in sentences(b.text):
            out.append({"chapter": chapter, "words": s, "skit": b.kind == "skit",
                        "scene": scene, "stamp": stamp, "card": card_next or "CARD" in b.tags})
            scene = stamp = None
            card_next = False
    return out


def make(slug: str) -> dict:
    d = episode_dir(slug)
    md = (d / "script.md").read_text()
    tim = json.loads((d / "timings.json").read_text())
    ss = script_sentences(md)
    ts = tim["sentences"]
    if len(ss) != len(ts):
        print(f"warning: script has {len(ss)} sentences, timings has {len(ts)}; pairing by order", file=sys.stderr)
    beats = []
    for i, (s, t) in enumerate(zip(ss, ts), 1):
        beats.append({"n": i, "chapter": s["chapter"], "start": t["start"], "end": t["end"], "words": s["words"],
                      "skit": s["skit"], "card_hint": s["card"], "scene": s["scene"], "stamp": s["stamp"],
                      **{c: "" for c in COLS}})
    (d / "beats.json").write_text(json.dumps(beats, indent=1, ensure_ascii=False))

    rows = ["| n | time | chapter | words | hint | " + " | ".join(COLS) + " |",
            "|" + "---|" * (5 + len(COLS))]
    for b in beats:
        hint = "; ".join(x for x in [("SKIT" if b["skit"] else ""), ("CARD" if b["card_hint"] else ""),
                                     (f"STAMP {b['stamp']}" if b["stamp"] else ""), (b["scene"] or "")] if x)
        rows.append(f"| {b['n']} | {b['start']:.1f}-{b['end']:.1f} | {b['chapter']} | {b['words'].replace('|', '/')} | "
                    f"{hint.replace('|', '/')} | " + " | ".join("" for _ in COLS) + " |")
    (d / "beat_table.md").write_text(f"# Beat table: {slug}\n\nFill every empty column in one pass. Rules: "
                                     f"src/channels/<ch>/video_rules.md.\n\n" + "\n".join(rows) + "\n")
    tpl = d / "build_episode.py"
    if not tpl.exists():
        tpl.write_text((SRC / "storyboard" / "beat_template.py").read_text()
                       .replace("__REPO__", str(SRC)).replace("__SLUG__", slug))
    return {"beats": len(beats), "duration": tim.get("duration"), "chapters": len({b["chapter"] for b in beats})}


if __name__ == "__main__":
    print(json.dumps(make(sys.argv[1])))
