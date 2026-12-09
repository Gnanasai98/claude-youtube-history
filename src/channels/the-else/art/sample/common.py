"""Shared timing, fonts, word-by-word caption state and render helpers for the style samples.

  Sample paths (pics, voice, word timings) are set at the top of this file.
"""
import json, math, subprocess, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageOps, ImageChops

W, H, FPS = 1920, 1080, 30
DUR = 14.0
PICS = os.environ.get("THE_ELSE_PICS", "/mnt/project-files/the-else/costco-episode/pics/")
_WD = os.environ.get("THE_ELSE_WORDS", "/mnt/project-files/the-else/signature-style/2026-12-09-mixed-style/four-style-words")
WORDS = [tuple(w) for w in json.load(open(os.path.join(_WD, "words.json")))]
VO = os.path.join(_WD, "vo.mp3")
# beats
B1, B2, B3 = 0.0, 5.65, 8.95  # $1.50/1985 | today flat vs inflation | 245M a year

_fc = {}
def F(path, size):
    k = (path, size)
    if k not in _fc: _fc[k] = ImageFont.truetype(path, size)
    return _fc[k]
INTER = "/usr/share/fonts/opentype/inter/InterDisplay-Black.otf"
INTERB = "/usr/share/fonts/opentype/inter/InterDisplay-Bold.otf"
MONO = "/usr/share/fonts/truetype/jetbrains-mono/JetBrainsMono-ExtraBold.ttf"
MONOR = "/usr/share/fonts/truetype/jetbrains-mono/JetBrainsMono-Medium.ttf"
SERIFB = "/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf"
SERIF = "/usr/share/fonts/truetype/liberation/LiberationSerif-Regular.ttf"
SERIFI = "/usr/share/fonts/truetype/liberation/LiberationSerif-Italic.ttf"
COURIER = "/usr/share/fonts/truetype/liberation/LiberationMono-Bold.ttf"

def clamp(x, a=0.0, b=1.0): return max(a, min(b, x))
def ease(x): x = clamp(x); return 1 - (1 - x) ** 3
def ease_io(x): x = clamp(x); return x * x * (3 - 2 * x)
def back(x, s=1.7):
    x = clamp(x); x -= 1; return x * x * ((s + 1) * x + s) + 1

def load(name, size=None):
    im = Image.open(PICS + name + ".jpg").convert("RGB")
    if size:
        im = ImageOps.fit(im, size, Image.LANCZOS)
    return im

def kenburns(img, t, size, z0=1.0, z1=1.12, cx0=0.5, cy0=0.5, cx1=0.5, cy1=0.5):
    """crop a moving window from img and resize to size"""
    iw, ih = img.size
    tw, th = size
    z = z0 + (z1 - z0) * t
    ar = tw / th
    cw = iw / z; ch = cw / ar
    if ch > ih / z: ch = ih / z; cw = ch * ar
    cx = (cx0 + (cx1 - cx0) * t) * iw; cy = (cy0 + (cy1 - cy0) * t) * ih
    x0 = clamp(cx - cw / 2, 0, iw - cw); y0 = clamp(cy - ch / 2, 0, ih - ch)
    return img.resize(size, Image.BILINEAR, box=(x0, y0, x0 + cw, y0 + ch))

SPLITS = [(0, 1), (1, 4), (4, 9), (9, 13), (13, 18), (18, 20), (20, 22), (22, 23), (23, 26), (26, 28), (28, 32)]
def chunks():
    return [WORDS[a:b] for a, b in SPLITS]
CHUNKS = chunks()

def caption_state(t):
    """(list of words in current phrase, index of active word) or None"""
    for i, c in enumerate(CHUNKS):
        end = CHUNKS[i + 1][0][0] if i + 1 < len(CHUNKS) else c[-1][1] + 0.8
        if c[0][0] - 0.05 <= t < end:
            act = 0
            for j, w in enumerate(c):
                if t >= w[0] - 0.03: act = j
            return [w[2] for w in c], act, t - c[0][0]
    return None

def inflation(year):
    """$1.50 in 1985 dollars -> nominal in year (CPI-U, 107.6 -> 321.9 in 2025), smooth approx"""
    pts = [(1985, 107.6), (1990, 130.7), (1995, 152.4), (2000, 172.2), (2005, 195.3), (2010, 218.1),
           (2015, 237.0), (2020, 258.8), (2022, 292.7), (2025, 321.9)]
    for (y0, c0), (y1, c1) in zip(pts, pts[1:]):
        if y0 <= year <= y1:
            c = c0 + (c1 - c0) * (year - y0) / (y1 - y0)
            return 1.5 * c / 107.6
    return 1.5 * 321.9 / 107.6

def count_fmt(v):
    return f"{int(v):,}"

def render(name, frame_fn, dur=DUR, out_dir=os.environ.get("THE_ELSE_OUT", "out"), every=1):
    os.makedirs(out_dir, exist_ok=True)
    out = f"{out_dir}/{name}.mp4"
    n = int(dur * FPS)
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                          "-i", VO, "-filter_complex", "[1:a]apad[a]", "-map", "0:v", "-map", "[a]", "-shortest",
                          "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k", out],
                         stdin=subprocess.PIPE)
    for i in range(0, n):
        im = frame_fn(i / FPS)
        p.stdin.write(im.convert("RGB").tobytes())
    p.stdin.close(); p.wait()
    return out

def stills(name, frame_fn, ts=(2.6, 4.8, 7.6, 12.8), out_dir=os.environ.get("THE_ELSE_OUT", "out")):
    os.makedirs(out_dir, exist_ok=True)
    for i, t in enumerate(ts):
        frame_fn(t).convert("RGB").save(f"{out_dir}/{name}_{i}.jpg", quality=90)
