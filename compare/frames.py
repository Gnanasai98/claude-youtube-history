#!/usr/bin/env python3
"""compare frames: frame-by-frame look at one minute of any video, to learn its animation style.

  python pp.py compare frames <url|id|path> [<url|id|path> ...] [--start 1:30] [--secs 60] [--name NAME]

Pass two sources to compare them side by side (for example a competitor URL and our own render).
Each source is a YouTube URL/id (only the window is downloaded, with yt-dlp) or a local video file.
For a URL the cloud needs YouTube cookies: env YTDLP_COOKIES=<cookies.txt> (default
automation/secrets/youtube-cookies.txt in the project files if it exists), or
YTDLP_COOKIES_FROM_BROWSER=chrome on your own computer.

Code measures every frame of the window; Claude reads summary.json and views sheet.jpg + strips.jpg once.
Outputs in $PP_WORKSPACE/compare/<name>/<source>/ :
  sheet.jpg     one frame per second of the minute, timestamped (the storyboard of the window)
  strips.jpg    the 4 busiest moments, 8 consecutive native frames each (how movement is drawn: holds, smears)
  frames/       2 frames per second at 480 px, to zoom into one moment if needed
Measured per source: native and effective animation fps (frame holds: on 1s/2s/3s), cuts and shot
lengths, camera move per shot (static, pan, zoom in/out, push, animated-in-place), easing of moves,
how often the picture changes, brightness/saturation, the colour palette.
"""
from __future__ import annotations

import argparse
import json
import os
import re
import shutil
import statistics as st
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

REPO = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(REPO))
from core.config import slugify, workspace  # noqa: E402

GW, GH = 320, 180          # analysis size (grayscale)
CUT = 0.30                 # mean abs diff (0-1 scale) above this, or >0.12 with low correlation = cut
HOLD = 0.002               # share of pixels changed by >6 levels below this = repeated frame (a hold)
COOKIES_DEFAULT = Path("/mnt/project-files/automation/secrets/youtube-cookies.txt")


def secs(x: str) -> float:
    p = [float(v) for v in str(x).split(":")]
    return sum(v * 60 ** i for i, v in enumerate(reversed(p)))


def ytdlp_cmd() -> list[str]:
    cmd = [sys.executable, "-m", "yt_dlp", "--quiet", "--no-warnings"]
    if shutil.which("node"):
        cmd += ["--js-runtimes", "node"]
    ck = os.environ.get("YTDLP_COOKIES") or (str(COOKIES_DEFAULT) if COOKIES_DEFAULT.exists() else "")
    if ck:
        cmd += ["--cookies", ck]
    if os.environ.get("YTDLP_COOKIES_FROM_BROWSER"):
        cmd += ["--cookies-from-browser", os.environ["YTDLP_COOKIES_FROM_BROWSER"]]
    return cmd


def fetch(src: str, d: Path, start: float, dur: float) -> tuple[Path, float, str]:
    """Return (file, offset inside file, label). Downloads only the window for URLs."""
    p = Path(src).expanduser()
    if p.exists():
        return p, start, p.stem
    m = re.search(r"(?:v=|youtu\.be/|shorts/|embed/|live/)([\w-]{11})", src)
    vid = m.group(1) if m else src if re.fullmatch(r"[\w-]{11}", src) else None
    if not vid:
        raise SystemExit(f"not a file, url or video id: {src}")
    out = d / "window.mp4"
    if not out.exists():
        r = subprocess.run(ytdlp_cmd() + [
            "-f", "bv*[height<=720][ext=mp4]/bv*[height<=720]/b[height<=720]/b",
            "--download-sections", f"*{start}-{start + dur}", "--force-keyframes-at-cuts",
            "-o", str(out), f"https://www.youtube.com/watch?v={vid}"], capture_output=True, text=True, timeout=900)
        got = next(d.glob("window.*"), None)
        if not got:
            why = ("YouTube bot check: cookies expired or missing" if "not a bot" in r.stderr or "Sign in" in r.stderr
                   else "the video servers (googlevideo.com) refuse this environment; cloud sessions usually can't download")
            raise SystemExit(f"download failed for {vid}: {why}. "
                             " Run this command on your own computer, or download the video (or just the minute)"
                             " yourself and pass the file path.")
        if got != out:
            got.rename(out)
    return out, 0.0, vid


def probe(f: Path) -> tuple[int, int, float]:
    r = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                        "stream=width,height,r_frame_rate", "-of", "json", str(f)], capture_output=True, text=True)
    s = json.loads(r.stdout)["streams"][0]
    a, b = s["r_frame_rate"].split("/")
    return s["width"], s["height"], float(a) / float(b)


