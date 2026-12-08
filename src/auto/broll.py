"""Download free stock video clips (Pexels) into the episode's clips/ folder, ready for Reel backgrounds.

  python pp.py auto broll <slug> "<search words>" [--n 4] [--secs 6]

Needs PEXELS_API_KEY (free at pexels.com/api; set it in the environment, never in the repo).
Short episodes get portrait clips (1080x1920), long ones landscape (1920x1080). Each clip is trimmed and
re-encoded to that size at 30 fps; credits go to credits.txt. Prints one path per clip.
Use them in scenes.py as Reel([("clip", path, 0), ...], beat=1.5).
"""
from __future__ import annotations

import json
import os
import re
import subprocess
import sys
import urllib.parse
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from core import episode  # noqa: E402
from core.config import episode_dir  # noqa: E402


def fetch(slug: str, query: str, n: int = 4, secs: float = 6.0) -> list[str]:
    key = os.environ.get("PEXELS_API_KEY")
    if not key:
        raise SystemExit("PEXELS_API_KEY is not set: use auto pics (photos) instead.")
    short = int(episode.load(slug).get("minutes", 10)) <= 1
    w, h = (1080, 1920) if short else (1920, 1080)
    q = {"query": query, "orientation": "portrait" if short else "landscape", "per_page": n * 3, "size": "medium"}
    req = urllib.request.Request("https://api.pexels.com/videos/search?" + urllib.parse.urlencode(q),
                                 headers={"Authorization": key, "User-Agent": "TheElseVideoPipeline/1.0"})
    with urllib.request.urlopen(req, timeout=30) as r:
        vids = json.loads(r.read()).get("videos", [])
    out_dir = episode_dir(slug) / "clips"
    out_dir.mkdir(parents=True, exist_ok=True)
    stem = re.sub(r"[^a-z0-9]+", "_", query.lower()).strip("_")[:30]
    saved, credits = [], []
    for v in vids:
        if len(saved) >= n:
            break
        files = [f for f in v.get("video_files", []) if f.get("file_type") == "video/mp4"
                 and min(f.get("width") or 0, f.get("height") or 0) >= min(w, h)]
        if not files or v.get("duration", 0) < 3:
            continue
        f = min(files, key=lambda f: (f["width"] or 0) * (f["height"] or 0))   # smallest that is still sharp
        dst = out_dir / f"{stem}_{len(saved) + 1}.mp4"
        r = subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f["link"], "-t", str(secs), "-an",
                            "-vf", f"scale={w}:{h}:force_original_aspect_ratio=increase:flags=lanczos,crop={w}:{h},fps=30",
                            "-c:v", "libx264", "-preset", "fast", "-crf", "17", "-pix_fmt", "yuv420p", str(dst)])
        if r.returncode or not dst.exists():
            continue
        saved.append(str(dst))
        credits.append(f"{dst.name} | {v.get('user', {}).get('name', 'Pexels')} | Pexels licence | {v.get('url', '')}")
    if credits:
        with open(episode_dir(slug) / "credits.txt", "a") as fh:
            fh.write("\n".join(credits) + "\n")
    return saved


if __name__ == "__main__":
    import argparse
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("slug")
    ap.add_argument("query")
    ap.add_argument("--n", type=int, default=4)
    ap.add_argument("--secs", type=float, default=6.0)
    a = ap.parse_args()
    files = fetch(episode.resolve(a.slug), a.query, a.n, a.secs)
    print("\n".join(files) if files else f"no clips for '{a.query}'")
