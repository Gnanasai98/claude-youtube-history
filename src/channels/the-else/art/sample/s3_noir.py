"""Style 3: MONEY NOIR — black-and-white halftone comic panels; the only colour is money green."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fx import *

INKC = (14, 14, 16); PAPER = (240, 236, 226); GRN = (52, 214, 110); GUT = 22
f_cap = F(INTER, 46); f_box = F(INTERB, 34)

def ht_photo(name, size, focus=(0.5, 0.5), cell=8):
    im = ImageOps.fit(load(name), size, Image.LANCZOS, centering=focus)
    im = ImageOps.autocontrast(im.convert("L"), cutoff=2)
    im = ImageOps.posterize(im.convert("RGB"), 3)
    ht = halftone(im, cell=cell, angle=0.785, ink=INKC, paper=PAPER, gamma=1.15)
    # crush the deepest blacks solid
    g = np.asarray(im.convert("L"))
    a = np.asarray(ht).copy(); a[g < 45] = INKC
    return Image.fromarray(a)

PH_A = ht_photo("combo_queens", (1500, 1100), (0.3, 0.5), cell=7)
PH_C = ht_photo("fc_queens", (1500, 1100), (0.6, 0.5), cell=7)

def paper_tex():
    rng = np.random.default_rng(2)
    n = rng.normal(0, 6, (H, W)).astype(np.float32)
    a = np.full((H, W, 3), PAPER, np.float32) + n[..., None]
    return Image.fromarray(a.clip(0, 255).astype(np.uint8))
PAPERIM = paper_tex()

def burst(size, color, n=28, seed=0, rot=0.0):
    w, h = size; im = Image.new("RGBA", size, (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    cx, cy = w / 2, h / 2; R = math.hypot(w, h)
    for i in range(n):
        a0 = rot + i * 2 * math.pi / n; a1 = a0 + math.pi / n * 0.55
        d.polygon([(cx, cy), (cx + R * math.cos(a0), cy + R * math.sin(a0)), (cx + R * math.cos(a1), cy + R * math.sin(a1))], fill=color)
    return im

def panel(base, poly, content, k=1.0):
    """paste content (full-frame RGB) clipped to polygon, with a heavy ink border"""
    m = Image.new("L", (W, H), 0); ImageDraw.Draw(m).polygon(poly, fill=255)
    if k < 1:
        m = ImageChops.multiply(m, Image.new("L", (W, H), int(255 * k)))
    base.paste(content, (0, 0), m)
    ImageDraw.Draw(base).line(poly + [poly[0]], fill=INKC, width=9, joint="curve")

def out_text(d, xy, txt, f, fill, stroke=8, anchor="mm"):
    d.text(xy, txt, font=f, fill=fill, anchor=anchor, stroke_width=stroke, stroke_fill=INKC)

def box(d, xy, txt, f=f_box, anchor="lt"):
    x, y = xy; bb = d.textbbox((x, y), txt, font=f, anchor=anchor)
    d.rectangle([bb[0] - 18, bb[1] - 14, bb[2] + 18, bb[3] + 14], fill=(250, 246, 225), outline=INKC, width=5)
    d.text((x, y), txt, font=f, fill=INKC, anchor=anchor)

def slide(k, dist):
    return int((1 - ease(k)) * dist)

def beat_a(t, base):
    d = ImageDraw.Draw(base)
    # panel 1: big photo, slow push
    kb = Image.new("RGB", (W, H), PAPER); kb.paste(kenburns(PH_A, t / 5.6, (1180, 920), 1.0, 1.12, 0.45, 0.5, 0.5, 0.55), (GUT, GUT))
    p1 = [(GUT, GUT), (1180, GUT), (980, H - 150), (GUT, H - 150)]
    dx = slide(t / 0.5, -300)
    panel(base, [(x + dx, y) for x, y in p1], kb)
    # panel 2: green price on burst
    k2 = (t - 0.15) / 0.45
    if k2 > 0:
        c = Image.new("RGB", (W, H), INKC)
        b = burst((1100, 1100), (34, 34, 38), rot=t * 0.15)
        c.paste(b, (1460 - 550, 450 - 550), b)
        p2 = [(1180 + GUT, GUT), (W - GUT, GUT), (W - GUT, H - 150), (980 + GUT, H - 150)]
        dx2 = slide(k2, 400)
        panel(base, [(x + dx2, y) for x, y in p2], c)
        s = back((t - 0.25) / 0.5)
        if s > 0:
            out_text(d, (1460 + dx2, 430), "$1.50", F(INTER, max(8, int(250 * s))), GRN, 10)
            if t > 0.9: box(d, (1460 + dx2, 640), "HOT DOG + SODA", anchor="mm")
    if t > 4.25:
        s = back((t - 4.25) / 0.35)
        st = Image.new("RGBA", (420, 170), (0, 0, 0, 0)); sd = ImageDraw.Draw(st)
        sd.rectangle([6, 6, 414, 164], fill=PAPER, outline=INKC, width=8)
        sd.text((210, 88), "1985", font=F(INTER, 120), fill=INKC, anchor="mm")
        st = st.rotate(-6, expand=True, resample=Image.BICUBIC)
        st = st.resize((max(1, int(st.size[0] * s)), max(1, int(st.size[1] * s))))
        base.paste(st, (int(1460 - st.size[0] / 2), int(800 - st.size[1] / 2)), st)

def chart_xy(year, price):
    x0, x1, y0, y1 = 220, 1420, 780, 200
    return (x0 + (year - 1985) / 40 * (x1 - x0), y0 - price / 5.0 * (y0 - y1))

def beat_b(t, base):
    lt = t - B2
    d = ImageDraw.Draw(base)
    c = Image.new("RGB", (W, H), INKC); cd = ImageDraw.Draw(c)
    # speed lines background
    rng = np.random.default_rng(5)
    for i in range(40):
        y = rng.uniform(40, H - 160); L = rng.uniform(200, 900); x = (rng.uniform(0, W) - lt * 600 * rng.uniform(0.5, 1.5)) % (W + 900) - 450
        cd.line([(x, y), (x + L, y)], fill=(30, 30, 34), width=int(rng.uniform(2, 8)))
    x0, y0 = chart_xy(1985, 0); x1, _ = chart_xy(2025, 0)
    cd.line([(x0, chart_xy(1985, 5)[1]), (x0, y0), (x1 + 30, y0)], fill=PAPER, width=6)
    for yr in (1985, 2005, 2025):
        x, y = chart_xy(yr, 0); cd.text((x, y + 18), str(yr), font=F(INTERB, 36), fill=PAPER, anchor="ma")
    pk = ease_io((lt - 0.3) / 2.0)
    if pk > 0:
        yrs = np.linspace(1985, 1985 + 40 * pk, 80)
        top = [chart_xy(y, inflation(y)) for y in yrs]
        cd.polygon(top + [chart_xy(y, 1.5) for y in yrs[::-1]], fill=(60, 60, 66))
        cd.line(top, fill=PAPER, width=12, joint="curve")
        x, y = top[-1]
        out_text(cd, (x + 20, y), f"${inflation(yrs[-1]):.2f}", F(INTER, 90), PAPER, 6, "lm")
    fk = ease((lt - 0.2) / 1.4)
    if fk > 0:
        p0 = chart_xy(1985, 1.5); p1 = chart_xy(1985 + 40 * fk, 1.5)
        cd.line([p0, p1], fill=GRN, width=16)
        if lt > 1.0: out_text(cd, (chart_xy(2025, 1.5)[0] + 20, p0[1]), "$1.50", F(INTER, 90), GRN, 6, "lm")
    p = [(GUT, GUT), (W - GUT, GUT), (W - GUT, H - 150), (GUT, H - 150)]
    panel(base, p, c, ease(lt / 0.25))
    if lt > 1.3:
        box(d, (60 + slide((lt - 1.3) / 0.3, -500), 60), "40 YEARS. ONE PRICE.", F(INTER, 54))
    if lt > 2.3:
        box(d, (1450, 350), "IF IT TRACKED INFLATION", F(INTERB, 34), "lm")

def beat_c(t, base):
    lt = t - B3
    d = ImageDraw.Draw(base)
    kb = Image.new("RGB", (W, H), PAPER); kb.paste(kenburns(PH_C, lt / 5.0, (1060, 920), 1.0, 1.12, 0.55, 0.5, 0.6, 0.5), (GUT, GUT))
    p1 = [(GUT, GUT), (1060, GUT), (860, H - 150), (GUT, H - 150)]
    panel(base, [(x + slide(lt / 0.45, -600), y) for x, y in p1], kb)
    c = Image.new("RGB", (W, H), INKC); cd = ImageDraw.Draw(c)
    b = burst((1400, 1400), (30, 30, 34), 36, rot=-t * 0.12); c.paste(b, (1400 - 700, 430 - 700), b)
    p2 = [(1060 + GUT, GUT), (W - GUT, GUT), (W - GUT, H - 150), (860 + GUT, H - 150)]
    dx = slide((lt - 0.1) / 0.45, 600)
    panel(base, [(x + dx, y) for x, y in p2], c)
    v = 245_000_000 * ease_io((t - 10.75) / 1.4)
    if t > 10.0:
        sh = 0
        if 10.75 < t < 12.15: sh = int(4 * math.sin(t * 90))
        txt = f"{int(v / 1e6)}" if v >= 1e6 else "0"
        out_text(d, (1400 + dx + sh, 400), txt, F(INTER, 300), GRN, 12)
        out_text(d, (1400 + dx, 590), "MILLION", F(INTER, 110), PAPER, 8)
    if t > 12.4:
        box(d, (1400, 770), "COMBOS. EVERY YEAR.", F(INTER, 50), "mm")
    if t > 9.0 and t < 10.7:
        box(d, (70, 70), "MEANWHILE...", F(INTER, 50))

def caption(t, base):
    st = caption_state(t)
    if not st: return
    words, act, _ = st
    d = ImageDraw.Draw(base)
    f = f_cap; sp = 24
    ws = [text_w(w.upper(), f) for w in words]
    tot = sum(ws) + sp * (len(ws) - 1)
    x = W / 2 - tot / 2
    for i, (w, ww) in enumerate(zip(words, ws)):
        col = GRN if i == act else (PAPER if i < act else (120, 120, 120))
        d.text((x, 1005), w.upper(), font=f, fill=col, anchor="lm", stroke_width=6, stroke_fill=INKC)
        x += ww + sp

def frame(t):
    base = PAPERIM.copy()
    if t < B2: beat_a(t, base)
    elif t < B3: beat_b(t, base)
    else: beat_c(t, base)
    d = ImageDraw.Draw(base)
    d.rectangle([0, H - 140, W, H], fill=INKC)
    caption(t, base)
    return base

if __name__ == "__main__":
    if "stills" in sys.argv: stills("noir", frame, ts=(2.6, 4.8, 8.5, 12.9))
    else: render("3-noir", frame)
