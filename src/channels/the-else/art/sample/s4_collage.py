"""Style 4: CUT & PASTE — stop-motion paper collage on kraft board: cut-out photos, price stickers, paper charts."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fx import *

KRAFT = (190, 152, 104); INKC = (20, 18, 16); YEL = (255, 214, 64); RED = (222, 52, 44); WHITEP = (247, 244, 236)
STEP = 1 / 10  # stop-motion: 10 poses a second

def make_kraft():
    rng = np.random.default_rng(1)
    a = np.full((H, W, 3), KRAFT, np.float32)
    n = rng.normal(0, 1, (H // 3, W // 3)).astype(np.float32)
    n = np.asarray(Image.fromarray(((n * 30) + 128).clip(0, 255).astype(np.uint8)).resize((W, H), Image.BICUBIC), np.float32) - 128
    a += n[..., None] * 0.25
    fib = rng.random((H, W)) > 0.996
    a[fib] -= 35
    yy, xx = np.mgrid[0:H, 0:W]
    v = ((xx / W - 0.5) ** 2 + (yy / H - 0.5) ** 2)
    a *= (1 - v * 0.6)[..., None]
    return Image.fromarray(a.clip(0, 255).astype(np.uint8))
KR = make_kraft()

def torn(size, amp=5, seed=0):
    w, h = size; rng = np.random.default_rng(seed)
    m = Image.new("L", size, 0); d = ImageDraw.Draw(m)
    pts = []
    for x in np.linspace(0, w, 60): pts.append((x, amp + rng.uniform(-amp, amp)))
    for y in np.linspace(0, h, 40): pts.append((w - amp - rng.uniform(-amp, amp), y))
    for x in np.linspace(w, 0, 60): pts.append((x, h - amp - rng.uniform(-amp, amp)))
    for y in np.linspace(h, 0, 40): pts.append((amp + rng.uniform(-amp, amp), y))
    d.polygon(pts, fill=255)
    return m

def cutout(img, border=16, seed=0):
    """photo printed with white border, torn outer edge"""
    w, h = img.size
    out = Image.new("RGBA", (w + 2 * border, h + 2 * border), WHITEP + (255,))
    out.paste(img, (border, border))
    out.putalpha(torn(out.size, 4, seed))
    return out

def strip(txt, f, bg=WHITEP, fg=INKC, pad=(26, 14), seed=0):
    bb = f.getbbox(txt); w = bb[2] - bb[0] + 2 * pad[0]; h = bb[3] - bb[1] + 2 * pad[1]
    im = Image.new("RGBA", (w, h), bg + (255,)); d = ImageDraw.Draw(im)
    d.text((pad[0] - bb[0], pad[1] - bb[1]), txt, font=f, fill=fg)
    im.putalpha(torn((w, h), 3, seed))
    return im

def sticker(txt, f, d=260, bg=RED, fg=WHITEP):
    im = Image.new("RGBA", (d, d), (0, 0, 0, 0)); dd = ImageDraw.Draw(im)
    dd.ellipse([4, 4, d - 4, d - 4], fill=bg)
    dd.ellipse([18, 18, d - 18, d - 18], outline=fg, width=3)
    dd.text((d / 2, d / 2), txt, font=f, fill=fg, anchor="mm")
    return im

def place(base, im, center, rot=0.0, scale=1.0, shadow=True, lift=1.0):
    if scale <= 0.01: return
    if scale != 1: im = im.resize((max(1, int(im.size[0] * scale)), max(1, int(im.size[1] * scale))), Image.BILINEAR)
    if rot: im = im.rotate(rot, expand=True, resample=Image.BICUBIC)
    x, y = int(center[0] - im.size[0] / 2), int(center[1] - im.size[1] / 2)
    if shadow:
        sh = Image.new("RGBA", im.size, (0, 0, 0, 0)); sh.putalpha(im.getchannel("A").point(lambda v: v * 0.45))
        sh = sh.filter(ImageFilter.GaussianBlur(6 + 6 * lift))
        o = int(8 + 10 * lift)
        base.alpha_composite(sh, (x + o, y + o)) if 0 <= x + o and 0 <= y + o else base.paste(sh, (x + o, y + o), sh)
    base.paste(im, (x, y), im) if (x < 0 or y < 0) else base.alpha_composite(im, (x, y))

def tape(base, c, rot):
    tp = Image.new("RGBA", (180, 50), (240, 232, 200, 170)); tp.putalpha(ImageChops.multiply(tp.getchannel("A"), torn((180, 50), 3, 7)))
    place(base, tp, c, rot, shadow=False)

PH_A = cutout(ImageOps.fit(load("combo_queens"), (980, 690), Image.LANCZOS, centering=(0.4, 0.5)), seed=1)
PH_C = cutout(ImageOps.fit(load("fc_queens"), (820, 600), Image.LANCZOS, centering=(0.62, 0.45)), seed=2)
PH_C2 = cutout(ImageOps.fit(load("hotdog_jp"), (420, 300), Image.LANCZOS), seed=3)
PRICE = strip("$1.50", F(INTER, 210), YEL, INKC, (40, 26), 4)
S1985 = sticker("1985", F(INTER, 70))
f_cap = F(MONO, 44)

def jit(i, seed, a=1.0):
    rng = np.random.default_rng(i * 131 + seed)
    return rng.uniform(-a, a)

def pop(t, t0, dur=0.3):
    """stop-motion arrival: scale from 1.25 (lifted) down to 1"""
    k = clamp((t - t0) / dur)
    if t < t0: return 0, 1
    return 1 + 0.25 * (1 - ease(k)), 1 - ease(k)

def beat_a(t, base, fi):
    # photo slides in from left in steps
    k = ease(t / 0.6)
    place(base, PH_A, (640 - 900 * (1 - k), 470), -3 + jit(fi, 1, 0.3))
    tape(base, (300 - 900 * (1 - k), 150), 12); tape(base, (1020 - 900 * (1 - k), 830), -8)
    s, lift = pop(t, 0.2)
    place(base, PRICE, (1430 + jit(fi, 2, 2), 360 + jit(fi, 3, 2)), 5 + jit(fi, 4, 0.5), s, lift=lift + 0.2)
    if t > 0.9:
        s, lift = pop(t, 0.9)
        place(base, strip("HOT DOG + SODA", F(INTER, 54), WHITEP, INKC, seed=5), (1440, 600), -3, s, lift=lift)
    if t > 4.25:
        s, lift = pop(t, 4.25)
        place(base, S1985, (1700, 760), 12, s, lift=lift)

def chart_xy(year, price):
    x0, x1, y0, y1 = 260, 1480, 880, 260
    return (x0 + (year - 1985) / 40 * (x1 - x0), y0 - price / 5.0 * (y0 - y1))

BAR_COLS = [(232, 226, 210), (210, 222, 230), (236, 214, 196), (214, 230, 206), (236, 226, 190)]
def beat_b(t, base, fi):
    lt = t - B2
    d = ImageDraw.Draw(base)
    # paper bars per decade (inflation-adjusted price of the combo)
    yrs = [1985, 1995, 2005, 2015, 2025]
    for i, yr in enumerate(yrs):
        t0 = 0.3 + i * 0.42
        if lt < t0: continue
        k = ease((lt - t0) / 0.3)
        v = inflation(yr)
        x, ytop = chart_xy(yr, v * k); _, yb = chart_xy(yr, 0)
        bw = 190
        bar = Image.new("RGBA", (bw, max(2, int(yb - ytop))), BAR_COLS[i] + (255,))
        bar.putalpha(torn(bar.size, 3, 20 + i))
        place(base, bar, (x, (ytop + yb) / 2), jit(fi, 30 + i, 0.6), lift=0.2)
        if k >= 1:
            lab = strip(f"${v:.2f}", F(INTER, 50), WHITEP, INKC, (16, 8), 40 + i)
            place(base, lab, (x, ytop - 40), jit(fi, 50 + i, 1.0) + (-4 if i % 2 else 4), lift=0.2)
        yl = strip(str(yr), F(MONO, 36), INKC, WHITEP, (12, 6), 60 + i)
        place(base, yl, (x, yb + 34), 0, shadow=False)
    # red yarn at $1.50
    yk = ease((lt - 0.2) / 1.4)
    if yk > 0:
        x0, y = chart_xy(1980, 1.5); x1, _ = chart_xy(2030, 1.5)
        xe = x0 + (x1 - x0) * yk
        pts = [(x, y + 3 * math.sin(x / 40 + fi * 0.0)) for x in np.linspace(x0, xe, 80)]
        d.line([(px + 4, py + 6) for px, py in pts], fill=(90, 60, 40), width=8)
        d.line(pts, fill=RED, width=9)
        for px in (x0, xe):
            d.ellipse([px - 14, y - 14, px + 14, y + 14], fill=(240, 200, 40), outline=INKC, width=2)
    if lt > 1.2:
        s, lift = pop(lt, 1.2)
        place(base, sticker("$1.50", F(INTER, 56), 190, RED), (chart_xy(2030, 1.5)[0] + 60, chart_xy(2030, 1.5)[1]), -10, s, lift=lift)
    if lt > 1.35:
        s, lift = pop(lt, 1.35)
        place(base, strip("40 YEARS. ONE PRICE.", F(INTER, 70), YEL, INKC, (30, 16), 70), (560, 140), -2, s, lift=lift)
    if lt > 2.3:
        s, lift = pop(lt, 2.3)
        place(base, strip("what it costs if it tracked inflation", F(SERIFI, 40), WHITEP, INKC, (18, 10), 71), (1400, 150), 3, s, lift=lift)

def beat_c(t, base, fi):
    lt = t - B3
    k = ease(lt / 0.5)
    place(base, PH_C, (560, 500 + 800 * (1 - k)), 2 + jit(fi, 80, 0.3))
    tape(base, (560, 190 + 800 * (1 - k)), -4)
    if lt > 0.4:
        place(base, PH_C2, (300, 860 + 400 * (1 - ease((lt - 0.4) / 0.4))), -9)
    # flip tiles
    v = int(245_000_000 * ease_io((t - 10.75) / 1.4)) if t > 10.75 else 0
    s = f"{v:,}".rjust(11)
    if t > 10.0:
        x = 1080; y = 420
        for i, ch in enumerate(s):
            if ch == " ": x += 64; continue
            if ch == ",":
                d = ImageDraw.Draw(base); d.text((x + 18, y + 125), ",", font=F(INTER, 110), fill=INKC, anchor="ms"); x += 36; continue
            tile = Image.new("RGBA", (64 + 6, 130), (247, 244, 236, 255)); td = ImageDraw.Draw(tile)
            td.text((35, 66), ch, font=F(INTER, 104), fill=INKC, anchor="mm")
            td.line([(0, 65), (70, 65)], fill=(180, 170, 150), width=2)
            place(base, tile, (x + 35, y + 65), jit(fi, 100 + i, 1.5), lift=0.15)
            x += 74
    if t > 12.4:
        s_, lift = pop(t, 12.4)
        place(base, strip("COMBOS SOLD IN ONE YEAR", F(INTER, 56), YEL, INKC, (24, 12), 90), (1480, 680), -2, s_, lift=lift)

def caption(t, base):
    st = caption_state(t)
    if not st: return
    words, act, _ = st
    f = f_cap; sp = 18
    tiles = []
    for i, w in enumerate(words):
        bg = YEL if i == act else INKC; fg = INKC if i == act else WHITEP
        if i > act: fg = (150, 150, 150)
        bb = f.getbbox(w.upper()); tw = bb[2] - bb[0] + 36
        im = Image.new("RGBA", (tw, 70), bg + (255,)); d = ImageDraw.Draw(im)
        d.text((18 - bb[0], 35), w.upper(), font=f, fill=fg, anchor="lm")
        tiles.append(im)
    tot = sum(i.size[0] for i in tiles) + sp * (len(tiles) - 1)
    x = W / 2 - tot / 2
    for i, im in enumerate(tiles):
        place(base, im, (x + im.size[0] / 2, 1000), (-1.5 if i % 2 else 1.2), lift=0.05)
        x += im.size[0] + sp

def frame(t):
    fi = int(t / STEP); tq = fi * STEP  # stop-motion pose time
    base = KR.copy().convert("RGBA")
    if tq < B2: beat_a(tq, base, fi)
    elif tq < B3: beat_b(tq, base, fi)
    else: beat_c(tq, base, fi)
    caption(t, base)
    return base

if __name__ == "__main__":
    if "stills" in sys.argv: stills("collage", frame, ts=(2.6, 4.8, 8.5, 12.9))
    else: render("4-collage", frame)
