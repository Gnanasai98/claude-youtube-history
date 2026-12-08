"""Download freely licensed images from Wikimedia Commons into the episode's pics/ folder.

  python pp.py auto pics <slug> "<search words>" [--n 6]

Saves pics/<word>_<i>.jpg (at least 1600 px wide, up to 2560) and appends "file | author | licence | page" lines to
credits.txt, which goes into the video description. Prints one line per saved file.
"""
from __future__ import annotations

import json
import re
import sys
import urllib.parse
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from core import episode  # noqa: E402
from core.config import episode_dir  # noqa: E402

API = "https://commons.wikimedia.org/w/api.php"
UA = {"User-Agent": "TheElseVideoPipeline/1.0 (automated documentary renderer)"}
OK_LICENCES = ("cc0", "public domain", "pd", "cc by", "cc-by")


def _get(url: str) -> bytes:
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30) as r:
        return r.read()


def _clean(html: str) -> str:
    return re.sub(r"<[^>]+>", "", html or "").strip()[:80]


def fetch(slug: str, query: str, n: int = 6) -> list[str]:
    q = {"action": "query", "format": "json", "generator": "search", "gsrsearch": f"{query} filetype:bitmap",
         "gsrnamespace": 6, "gsrlimit": n * 3, "prop": "imageinfo", "iiprop": "url|extmetadata|size",
         "iiurlwidth": 2560}
    data = json.loads(_get(API + "?" + urllib.parse.urlencode(q)))
    pages = sorted(data.get("query", {}).get("pages", {}).values(), key=lambda p: p.get("index", 0))
    out_dir = episode_dir(slug) / "pics"
    out_dir.mkdir(parents=True, exist_ok=True)
    stem = re.sub(r"[^a-z0-9]+", "_", query.lower()).strip("_")[:30]
    saved, credits = [], []
    for p in pages:
        if len(saved) >= n:
            break
        info = (p.get("imageinfo") or [{}])[0]
        meta = info.get("extmetadata", {})
        lic = _clean(meta.get("LicenseShortName", {}).get("value", ""))
        if not lic.lower().startswith(OK_LICENCES) or info.get("width", 0) < 1600:
            continue
        url = info.get("thumburl") or info.get("url")
        if not url or not re.search(r"\.(jpe?g|png)$", url, re.I):
            continue
        dst = out_dir / f"{stem}_{len(saved) + 1}.jpg"
        try:
            dst.write_bytes(_get(url))
        except Exception:  # noqa: BLE001
            continue
        author = _clean(meta.get("Artist", {}).get("value", "unknown"))
        saved.append(str(dst))
        credits.append(f"{dst.name} | {author} | {lic} | {info.get('descriptionurl', '')}")
    if credits:
        with open(episode_dir(slug) / "credits.txt", "a") as f:
            f.write("\n".join(credits) + "\n")
    return saved


if __name__ == "__main__":
    import argparse
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("slug")
    ap.add_argument("query")
    ap.add_argument("--n", type=int, default=6)
    a = ap.parse_args()
    files = fetch(episode.resolve(a.slug), a.query, a.n)
    print("\n".join(files) if files else f"no freely licensed images for '{a.query}'")
