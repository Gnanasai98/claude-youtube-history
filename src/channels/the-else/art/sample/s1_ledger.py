"""Style 1: THE LEDGER — ink drawings and hand-ruled charts on accountant's graph paper."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fx import *

PAPER = (244, 239, 225); GRID = (168, 196, 214); GRID2 = (120, 160, 190); MARGIN = (214, 80, 80)
INK = (26, 36, 84); RED = (200, 40, 40); HL = (120, 230, 120)
PH = 3 * H + 200

def make_paper():
    a = np.full((PH, W + 80, 3), PAPER, np.float32)
    rng = np.random.default_rng(3)
    n = rng.normal(0, 1, (PH // 4, (W + 80) // 4)).astype(np.float32)
    n = np.asarray(Image.fromarray(((n * 20) + 128).clip(0, 255).astype(np.uint8)).resize((W + 80, PH), Image.BICUBIC), np.float32) - 128
    a += n[..., None] * 0.18
    im = Image.fromarray(a.clip(0, 255).astype(np.uint8))
    d = ImageDraw.Draw(im)
    for x in range(0, W + 80, 30):
        d.line([(x, 0), (x, PH)], fill=GRID2 if x % 150 == 0 else GRID, width=2 if x % 150 == 0 else 1)
    for y in range(0, PH, 30):
        d.line([(0, y), (W + 80, y)], fill=GRID2 if y % 150 == 0 else GRID, width=2 if y % 150 == 0 else 1)
    for x in (148, 156):
        d.line([(x, 0), (x, PH)], fill=MARGIN, width=2)
    # coffee ring
    ring = Image.new("L", im.size, 0); rd = ImageDraw.Draw(ring)
    rd.ellipse([1600, 1180, 1880, 1460], outline=60, width=10)
    ring = ring.filter(ImageFilter.GaussianBlur(5))
    im = Image.composite(Image.new("RGB", im.size, (205, 175, 130)), im, ring)
    return im

def ink_drawing(name, size, focus=(0.5, 0.5)):
    im = load(name)
    im = ImageOps.fit(im, size, Image.LANCZOS, centering=focus)
    edge = np.asarray(sketch(im), np.float32) / 255
    g = np.asarray(im.convert("L").filter(ImageFilter.GaussianBlur(2)), np.float32) / 255
    h, w = g.shape; yy, xx = np.mgrid[0:h, 0:w]
    hatch1 = (((xx + yy) % 9) < 2).astype(np.float32)
    hatch2 = (((xx - yy) % 9) < 2).astype(np.float32)
    tone = hatch1 * (g < 0.55) + hatch2 * (g < 0.3)
    a = np.clip(np.maximum(edge * 1.1, tone * 0.85), 0, 1)
    ex = np.minimum(xx, w - 1 - xx) / (w * 0.12); ey = np.minimum(yy, h - 1 - yy) / (h * 0.12)
    rng = np.random.default_rng(9)
    jag = np.asarray(Image.fromarray((rng.random((h // 16 + 1, w // 16 + 1)) * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC), np.float32) / 255
    a = a * np.clip(np.minimum(ex, ey) * 1.3 - jag * 0.5, 0, 1)
    return Image.fromarray((a * 255).astype(np.uint8), "L")

paper = make_paper()
DRAW_A = ink_drawing("combo_queens", (980, 700), (0.4, 0.5))
DRAW_C = ink_drawing("fc_queens", (760, 560), (0.65, 0.4))
f_hdr = F(MONOR, 26); f_big = F(MONO, 230); f_mid = F(MONO, 64); f_lab = F(MONO, 34); f_cap = F(MONO, 50)
f_hand = F(SERIFI, 60)

def reveal(alpha, p, seed=1):
    """ink drawn on: diagonal wipe with ragged edge"""
    if p >= 1: return alpha
    w, h = alpha.size
    xx = np.linspace(0, 1, w)[None, :] * 0.7 + np.linspace(0, 1, h)[:, None] * 0.3
    rng = np.random.default_rng(seed)
    jag = np.asarray(Image.fromarray((rng.random((h // 20 + 1, w // 20 + 1)) * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC), np.float32) / 255 * 0.12
    m = np.clip(((p * 1.15) - (xx + jag)) * 12, 0, 1)
    return Image.fromarray((np.asarray(alpha, np.float32) * m).astype(np.uint8), "L")

def ink_text(layer, d, xy, txt, f, col=INK, p=1.0, anchor="la"):
    n = int(round(len(txt) * clamp(p)))
    if n: d.text(xy, txt[:n], font=f, fill=col, anchor=anchor)

def beat_a(t, L, d):
    ink_text(L, d, (200, 70), "ENTRY 001  ·  FOOD COURT  ·  HOT DOG + SODA", f_hdr, INK, (t - 0.1) / 0.6)
    a = reveal(DRAW_A, ease((t - 0.0) / 1.6), 2)
    L.paste(Image.new("RGBA", a.size, INK + (255,)), (840, 170), a)
    # tape
    for (x, y, r) in ((860, 160, -8), (1780, 850, 10)):
        tp = Image.new("RGBA", (170, 48), (236, 220, 160, 150)).rotate(r, expand=True)
        L.alpha_composite(tp, (x, y))
    s = back((t - 0.15) / 0.5)
    if s > 0:
        d.text((210, 330), "$1.50", font=f_big, fill=INK)
    P = ellipse_pts(495, 450, 330, 140, seed=4)
    draw_partial(d, P, ease((t - 0.7) / 0.7), RED, 7)
    if t > 4.25:
        k = ease((t - 4.25) / 0.4)
        ink_text(L, d, (250, 680), "since 1985", f_hand, RED, k * 1.0)
        draw_partial(d, wobble_pts([(260, 760), (360, 800), (600, 790)], 7), k, RED, 5)

def chart_xy(year, price):
    x0, x1, y0, y1 = 300, 1400, 880, 300
    return (x0 + (year - 1985) / 40 * (x1 - x0), y0 - (price - 0) / 5.0 * (y0 - y1))

def beat_b(t, L, d):
    lt = t - B2
    ink_text(L, d, (200, 70), "ENTRY 002  ·  WHAT $1.50 SHOULD COST NOW", f_hdr, INK, lt / 0.6)
    # axes
    draw_partial(d, wobble_pts([chart_xy(1985, 5.2), chart_xy(1985, 0), chart_xy(2026.5, 0)], 11, 1.5), ease(lt / 0.5), INK, 4)
    for yr in (1985, 1995, 2005, 2015, 2025):
        x, y = chart_xy(yr, 0)
        if lt > 0.2: d.text((x, y + 20), str(yr), font=f_lab, fill=INK, anchor="ma")
    for pr in (1, 2, 3, 4):
        x, y = chart_xy(1985, pr)
        if lt > 0.2: d.text((x - 20, y), f"${pr}", font=f_lab, fill=INK, anchor="rm")
    # inflation line
    yrs = np.linspace(1985, 2025, 60)
    P = wobble_pts([chart_xy(y, inflation(y)) for y in yrs], 21, 1.5, 10)
    pk = ease_io((lt - 0.4) / 2.0)
    draw_partial(d, P, pk, INK, 6)
    if pk > 0:
        yr = 1985 + 40 * pk; x, y = chart_xy(yr, inflation(yr))
        d.text((x + 18, y - 10), f"${inflation(yr):.2f}", font=f_mid, fill=INK, anchor="lb")
    if lt > 2.2:
        ink_text(L, d, (1430, 400), "if it tracked", F(SERIFI, 44), INK, (lt - 2.2) / 0.3)
        ink_text(L, d, (1430, 450), "inflation", F(SERIFI, 44), INK, (lt - 2.4) / 0.3)
    # flat red line
    P2 = wobble_pts([chart_xy(1985, 1.5), chart_xy(2025, 1.5)], 31, 1.2, 10)
    draw_partial(d, P2, ease((lt - 0.3) / 1.6), RED, 8)
    if lt > 1.2:
        d.text((chart_xy(2025, 1.5)[0] + 20, chart_xy(2025, 1.5)[1]), "$1.50", font=f_mid, fill=RED, anchor="lm")
    # highlighter
    hk = ease((lt - 1.35) / 0.6)
    if hk > 0:
        txt = "40 YEARS.  ONE PRICE."
        f = F(MONO, 60); tw = text_w(txt, f)
        hl = Image.new("RGBA", (W, H)); hd = ImageDraw.Draw(hl)
        hd.polygon([(200, 166), (200 + (tw + 40) * hk, 162), (200 + (tw + 40) * hk, 230), (200, 232)], fill=HL + (150,))
        L.alpha_composite(hl)
        d.text((220, 168), txt, font=f, fill=INK)

def beat_c(t, L, d):
    lt = t - B3
    ink_text(L, d, (200, 70), "ENTRY 003  ·  VOLUME, FISCAL 2025", f_hdr, INK, lt / 0.6)
    a = reveal(DRAW_C, ease(lt / 1.4), 5)
    L.paste(Image.new("RGBA", a.size, INK + (255,)), (200, 170), a)
    # adding machine column
    rows = [("combos sold", None)]
    k = ease_io((t - 10.75) / 1.4)
    v = 245_000_000 * k
    d.text((1780, 330), "COMBOS SOLD", font=f_lab, fill=INK, anchor="ra")
    d.text((1780, 380), count_fmt(v) if t > 10.6 else "0", font=F(MONO, 120), fill=INK, anchor="ra")
    if t > 12.2:
        q = ease((t - 12.2) / 0.5)
        draw_partial(d, wobble_pts([(1060, 540), (1790, 540)], 41, 1.0), q, INK, 4)
        draw_partial(d, wobble_pts([(1060, 556), (1790, 556)], 42, 1.0), q, INK, 4)
    if t > 12.4:
        ink_text(L, d, (1780, 590), "per year", f_hand, RED, (t - 12.4) / 0.4, "ra")
    if t > 12.7:
        ink_text(L, d, (1780, 700), "245.1M × $1.50 = $368M", F(MONO, 44), INK, (t - 12.6) / 0.45, "ra")

def caption(t, base):
    st = caption_state(t)
    if not st: return
    words, act, _ = st
    f = f_cap; sp = 26
    ws = [text_w(w.upper(), f) for w in words]
    tot = sum(ws) + sp * (len(ws) - 1)
    x = (W - tot) // 2; y = 1000
    hl = Image.new("RGBA", (W, H)); hd = ImageDraw.Draw(hl)
    d = ImageDraw.Draw(base)
    for i, (w, ww) in enumerate(zip(words, ws)):
        if i == act:
            hd.rectangle([x - 10, y - 34, x + ww + 10, y + 30], fill=HL + (170,))
        x += ww + sp
    base.alpha_composite(hl)
    x = (W - tot) // 2
    for i, (w, ww) in enumerate(zip(words, ws)):
        d.text((x, y), w.upper(), font=f, fill=INK if i <= act else (110, 120, 150), anchor="lm")
        x += ww + sp

def cam_y(t):
    # scroll down the ledger between entries
    y = 0
    y += H * ease_io((t - (B2 - 0.45)) / 0.6)
    y += H * ease_io((t - (B3 - 0.45)) / 0.6)
    return y

def frame(t):
    cy = cam_y(t)
    dx = 30 + 18 * math.sin(t * 0.5)
    base = paper.crop((int(dx), int(cy), int(dx) + W, int(cy) + H)).convert("RGBA")
    for i, fn in enumerate((beat_a, beat_b, beat_c)):
        off = i * H - cy
        if off > H or off < -H: continue
        if i == 1 and t < B2 - 0.5: continue
        if i == 2 and t < B3 - 0.5: continue
        L = Image.new("RGBA", (W, H)); d = ImageDraw.Draw(L)
        fn(t, L, d)
        base.alpha_composite(L, (0, int(round(off))))
    caption(t, base)
    return base

if __name__ == "__main__":
    if "stills" in sys.argv: stills("ledger", frame)
    else: render("1-ledger", frame)
