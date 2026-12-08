"""Animated candlestick chart clip from real prices, for Reel backgrounds (used in the owner-approved Short).

  python pp.py auto chart <slug> BTCUSDT "2026-12-04 13:00" [--interval 1m] [--count 60] [--secs 6]
  python pp.py auto chart <slug> prices.csv                  (CSV: time,open,high,low,close; any market)

Crypto prices come from Binance's public klines endpoint (no key). Candles draw in one by one over
--secs; red for down, green for up, the last price tracked on the right. Writes DIR/clips/chart_<name>.mp4
at the episode's size (1080x1920 for Shorts) and adds a credit line. Prints the path.
"""
from __future__ import annotations

import csv
import datetime as dt
import json
import os
import subprocess
import sys
import urllib.parse
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from core import episode  # noqa: E402
from core.config import episode_dir  # noqa: E402


def _binance(symbol: str, start: str, interval: str, count: int) -> list[tuple]:
    t0 = int(dt.datetime.fromisoformat(start).replace(tzinfo=dt.timezone.utc).timestamp() * 1000)
    q = {"symbol": symbol.upper(), "interval": interval, "startTime": t0, "limit": count}
    req = urllib.request.Request("https://api.binance.com/api/v3/klines?" + urllib.parse.urlencode(q),
                                 headers={"User-Agent": "TheElseVideoPipeline/1.0"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return [(k[0], float(k[1]), float(k[2]), float(k[3]), float(k[4])) for k in json.loads(r.read())]


def _csv(path: str) -> list[tuple]:
    with open(path) as f:
        return [(row[0], *map(float, row[1:5])) for row in csv.reader(f) if row and row[1][:1].isdigit()]


def render(slug: str, rows: list[tuple], name: str, secs: float, source: str) -> Path:
    short = int(episode.load(slug).get("minutes", 10)) <= 1
    if short:
        os.environ["ELSE_FORMAT"] = "short"
    sys.path.insert(0, str(Path(__file__).resolve().parent / "motion"))
    import engine
    from PIL import ImageDraw
    W, H, FPS = engine.W, engine.H, engine.FPS
    lo, hi = min(r[3] for r in rows), max(r[2] for r in rows)
    pad = (hi - lo) * 0.08 or 1
    lo, hi = lo - pad, hi + pad
    top, bot = int(H * 0.18), int(H * 0.82)
    left, right = 60, W - (220 if not short else 60)
    step = (right - left) / len(rows)
    y = lambda p: bot - (p - lo) / (hi - lo) * (bot - top)  # noqa: E731
    bg = engine.make_bg(engine.RED).convert("RGBA")
    vig = engine.make_vignette()
    out = episode_dir(slug) / "clips" / f"chart_{name}.mp4"
    out.parent.mkdir(parents=True, exist_ok=True)
    n = int(secs * FPS)
    proc = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                             "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "slow", "-crf", "16",
                             "-pix_fmt", "yuv420p", str(out)], stdin=subprocess.PIPE)
    for i in range(n):
        fr = bg.copy()
        d = ImageDraw.Draw(fr)
        for gy in range(top, bot + 1, (bot - top) // 6):
            d.line((left, gy, right, gy), fill=(42, 40, 54, 255), width=2)
        shown = engine.ease_io(i / max(1, n - 1)) * len(rows)
        for j, (_, o, h, l, c) in enumerate(rows[: int(shown) + 1]):
            a = 255 if j < int(shown) else int(255 * (shown - int(shown)))
            col = (engine.GREEN if c >= o else engine.RED) + (a,)
            x = left + (j + 0.5) * step
            d.line((x, y(h), x, y(l)), fill=col, width=max(2, int(step * 0.12)))
            y0, y1 = sorted((y(o), y(c)))
            d.rectangle((x - step * 0.35, y0, x + step * 0.35, max(y1, y0 + 2)), fill=col)
        last = rows[min(len(rows) - 1, int(shown))][4]
        lab = engine.text_sprite(f"${last:,.0f}", "black", 64 if short else 54, engine.WHITE)
        fr.alpha_composite(lab, (int(min(right - lab.width // 2, W - lab.width)), int(y(last) - lab.height / 2)))
        fr.alpha_composite(vig)
        proc.stdin.write(fr.convert("RGB").tobytes())
    proc.stdin.close()
    proc.wait()
    with open(episode_dir(slug) / "credits.txt", "a") as f:
        f.write(f"{out.name} | price data: {source} | chart by The Else\n")
    return out


if __name__ == "__main__":
    import argparse
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("slug")
    ap.add_argument("source", help="Binance symbol (e.g. BTCUSDT) or a CSV path")
    ap.add_argument("start", nargs="?", help="UTC start, e.g. '2026-12-04 13:00' (Binance only)")
    ap.add_argument("--interval", default="1m")
    ap.add_argument("--count", type=int, default=60)
    ap.add_argument("--secs", type=float, default=6.0)
    a = ap.parse_args()
    slug = episode.resolve(a.slug)
    if a.source.endswith(".csv"):
        rows, name, src = _csv(a.source), Path(a.source).stem, "see the description's sources"
    else:
        rows, name, src = _binance(a.source, a.start, a.interval, a.count), a.source.lower(), "Binance"
    print(render(slug, rows, name, a.secs, src))
