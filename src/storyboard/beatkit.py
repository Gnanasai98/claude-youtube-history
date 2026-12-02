"""Helpers for writing an episode.json in one go (one line per beat), generalised from the
siege-food builder (src/storyboard/examples/siege_food_builder.py).

Copy src/storyboard/beat_template.py to scripts/<slug>/build_episode.py, fill one line per beat,
run it once. It writes scripts/<slug>/episode.json, which src/video/render.sh turns into a video.

Beat numbers refer to scripts/<slug>/beats.json (from `pp.py beats`), which is the sentence list
from timings.json with chapter names. Each helper:
  bt(n, set=..., cast=[A(...)], tag=..., seal=..., build=[a,b], cams=[...], enter="popup")
  card(n)                 dark page card that types the beat's words
  chap(n, "Nº 7 · Name")  chapter page-turn
  skit(n, set, L, R, who, frame)   two characters facing each other; who = 'L' | 'R' | [(side,a,b)]
  A(id, x, **kw)          an actor: id is a cast look (engine src/Paper/siegeCast.ts)
Camera framings rotate through CAMS automatically unless you pass cams=.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from core.config import episode_dir  # noqa: E402

CAMS = [dict(z0=1.0, z1=1.12, timing="creep"), dict(z0=1.06, z1=1.0, timing="creep"), dict(z0=1.0, z1=1.15, timing="punch"),
        dict(z0=1.0, z1=1.1, x0=-60, x1=60, timing="creep"), dict(z0=1.0, z1=1.12, timing="settle"),
        dict(z0=1.05, z1=1.1, x0=60, x1=-60, timing="creep")]
WIDE = dict(z0=1.0, z1=1.0, timing="still")


def L1(z=1.75):
    return dict(z0=z, z1=z, fx=0, fy=48, timing="still")


def R1(z=1.7):
    return dict(z0=z, z1=z, fx=100, fy=48, timing="still")


def A(id, x, **k):
    return dict(id=id, x=x, **k)


class Builder:
    def __init__(self, slug: str):
        self.slug = slug
        self.dir = episode_dir(slug)
        src = self.dir / "beats.json"
        if not src.exists():
            raise SystemExit(f"{src} missing: run `python pp.py beats {slug}` first.")
        self.src = json.loads(src.read_text())
        self.out: list[dict] = []
        self._ci = 0

    # --- beat source ---
    def W(self, n):
        return self.src[n - 1]["words"]

    def S(self, n):
        return round(self.src[n - 1]["start"], 2)

    def E(self, n):
        return round(self.src[n - 1]["end"], 2)

    def _cam(self):
        c = dict(CAMS[self._ci % len(CAMS)])
        self._ci += 1
        return [c]

    # --- beat kinds ---
    def bt(self, n, **k):
        d = dict(n=n, start=self.S(n), end=self.E(n), words=self.W(n))
        if "cams" not in k and not any(x in k for x in ("card", "chapter", "compare")):
            d["cams"] = self._cam()
        d.update(k)
        self.out.append(d)
        return d

    def card(self, n, **k):
        return self.bt(n, set="card", card=self.W(n), **k)

    def chap(self, n, name):
        return self.bt(n, set="chapter", enter="pageturn", chapter=name)

    def skit(self, n, set, L, R, who, frame, dur=None, build=None, **k):
        d = self.E(n) - self.S(n) if dur is None else dur
        Lc, Rc = dict(L), dict(R)
        if who == "L":
            Lc["talk"] = [[0, d]]
        elif who == "R":
            Rc["talk"] = [[0, d]]
        elif isinstance(who, list):
            for side, a, b in who:
                (Lc if side == "L" else Rc).setdefault("talk", []).append([a, b])
        cams = {"W": [WIDE], "L": [L1()], "R": [R1()]}[frame] if isinstance(frame, str) else frame
        x = self.bt(n, set=set, cast=[Lc, Rc], cams=cams, **k)
        if build:
            x["build"] = build
        return x

    def book_close(self, after: float = 3.4):
        end = max(b["end"] for b in self.out)
        self.out.append(dict(n=len(self.src) + 1, start=end, end=end + after, words="(music) book closes",
                             set="book_close", build=[0.3, 2.4], cams=[dict(z0=1.0, z1=1.04, timing="creep")]))

    # --- output ---
    def save(self) -> Path:
        beats = sorted([b for b in self.out if b["end"] - b["start"] > 0.05], key=lambda b: b["start"])
        bad = [(beats[i]["n"], beats[i]["start"]) for i in range(1, len(beats)) if beats[i]["start"] < beats[i - 1]["end"] - 0.01]
        missing = sorted(set(range(1, len(self.src) + 1)) - {b["n"] for b in beats})
        ep = dict(note="Editable episode file. One entry per beat. Change a beat and re-render only its range.",
                  from_=0, to=round(max(b["end"] for b in beats), 2), beats=beats)
        p = self.dir / "episode.json"
        p.write_text(json.dumps(ep, indent=1, ensure_ascii=False))
        print(f"{len(beats)} beats, {ep['to']} s -> {p}")
        if bad:
            print(f"overlapping beats: {bad}")
        if missing:
            print(f"beats with no line yet: {missing[:30]}{' ...' if len(missing) > 30 else ''}")
        return p