def read_frames(f: Path, start: float, dur: float, w: int, h: int, color: bool, fps: float | None = None):
    vf = f"scale={w}:{h}:flags=area" + (f",fps={fps}" if fps else "")
    pix, ch = ("rgb24", 3) if color else ("gray", 1)
    p = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(start), "-t", str(dur), "-i", str(f), "-vf", vf,
                        "-f", "rawvideo", "-pix_fmt", pix, "-"], capture_output=True)
    a = np.frombuffer(p.stdout, np.uint8)
    n = a.size // (w * h * ch)
    return a[: n * w * h * ch].reshape((n, h, w, ch) if color else (n, h, w))


def shift(a: np.ndarray, b: np.ndarray) -> tuple[float, float, float]:
    """Global translation b vs a by phase correlation; returns (dx, dy, peak strength)."""
    A, B = np.fft.fft2(a), np.fft.fft2(b)
    R = A * np.conj(B)
    R /= np.abs(R) + 1e-9
    c = np.abs(np.fft.ifft2(R))
    y, x = np.unravel_index(np.argmax(c), c.shape)
    if y > a.shape[0] // 2:
        y -= a.shape[0]
    if x > a.shape[1] // 2:
        x -= a.shape[1]
    return -float(x), -float(y), float(c.max())


def zoom(a: np.ndarray, b: np.ndarray) -> float:
    """Best scale s (b ~ a zoomed by s) among small steps; 1.0 = no zoom."""
    h, w = a.shape
    best, bs = None, 1.0
    for s in (0.97, 0.985, 0.993, 1.0, 1.007, 1.015, 1.03):
        cw, chh = int(w / s), int(h / s)
        if s >= 1:   # zoom in: crop centre of a, scale up
            x0, y0 = (w - cw) // 2, (h - chh) // 2
            img = Image.fromarray(a).crop((x0, y0, x0 + cw, y0 + chh)).resize((w, h))
            ref = b
        else:        # zoom out: crop centre of b instead
            cw, chh = int(w * s), int(h * s)
            x0, y0 = (w - cw) // 2, (h - chh) // 2
            img = Image.fromarray(a).resize((w, h))
            ref = np.asarray(Image.fromarray(b).crop((x0, y0, x0 + cw, y0 + chh)).resize((w, h)))
        m = 8
        e = np.abs(np.asarray(img, np.float32)[m:-m, m:-m] - np.asarray(ref, np.float32)[m:-m, m:-m]).mean()
        if best is None or e < best - 0.05:
            best, bs = e, s
    return bs


