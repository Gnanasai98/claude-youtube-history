"""Download free stock video clips into the episode's clips/ folder, ready for Reel backgrounds.

  python pp.py auto broll <slug> "<search words>" [--n 4] [--secs 6]

Source: Pixabay (PIXABAY_API_KEY, free at pixabay.com/api/docs), else Pexels (PEXELS_API_KEY), else
Wikimedia Commons videos (no key; smaller library). Keys live in the environment, never in the repo. Only renditions sharp enough for
the target size are used (at most 1.25x upscale after cropping).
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


def _candidates(query: str, n: int, short: bool) -> list[dict]:
    """[{url, w, h, credit}] best first. Portrait first for Shorts."""
    ua = {"User-Agent": "TheElseVideoPipeline/1.0"}
    out = []
    if os.environ.get("PIXABAY_API_KEY"):
        q = {"key": os.environ["PIXABAY_API_KEY"], "q": query[:100], "per_page": max(3, n * 4), "video_type": "film",
             "safesearch": "true"}
        with urllib.request.urlopen(urllib.request.Request("https://pixabay.com/api/videos/?" + urllib.parse.urlencode(q),
                                                           headers=ua), timeout=30) as r:
            for v in json.loads(r.read()).get("hits", []):
                if v.get("duration", 0) < 3:
                    continue
                rends = [x for x in v.get("videos", {}).values() if x.get("url") and x.get("width")]
                out.append({"rends": [(x["url"], x["width"], x["height"]) for x in rends],
                            "credit": f"{v.get('user', 'Pixabay')} | Pixabay licence | {v.get('pageURL', '')}"})
    elif os.environ.get("PEXELS_API_KEY"):
        q = {"query": query, "orientation": "portrait" if short else "landscape", "per_page": n * 3, "size": "medium"}
        req = urllib.request.Request("https://api.pexels.com/videos/search?" + urllib.parse.urlencode(q),
                                     headers={"Authorization": os.environ["PEXELS_API_KEY"], **ua})
        with urllib.request.urlopen(req, timeout=30) as r:
            for v in json.loads(r.read()).get("videos", []):
                if v.get("duration", 0) < 3:
                    continue
                rends = [(f["link"], f["width"], f["height"]) for f in v.get("video_files", [])
                         if f.get("file_type") == "video/mp4" and f.get("width")]
                out.append({"rends": rends, "credit": f"{v.get('user', {}).get('name', 'Pexels')} | Pexels licence | {v.get('url', '')}"})
    else:   # no key: freely licensed videos on Wikimedia Commons (smaller library, no signup)
        q = {"action": "query", "format": "json", "generator": "search", "gsrsearch": f"{query} filetype:video",
             "gsrnamespace": 6, "gsrlimit": n * 4, "prop": "imageinfo", "iiprop": "url|size|extmetadata"}
        with urllib.request.urlopen(urllib.request.Request("https://commons.wikimedia.org/w/api.php?" +
                                                           urllib.parse.urlencode(q), headers=ua), timeout=30) as r:
            pages = json.loads(r.read()).get("query", {}).get("pages", {}).values()
        for pg in sorted(pages, key=lambda p: p.get("index", 0)):
            info = (pg.get("imageinfo") or [{}])[0]
            meta = info.get("extmetadata", {})
            lic = re.sub(r"<[^>]+>", "", meta.get("LicenseShortName", {}).get("value", ""))
            if not lic.lower().startswith(("cc0", "public domain", "pd", "cc by", "cc-by")) or info.get("duration", 9) < 3:
                continue
            author = re.sub(r"<[^>]+>", "", meta.get("Artist", {}).get("value", "unknown"))[:60]
            out.append({"rends": [(info["url"], info.get("width", 0), info.get("height", 0))],
                        "credit": f"{author} | {lic} | {info.get('descriptionurl', '')}"})
    return out


def fetch(slug: str, query: str, n: int = 4, secs: float = 6.0) -> list[str]:
    short = int(episode.load(slug).get("minutes", 10)) <= 1
    w, h = (1080, 1920) if short else (1920, 1080)
    cands = _candidates(query, n, short)
    # portrait sources first for Shorts, landscape first for long videos
    cands.sort(key=lambda c: 0 if any((rh > rw) == short for _, rw, rh in c["rends"]) else 1)
    out_dir = episode_dir(slug) / "clips"
    out_dir.mkdir(parents=True, exist_ok=True)
    stem = re.sub(r"[^a-z0-9]+", "_", query.lower()).strip("_")[:30]
    saved, credits = [], []
    for c in cands:
        if len(saved) >= n:
            break
        sharp = [r for r in c["rends"] if max(w / r[1], h / r[2]) <= 1.25]   # cover-crop upscale
        if not sharp:
            continue
        url = min(sharp, key=lambda r: r[1] * r[2])[0]                        # smallest that is still sharp
        dst = out_dir / f"{stem}_{len(saved) + 1}.mp4"
        r = subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-user_agent", "TheElseVideoPipeline/1.0",
                            "-i", url, "-t", str(secs), "-an",
                            "-vf", f"scale={w}:{h}:force_original_aspect_ratio=increase:flags=lanczos,crop={w}:{h},fps=30",
                            "-c:v", "libx264", "-preset", "fast", "-crf", "17", "-pix_fmt", "yuv420p", str(dst)])
        if r.returncode or not dst.exists():
            continue
        saved.append(str(dst))
        credits.append(f"{dst.name} | {c['credit']}")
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
