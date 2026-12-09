"""Style 2: ENGRAVED — every story printed like a banknote: line-engraved photos, guilloche, serial numbers."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fx import *

PAPER = (238, 232, 212); INK = (22, 64, 48); PALE = (170, 196, 170); SER = (178, 34, 34)

def guilloche(w, h, cx, cy, seed=0):
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    dx, dy = xx - cx, yy - cy
    r = np.sqrt(dx ** 2 + dy ** 2); th = np.arctan2(dy, dx)
    m = np.zeros_like(r)
    for k, A, per, ph in ((18, 14, 22, 0.0), (11, 22, 30, 1.3), (29, 8, 17, 2.1)):
        v = (r + A * np.sin(k * th + ph)) / per
        f = np.abs(v - np.round(v))
        m = np.maximum(m, np.clip(1 - f * per / 1.4, 0, 1) * 0.55)
    # fade with radius so center is busier
    m *= np.clip(1.15 - r / (max(w, h) * 0.75), 0.25, 1)
    return m

def make_bg():
    a = np.full((H, W, 3), PAPER, np.float32)
    g = guilloche(W, H, W * 0.72, H * 0.5)
    a = a * (1 - g[..., None] * 0.55) + np.array(PALE, np.float32) * (g[..., None] * 0.55)
    # fine paper fibres
    rng = np.random.default_rng(4)
    n = rng.normal(0, 4, (H, W)).astype(np.float32)
    a += n[..., None]
    im = Image.fromarray(a.clip(0, 255).astype(np.uint8))
    d = ImageDraw.Draw(im)
    # double border like a note
    d.rectangle([36, 36, W - 37, H - 37], outline=INK, width=4)
    d.rectangle([50, 50, W - 51, H - 51], outline=INK, width=1)
    # corner denominations
    return im

BG = make_bg()

def engraved_block(name, size, focus=(0.5, 0.5), oval=False, angle=0.35):
    im = ImageOps.fit(load(name), size, Image.LANCZOS, centering=focus)
    rgb, m = engrave(im, period=6.5, ink=INK, paper=PAPER, angle=angle)
    if oval:
        mk = Image.new("L", size, 0); ImageDraw.Draw(mk).ellipse([0, 0, size[0] - 1, size[1] - 1], fill=255)
        mk = mk.filter(ImageFilter.GaussianBlur(3))
    else:
        mk = Image.new("L", size, 255)
    a = ImageChops.multiply(m, mk)
    out = Image.new("RGBA", size, INK + (0,)); out.putalpha(a)
    return out

IMG_A = engraved_block("combo_queens", (920, 680), (0.42, 0.5), oval=True)
IMG_C = engraved_block("fc_queens", (900, 600), (0.68, 0.4), angle=-0.3)

def lined_text(txt, f, period=5, ink=INK):
    """text filled with engraving lines + solid outline"""
    bb = f.getbbox(txt); w, h = bb[2] + 20, bb[3] + 20
    mask = Image.new("L", (w, h), 0); ImageDraw.Draw(mask).text((10, 10), txt, font=f, fill=255)
    yy = np.arange(h)[:, None]
    lines = ((yy % period) < period * 0.55).astype(np.float32) * np.ones((1, w), np.float32)
    inner = np.asarray(mask, np.float32) / 255
    edge = np.asarray(mask.filter(ImageFilter.MaxFilter(5)), np.float32) / 255 - np.asarray(mask.filter(ImageFilter.MinFilter(3)), np.float32) / 255
    a = np.clip(np.maximum(inner * lines, edge), 0, 1)
    out = Image.new("RGBA", (w, h), ink + (0,)); out.putalpha(Image.fromarray((a * 255).astype(np.uint8)))
    return out

BIG = lined_text("$1.50", F(SERIFB, 300), 6)
f_cap = F(SERIFB, 46); f_hdr = F(SERIFB, 30); f_ser = F(MONO, 92); f_lab = F(SERIF, 34)

def spaced(d, xy, txt, f, fill, track=8, anchor="l"):
    x, y = xy
    tot = sum(text_w(c, f) + track for c in txt) - track
    if anchor == "m": x -= tot / 2
    elif anchor == "r": x -= tot
    for c in txt:
        d.text((x, y), c, font=f, fill=fill, anchor="ls")
        x += text_w(c, f) + track
    return tot

def fade(im, a):
    if a >= 1: return im
    im = im.copy(); im.putalpha(ImageChops.multiply(im.getchannel("A"), Image.new("L", im.size, int(255 * clamp(a))))); return im

def beat_a(t, L, d):
    k = ease(t / 1.2)
    z = 1.0 + 0.05 * t / 5.6
    img = IMG_A.resize((int(920 * z), int(680 * z)), Image.BILINEAR)
    L.alpha_composite(fade(img, k), (1320 - img.size[0] // 2, 540 - img.size[1] // 2))
    d.ellipse([1320 - 490, 540 - 370, 1320 + 490, 540 + 370], outline=INK + (int(255 * k),), width=3)
    d.ellipse([1320 - 506, 540 - 386, 1320 + 506, 540 + 386], outline=INK + (int(255 * k),), width=1)
    s = back((t - 0.1) / 0.6)
    if s > 0:
        b = BIG.resize((max(1, int(BIG.size[0] * s)), max(1, int(BIG.size[1] * s))), Image.BILINEAR)
        L.alpha_composite(b, (int(460 - b.size[0] / 2), int(470 - b.size[1] / 2)))
    if t > 0.9:
        spaced(d, (460, 700), "ONE HOT DOG · ONE SODA", f_hdr, INK + (int(255 * ease((t - 0.9) / 0.5)),), 6, "m")
    if t > 4.25:
        a = int(255 * ease((t - 4.25) / 0.3))
        spaced(d, (460, 810), "SERIES 1985", F(MONO, 64), SER + (a,), 10, "m")
    spaced(d, (110, 125), "THE COSTCO FOOD COURT", f_hdr, INK + (255,), 6)

def chart_xy(year, price):
    x0, x1, y0, y1 = 300, 1380, 860, 260
    return (x0 + (year - 1985) / 40 * (x1 - x0), y0 - price / 5.0 * (y0 - y1))

def beat_b(t, L, d):
    lt = t - B2
    spaced(d, (110, 125), "WHAT $1.50 BUYS, 1985 TO 2025", f_hdr, INK + (255,), 6)
    a = int(255 * ease(lt / 0.4))
    x0, y0 = chart_xy(1985, 0); x1, _ = chart_xy(2025, 0)
    d.line([(x0, chart_xy(1985, 5)[1]), (x0, y0), (x1 + 30, y0)], fill=INK + (a,), width=3)
    for yr in (1985, 1995, 2005, 2015, 2025):
        x, y = chart_xy(yr, 0); d.text((x, y + 16), str(yr), font=f_lab, fill=INK + (a,), anchor="ma")
    for pr in (1, 2, 3, 4):
        x, y = chart_xy(1985, pr); d.text((x - 16, y), f"${pr}", font=f_lab, fill=INK + (a,), anchor="rm")
        d.line([(x, y), (x1, y)], fill=INK + (a // 5,), width=1)
    pk = ease_io((lt - 0.4) / 2.0)
    if pk > 0:
        yrs = np.linspace(1985, 1985 + 40 * pk, 80)
        top = [chart_xy(y, inflation(y)) for y in yrs]
        # hatched area between inflation and $1.50 = what the price "should" have gained
        area = Image.new("L", (W, H), 0); ad = ImageDraw.Draw(area)
        poly = top + [chart_xy(y, 1.5) for y in yrs[::-1]]
        if len(poly) > 2: ad.polygon(poly, fill=255)
        yy, xx = np.mgrid[0:H, 0:W]
        hatch = (((xx + yy) % 10) < 3).astype(np.uint8) * 255
        hm = ImageChops.multiply(area, Image.fromarray(hatch.astype(np.uint8)))
        L.paste(Image.new("RGBA", (W, H), INK + (170,)), (0, 0), hm)
        d.line(top, fill=INK, width=6, joint="curve")
        x, y = top[-1]; d.text((x + 16, y - 6), f"${inflation(yrs[-1]):.2f}", font=F(SERIFB, 70), fill=INK, anchor="lb")
    fk = ease((lt - 0.3) / 1.6)
    if fk > 0:
        p0 = chart_xy(1985, 1.5); p1 = chart_xy(1985 + 40 * fk, 1.5)
        d.line([p0, p1], fill=SER, width=8)
        if lt > 1.2: d.text((chart_xy(2025, 1.5)[0] + 18, p0[1]), "$1.50", font=F(SERIFB, 70), fill=SER, anchor="lm")
    if lt > 2.2:
        a = int(255 * ease((lt - 2.2) / 0.4))
        d.text((chart_xy(2025, 3.2)[0] + 18, chart_xy(2025, 3.2)[1]), "if it had kept", font=F(SERIFI, 40), fill=INK + (a,), anchor="lm")
        d.text((chart_xy(2025, 3.2)[0] + 18, chart_xy(2025, 3.2)[1] + 48), "up with inflation", font=F(SERIFI, 40), fill=INK + (a,), anchor="lm")
    if lt > 1.35:
        a = int(255 * ease((lt - 1.35) / 0.4))
        spaced(d, (W - 110, 125), "40 YEARS · ONE PRICE", f_hdr, SER + (a,), 6, "r")

def beat_c(t, L, d):
    lt = t - B3
    spaced(d, (110, 125), "FISCAL 2025", f_hdr, INK + (255,), 6)
    k = ease(lt / 1.0)
    x = int(-200 + 300 * k)
    img = fade(IMG_C, k)
    L.alpha_composite(img, (110 + int(30 * (1 - k)), 200))
    d.rectangle([110 - 12, 200 - 12, 110 + 900 + 12, 800 + 12], outline=INK + (int(255 * k),), width=3)
    c = ease_io((t - 10.75) / 1.4)
    v = int(245_000_000 * c)
    s = f"{v:09d}"
    s = f"{s[:3]} {s[3:6]} {s[6:]}"
    if t > 10.0:
        a = int(255 * ease((t - 10.0) / 0.3))
        spaced(d, (1460, 470), s, f_ser, SER + (a,), 6, "m")
        spaced(d, (1460, 560), "COMBOS SOLD · ONE YEAR", f_hdr, INK + (a,), 6, "m")
    if t > 12.5:
        a = int(255 * ease((t - 12.5) / 0.4))
        b = lined_text("$368M", F(SERIFB, 150), 5)
        L.alpha_composite(fade(b, a / 255), (1460 - b.size[0] // 2, 620))
        spaced(d, (1460, 840), "IN COMBO SALES", f_hdr, INK + (a,), 6, "m")

def caption(t, base):
    st = caption_state(t)
    if not st: return
    words, act, _ = st
    d = ImageDraw.Draw(base)
    f = f_cap; sp = 22
    ws = [text_w(w.upper(), f) for w in words]
    tot = sum(ws) + sp * (len(ws) - 1)
    # ribbon
    rx0, rx1 = W / 2 - tot / 2 - 60, W / 2 + tot / 2 + 60
    d.polygon([(rx0 - 30, 975), (rx0, 1003), (rx0 - 30, 1031), (rx1 + 30, 1031), (rx1, 1003), (rx1 + 30, 975)], fill=PAPER, outline=INK)
    d.line([(rx0, 981), (rx1, 981)], fill=INK, width=1); d.line([(rx0, 1025), (rx1, 1025)], fill=INK, width=1)
    x = W / 2 - tot / 2
    for i, (w, ww) in enumerate(zip(words, ws)):
        d.text((x, 1004), w.upper(), font=f, fill=SER if i == act else INK, anchor="lm")
        x += ww + sp

def frame(t):
    base = BG.copy().convert("RGBA")
    for i, (fn, t0, t1) in enumerate(((beat_a, -1, B2), (beat_b, B2, B3), (beat_c, B3, 99))):
        if t < t0 - 0.0 or t > t1 + 0.35: continue
        L = Image.new("RGBA", (W, H)); d = ImageDraw.Draw(L)
        fn(t, L, d)
        a = 1.0
        if t > t1: a = 1 - ease((t - t1) / 0.35)
        if t0 > 0 and t < t0 + 0.35: a = min(a, ease((t - t0) / 0.35))
        base.alpha_composite(fade(L, a))
    caption(t, base)
    return base

if __name__ == "__main__":
    if "stills" in sys.argv: stills("engraved", frame, ts=(2.6, 4.8, 8.5, 12.9))
    else: render("2-engraved", frame)