def palette(rgb: np.ndarray, k: int = 8) -> list[dict]:
    """Dominant colours over the sampled frames (PIL median cut)."""
    tiles = rgb[:: max(1, len(rgb) // 30)]
    strip = Image.fromarray(np.concatenate(list(tiles[:, ::4, ::4]), axis=1))
    q = strip.quantize(colors=k, method=Image.Quantize.MEDIANCUT)
    pal = q.getpalette()[: k * 3]
    counts = sorted(q.getcolors(), reverse=True)
    tot = sum(c for c, _ in counts)
    return [{"hex": "#%02x%02x%02x" % tuple(pal[i * 3: i * 3 + 3]), "share": round(c / tot, 2)} for c, i in counts]


def tone(rgb: np.ndarray) -> dict:
    x = rgb[:: max(1, len(rgb) // 30)].astype(np.float32) / 255
    mx, mn = x.max(-1), x.min(-1)
    sat = np.where(mx > 0, (mx - mn) / (mx + 1e-6), 0)
    lum = x @ np.array([0.2126, 0.7152, 0.0722], np.float32)
    return {"brightness": round(float(lum.mean()), 2), "dark_pixels": round(float((lum < 0.15).mean()), 2),
            "saturation": round(float(sat.mean()), 2), "contrast": round(float(lum.std()), 2),
            "warmth_r_minus_b": round(float((x[..., 0] - x[..., 2]).mean()), 2)}


def classify(moves: list[tuple[float, float, float, float]], diffs: list[float]) -> dict:
    """moves = (dx, dy, scale, _) per half second within one shot, in px of a 1920-wide frame;
    diffs = 1 per drawn frame, 0 per repeated frame."""
    if not moves:
        return {"move": "single frame"}
    dx = np.array([m[0] for m in moves]); dy = np.array([m[1] for m in moves])
    sc = np.array([m[2] for m in moves]); df = np.array(diffs)
    sp = np.hypot(dx, dy)
    tot_x, tot_y = dx.sum(), dy.sum()
    zin, zout = (sc > 1).mean(), (sc < 1).mean()
    still = float(1 - df.mean()) if len(df) else 1.0
    if np.hypot(tot_x, tot_y) > 60 and np.hypot(tot_x, tot_y) > 0.6 * sp.sum():
        dirn = ("right" if tot_x < 0 else "left") if abs(tot_x) >= abs(tot_y) else ("down" if tot_y < 0 else "up")
        move = f"pan {dirn}"
    elif zin > 0.35 and zin > 2 * zout:
        move = "zoom in"
    elif zout > 0.35 and zout > 2 * zin:
        move = "zoom out"
    elif still > 0.8:
        move = "static hold"
    else:
        move = "animated in place"
    out = {"move": move, "travel_px": round(float(np.hypot(tot_x, tot_y))), "still_frames": round(float(still), 2)}
    if move.startswith("pan") and len(sp) >= 6:
        k = max(1, len(sp) // 4)
        ends, mid = np.r_[sp[:k], sp[-k:]].mean(), sp[k:-k].mean()
        out["easing"] = "eased in/out" if mid > 0 and ends < 0.6 * mid else "linear"
    return out


def contact(frames: list[np.ndarray], labels: list[str], cols: int, out: Path, title: str = "") -> None:
    h, w = frames[0].shape[:2]
    top = 22 if title else 0
    rows = (len(frames) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * w, top + rows * (h + 14)), "black")
    dr = ImageDraw.Draw(sheet)
    if title:
        dr.text((6, 5), title, fill="white")
    for n, (fr, lb) in enumerate(zip(frames, labels)):
        x, y = (n % cols) * w, top + (n // cols) * (h + 14)
        sheet.paste(Image.fromarray(fr), (x, y))
        dr.text((x + 3, y + h + 1), lb, fill="white")
    sheet.save(out, quality=82)


def analyse(src: str, base: Path, start: float, dur: float) -> dict:
    tmp = base / slugify(Path(src).stem if Path(src).exists() else src, 40)
    tmp.mkdir(parents=True, exist_ok=True)
    f, off, label = fetch(src, tmp, start, dur)
    d = base / slugify(label, 40)
    if d != tmp:
        if d.exists():
            shutil.rmtree(d)
        tmp.rename(d)
        f = d / f.name if f.parent == tmp else f
    W, H, fps = probe(f)
    g = read_frames(f, off, dur, GW, GH, color=False).astype(np.float32)
    n = len(g)
    if n < 3:
        raise SystemExit(f"could not read frames from {f}")
    px = 1920 / GW
    diffs, changed, corr = [0.0], [0.0], [1.0]
    for i in range(1, n):
        dd = np.abs(g[i] - g[i - 1])
        diffs.append(float(dd.mean() / 255)); changed.append(float((dd > 6).mean()))
        corr.append(float(np.corrcoef(g[i].ravel(), g[i - 1].ravel())[0, 1]))
    cuts = [i for i in range(1, n) if (diffs[i] > 0.12 and corr[i] < 0.5) or diffs[i] > CUT]
    held = [i > 0 and changed[i] < HOLD for i in range(n)]
    # holds: runs of identical frames -> effective drawing rate
    runs, r = [], 1
    for i in range(1, n):
        if held[i] and i not in cuts:
            r += 1
        else:
            runs.append(r); r = 1
    runs.append(r)
    moving = [x for x in runs if x <= 6]          # longer runs are deliberate still holds, not "on Ns"
    hold_hist = {f"on_{k}s": round(sum(x for x in moving if x == k) / max(1, sum(moving)), 2) for k in (1, 2, 3, 4)}
    changes = sum(1 for i in range(1, n) if not held[i])
    # per-shot camera moves, measured between frames half a second apart (slow moves are sub-pixel per frame)
    step = max(1, int(round(fps / 2)))
    bounds = [0] + cuts + [n]
    shots = []
    for a, b in zip(bounds, bounds[1:]):
        mv, dd = [], []
        for i in range(a + step, b, step):
            p0, p1 = g[i - step], g[i]
            dx, dy, _ = shift(p0, p1)
            if abs(dx) + abs(dy) <= 1:
                sc = zoom(p0.astype(np.uint8), p1.astype(np.uint8)); dx = dy = 0.0
            else:
                sc = 1.0
            mv.append((dx * px, dy * px, sc, 0.0))
        dd = [0.0 if held[i] else 1.0 for i in range(a + 1, b)]
        shots.append({"t": round(start + a / fps, 2), "len_s": round((b - a) / fps, 2),
                      "motion": round(float(np.mean(diffs[a + 1:b] or [0])), 4),
                      "frames_drawn": round(float(np.mean(dd or [0])), 2), **classify(mv, dd)})
    lens = [s["len_s"] for s in shots]
    moves = {}
    for s in shots:
        k = s["move"].split()[0] if s["move"].startswith("pan") else s["move"]
        moves[k] = round(moves.get(k, 0) + s["len_s"] / (n / fps), 2)
    # visuals: 1 fps sheet, 2 fps frames, strips of the busiest moments
    col = read_frames(f, off, dur, 480, 270, color=True, fps=2)
    fd = d / "frames"; fd.mkdir(exist_ok=True)
    for i, fr in enumerate(col):
        Image.fromarray(fr).save(fd / f"{int(start + i / 2) // 60}m{(start + i / 2) % 60:04.1f}s.jpg", quality=80)
    sec = col[::2]
    small = [np.asarray(Image.fromarray(x).resize((240, 135))) for x in sec]
    contact(small, [f"{int(start + i) // 60}:{int(start + i) % 60:02d}" for i in range(len(small))], 10,
            d / "sheet.jpg", f"{label}  1 frame per second from {int(start) // 60}:{int(start) % 60:02d}")
    per_sec = [float(np.mean(diffs[int(i * fps): int((i + 1) * fps)] or [0])) for i in range(int(n / fps))]
    cut_secs = {int(c / fps) for c in cuts}
    busy = [i for i in sorted(range(len(per_sec)), key=lambda i: -per_sec[i]) if i not in cut_secs]
    picks = []
    for i in busy:
        if all(abs(i - j) >= 5 for j in picks):
            picks.append(i)
        if len(picks) == 4:
            break
    strip_frames, strip_labels = [], []
    k = 8   # 8 consecutive native frames per moment
    for i in sorted(picks):
        a0 = int(i * fps)
        fr = read_frames(f, off + i, k / fps + 0.02, 320, 180, color=True)[:k]
        for j, x in enumerate(fr):
            strip_frames.append(x)
            rep = a0 + j < n and held[a0 + j] and j > 0
            strip_labels.append(f"{int(start + i) // 60}:{int(start + i) % 60:02d} f{j + 1}" + (" = repeat" if rep else ""))
    if strip_frames:
        contact(strip_frames, strip_labels, k, d / "strips.jpg",
                f"{label}  4 busiest moments, 8 consecutive frames each at {fps:g} fps ('= repeat' = held frame)")
    if f.name == "window.mp4":
        f.unlink()
    return {
        "source": src, "label": label, "window": f"{int(start) // 60}:{int(start) % 60:02d} +{int(dur)}s",
        "size": f"{W}x{H}", "native_fps": round(fps, 2),
        "effective_drawing_fps": round(changes / (n / fps), 1),
        "frame_holds": hold_hist,
        "cuts": len(cuts), "shots": len(shots),
        "shot_len_s": {"median": round(st.median(lens), 1), "mean": round(st.mean(lens), 1),
                       "min": round(min(lens), 1), "max": round(max(lens), 1)},
        "move_share_of_time": moves,
        "eased_pans": sum(1 for s in shots if s.get("easing") == "eased in/out"),
        "linear_pans": sum(1 for s in shots if s.get("easing") == "linear"),
        "motion_per_sec": [round(x, 3) for x in per_sec],
        "tone": tone(col), "palette": palette(col),
        "shot_list": shots[:60],
        "sheet": str(d / "sheet.jpg"), "strips": str(d / "strips.jpg"), "frames_dir": str(fd),
    }


def main(argv=None):
    p = argparse.ArgumentParser(prog="pp.py compare frames")
    p.add_argument("sources", nargs="+")
    p.add_argument("--start", default="0", help="m:ss where the minute starts (default 0:00)")
    p.add_argument("--secs", type=float, default=60)
    p.add_argument("--name")
    a = p.parse_args(argv)
    start = secs(a.start)
    from datetime import date
    base = workspace() / "compare" / (a.name or f"{date.today()}-frames")
    base.mkdir(parents=True, exist_ok=True)
    out = {"mode": "frames", "videos": [analyse(s, base, start, a.secs) for s in a.sources], "dir": str(base)}
    (base / "summary.json").write_text(json.dumps(out, indent=1))
    print(f"{base}/summary.json")
    for v in out["videos"]:
        print(f"  {v['label']}: {v['native_fps']} fps, draws {v['effective_drawing_fps']}/s {v['frame_holds']} | "
              f"{v['cuts']} cuts, median shot {v['shot_len_s']['median']}s | {v['move_share_of_time']}")


if __name__ == "__main__":
    main()
