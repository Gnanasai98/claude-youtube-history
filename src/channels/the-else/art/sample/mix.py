"""Four Inks reference sample (approved 2026-12-09): the style follows the narration, 3D camera, animated assets.

  python src/channels/the-else/art/sample/mix.py                 # render the 20 s Costco sample
  python src/channels/the-else/art/sample/mix.py stills 2.5 7.4  # contact sheet at chosen seconds

Inputs come from THE_ELSE_SAMPLE (voice vo.mp3 + words.json) and THE_ELSE_PICS (photos).
engraved (the price) -> ledger (the math) -> cut & paste (the scale) -> money noir (the drama)"""
import sys, json, math, subprocess, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps, ImageChops
from cam import camera, lerp, lerp_cam
import common as C
from common import F, INTER, INTERB, MONO, MONOR, SERIF, SERIFB, SERIFI, ease, ease_io, back, clamp, load, inflation
from fx import text_w
import fx
import s2_engraved as E
import s3_noir as N
import s4_collage as K
import s1_ledger as L

SAMPLE = os.environ.get("THE_ELSE_SAMPLE", "/mnt/project-files/the-else/signature-style/2026-12-09-mixed-style")
W, H, FPS = 1920, 1080, 30
DUR = 20.0
WORDS = [tuple(w) for w in json.load(open(os.path.join(SAMPLE, "words.json")))]
SPL = [(0, 1), (1, 4), (4, 10), (10, 14), (14, 20), (20, 22), (22, 24), (24, 25), (25, 28), (28, 30), (30, 34),
       (34, 38), (38, 43), (43, 47), (47, 50), (50, 53), (53, 57)]
CH = [WORDS[a:b] for a, b in SPL]
T1, T2, T3 = 5.6, 8.95, 12.85      # style switches
WW, WH = 2400, 1400

def cap_state(t):
    for i, c in enumerate(CH):
        end = CH[i + 1][0][0] if i + 1 < len(CH) else 99
        if c[0][0] - 0.05 <= t < end:
            act = max([j for j, w in enumerate(c) if t >= w[0] - 0.03] or [0])
            return [w[2] for w in c], act
    return None

# ------------------------------------------------------------------ assets
def noise_bg(col, amp=6, seed=0, size=(WW, WH)):
    rng = np.random.default_rng(seed)
    a = np.full((size[1], size[0], 3), col, np.float32) + rng.normal(0, amp, (size[1], size[0], 1))
    yy, xx = np.mgrid[0:size[1], 0:size[0]]
    v = ((xx / size[0] - 0.5) ** 2 + (yy / size[1] - 0.5) ** 2)
    a *= (1 - v * 0.9)[..., None]
    return Image.fromarray(a.clip(0, 255).astype(np.uint8))

# --- engraved banknote
BX0, BY0, BX1, BY1 = 250, 270, 2150, 1130
def make_bill():
    w, h = BX1 - BX0, BY1 - BY0
    a = np.full((h, w, 3), E.PAPER, np.float32)
    g = E.guilloche(w, h, w * 0.5, h * 0.5)
    a = a * (1 - g[..., None] * 0.5) + np.array(E.PALE, np.float32) * g[..., None] * 0.5
    im = Image.fromarray(a.clip(0, 255).astype(np.uint8)).convert("RGBA")
    d = ImageDraw.Draw(im)
    d.rectangle([14, 14, w - 15, h - 15], outline=E.INK, width=6)
    d.rectangle([32, 32, w - 33, h - 33], outline=E.INK, width=2)
    E.spaced(d, (w / 2, 110), "THE COSTCO FOOD COURT", F(SERIFB, 54), E.INK, 12, "m")
    E.spaced(d, (w / 2, h - 70), "ONE HOT DOG  ·  ONE SODA  ·  ONE DOLLAR FIFTY", F(SERIFB, 34), E.INK, 8, "m")
    for (x, y) in ((110, 120), (w - 110, 120), (110, h - 90), (w - 110, h - 90)):
        d.text((x, y), "1.50", font=F(SERIFB, 64), fill=E.INK, anchor="mm")
    d.ellipse([w / 2 - 400, h / 2 - 340, w / 2 + 400, h / 2 + 340], outline=E.INK, width=5)
    d.ellipse([w / 2 - 416, h / 2 - 356, w / 2 + 416, h / 2 + 356], outline=E.INK, width=2)
    E.spaced(d, (180, 230), "A 0198 5150 F", F(MONO, 44), E.SER, 6)
    return im
BILL = make_bill()
OVAL = E.engraved_block("combo_queens", (780, 660), (0.42, 0.5), oval=True)
SEAL_R = 190
def make_seal():
    s = SEAL_R * 2
    g = E.guilloche(s, s, s / 2, s / 2)
    a = np.zeros((s, s, 4), np.uint8); a[..., :3] = E.INK
    yy, xx = np.mgrid[0:s, 0:s]; r = np.sqrt((xx - s / 2) ** 2 + (yy - s / 2) ** 2)
    a[..., 3] = (np.clip(g * 1.8, 0, 1) * (r < s / 2 - 4) * 255).astype(np.uint8)
    im = Image.fromarray(a); d = ImageDraw.Draw(im)
    d.ellipse([2, 2, s - 3, s - 3], outline=E.INK + (255,), width=5)
    return im
SEAL = make_seal()
BIG150 = E.lined_text("$1.50", F(SERIFB, 230), 6)
DESK = noise_bg((22, 40, 32), 5, 1)

def world_engraved(t):
    wd = DESK.copy().convert("RGBA")
    b = BILL.copy()
    bw, bh = b.size
    # seal rotates
    seal = SEAL.rotate(-t * 25, resample=Image.BICUBIC)
    b.alpha_composite(seal, (300 - SEAL_R, bh // 2 - SEAL_R + 40))
    # engraving prints in with a scan line
    k = ease_io((t - 0.15) / 1.6)
    ov = OVAL.copy()
    if k < 1:
        m = Image.new("L", ov.size, 0); ImageDraw.Draw(m).rectangle([0, 0, ov.size[0], int(ov.size[1] * k)], fill=255)
        ov.putalpha(ImageChops.multiply(ov.getchannel("A"), m))
    ox, oy = bw // 2 - 390, bh // 2 - 330
    b.alpha_composite(ov, (ox, oy))
    if 0 < k < 1:
        ImageDraw.Draw(b).line([(ox, oy + ov.size[1] * k), (ox + 780, oy + ov.size[1] * k)], fill=(255, 250, 220, 255), width=4)
    s = back((t - 0.6) / 0.5)
    if s > 0:
        bb = BIG150.resize((max(1, int(BIG150.size[0] * s)), max(1, int(BIG150.size[1] * s))))
        b.alpha_composite(bb, (1590 - bb.size[0] // 2, 330 - bb.size[1] // 2))
    if t > 4.15:
        a = int(255 * ease((t - 4.15) / 0.25)); d = ImageDraw.Draw(b)
        E.spaced(d, (1590, 640), "SERIES", F(SERIFB, 44), E.INK + (a,), 10, "m")
        E.spaced(d, (1590, 740), "1985", F(MONO, 110), E.SER + (a,), 14, "m")
    # shadow + place bill
    sh = Image.new("RGBA", (bw, bh), (0, 0, 0, 150)).filter(ImageFilter.GaussianBlur(2))
    wd.alpha_composite(sh, (BX0 + 26, BY0 + 30))
    wd = wd.filter(ImageFilter.GaussianBlur(0)) if False else wd
    wd.alpha_composite(b, (BX0, BY0))
    return wd.convert("RGB")

def cam_engraved(t):
    lying = (1200, 700, 0.55, -14, 52, 6)
    flat = (1200, 700, 0.82, 0, 0, 0)
    near = (1200, 700, 0.9, 2, 6, -4)
    serial = (BX0 + 1590, BY0 + 700, 2.1, -4, 14, -10)
    oval = (1200, 700, 7.0, 0, 0, 0)
    if t < 1.9: return lerp_cam(lying, flat, ease_io(t / 1.9))
    if t < 4.05: return lerp_cam(flat, near, ease_io((t - 1.9) / 2.15))
    if t < 5.05: return lerp_cam(near, serial, ease_io((t - 4.05) / 0.45))
    k = (t - 5.05) / (T1 - 5.05)
    return lerp_cam(serial, oval, clamp(k) ** 2.2)

# --- ledger
def grid_paper():
    im = Image.new("RGB", (WW, WH), L.PAPER); a = np.asarray(im, np.float32)
    rng = np.random.default_rng(3); a = a + rng.normal(0, 3, (WH, WW, 1))
    im = Image.fromarray(a.clip(0, 255).astype(np.uint8)); d = ImageDraw.Draw(im)
    for x in range(0, WW, 30): d.line([(x, 0), (x, WH)], fill=L.GRID2 if x % 150 == 0 else L.GRID, width=2 if x % 150 == 0 else 1)
    for y in range(0, WH, 30): d.line([(0, y), (WW, y)], fill=L.GRID2 if y % 150 == 0 else L.GRID, width=2 if y % 150 == 0 else 1)
    for x in (348, 356): d.line([(x, 0), (x, WH)], fill=L.MARGIN, width=2)
    return im
GP = grid_paper()
def cxy(year, price):
    x0, x1, y0, y1 = 520, 1800, 1180, 430
    return (x0 + (year - 1985) / 40 * (x1 - x0), y0 - price / 5.0 * (y0 - y1))
YRS = np.linspace(1985, 2025, 70)
P_INF = fx.wobble_pts([cxy(y, inflation(y)) for y in YRS], 21, 1.6, 10)
P_FLAT = fx.wobble_pts([cxy(1985, 1.5), cxy(2025, 1.5)], 31, 1.4, 10)
P_AX = fx.wobble_pts([cxy(1985, 5.3), cxy(1985, 0), cxy(2027, 0)], 11, 1.6)
LA, LB, LC = T1 + 0.0, T1 + 0.45, 7.0   # axes / flat line / inflation line

def tip(P, k):
    seg = np.hypot(*np.diff(P, axis=0).T); cum = np.concatenate([[0], np.cumsum(seg)])
    Lk = cum[-1] * clamp(k); i = int(np.clip(np.searchsorted(cum, Lk), 1, len(P) - 1))
    u = (Lk - cum[i - 1]) / max(1e-6, seg[i - 1]); return P[i - 1] + (P[i] - P[i - 1]) * u

def pen(d, x, y):
    # fountain-pen nib seen from above, pointing down-left to the tip
    ang = math.radians(-35)
    def r(px, py): return (x + px * math.cos(ang) - py * math.sin(ang), y + px * math.sin(ang) + py * math.cos(ang))
    d.polygon([r(0, 0), r(40, -16), r(260, -26), r(260, 26), r(40, 16)], fill=(30, 30, 36))
    d.polygon([r(0, 0), r(40, -12), r(70, -14), r(70, 14), r(40, 12)], fill=(200, 170, 90))
    d.line([r(4, 0), r(60, 0)], fill=(60, 40, 10), width=2)

def k_flat(t): return ease_io((t - LB) / (LC - LB))
def k_inf(t): return ease_io((t - LC) / 1.05)

def world_ledger(t):
    wd = GP.copy(); d = ImageDraw.Draw(wd)
    d.text((420, 200), "ENTRY 002  ·  WHAT $1.50 SHOULD COST NOW", font=F(MONOR, 30), fill=L.INK)
    fx.draw_partial(d, P_AX, ease((t - LA) / 0.6), L.INK, 5)
    if t > LA + 0.3:
        for yr in (1985, 1995, 2005, 2015, 2025):
            x, y = cxy(yr, 0); d.text((x, y + 22), str(yr), font=F(MONO, 36), fill=L.INK, anchor="ma")
        for pr in (1, 2, 3, 4):
            x, y = cxy(1985, pr); d.text((x - 22, y), f"${pr}", font=F(MONO, 36), fill=L.INK, anchor="rm")
    fx.draw_partial(d, P_FLAT, k_flat(t), L.RED, 9)
    if k_flat(t) >= 1: d.text((cxy(2025, 1.5)[0] + 24, cxy(2025, 1.5)[1]), "$1.50", font=F(MONO, 72), fill=L.RED, anchor="lm")
    ki = k_inf(t)
    fx.draw_partial(d, P_INF, ki, L.INK, 7)
    if ki > 0:
        yr = 1985 + 40 * ki; x, y = cxy(yr, inflation(yr))
        d.text((x + 24, y - 14), f"${inflation(yr):.2f}", font=F(MONO, 72), fill=L.INK, anchor="lb")
    if ki >= 1:
        d.text((cxy(2025, 4.49)[0] + 26, cxy(2025, 4.49)[1] + 20), "if it tracked\ninflation", font=F(SERIFI, 46), fill=L.INK)
    hk = ease((t - 8.05) / 0.45)
    if hk > 0:
        txt = "40 YEARS.  ONE PRICE."; f = F(MONO, 76); tw = text_w(txt, f)
        hl = Image.new("RGBA", (WW, WH)); hd = ImageDraw.Draw(hl)
        hd.polygon([(400, 270), (400 + (tw + 50) * hk, 265), (400 + (tw + 50) * hk, 352), (400, 356)], fill=L.HL + (150,))
        wd = Image.alpha_composite(wd.convert("RGBA"), hl).convert("RGB"); d = ImageDraw.Draw(wd)
        d.text((425, 272), txt, font=f, fill=L.INK)
    # pen
    if LB - 0.2 < t < LC + 1.15:
        if t < LC: p = tip(P_FLAT, k_flat(t))
        else: p = tip(P_INF, k_inf(t))
        pen(d, p[0], p[1])
    return wd

def cam_ledger(t):
    tp = (lambda: tip(P_FLAT, k_flat(t)) if t < LC else tip(P_INF, k_inf(t)))()
    follow = (tp[0] + 120, tp[1] - 40, 1.55, -5, 30, -10)
    wide = (1160, 760, 0.98, 0, 0, 0)
    start = (cxy(1985, 1.5)[0] + 200, cxy(1985, 1.5)[1] - 100, 3.0, 0, 0, 0)
    if t < T1 + 0.6: return lerp_cam(start, (cxy(1985, 1.5)[0] + 120, cxy(1985, 1.5)[1] - 40, 1.55, -5, 30, -10), ease_io((t - T1) / 0.6))
    if t < 7.85: return follow
    return lerp_cam(follow, wide, ease_io((t - 7.85) / 0.55))

# --- collage (screen-space 2.5D parallax)
def make_hotdog(scale=1.0, seed=0):
    w, h = int(340 * scale), int(130 * scale)
    im = Image.new("RGBA", (w + 30, h + 30), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    o = 15
    d.rounded_rectangle([o, o + h * 0.18, o + w, o + h], radius=int(h * 0.42), fill=(222, 170, 98))      # bun
    d.rounded_rectangle([o + w * 0.04, o, o + w * 0.96, o + h * 0.62], radius=int(h * 0.3), fill=(168, 58, 40))  # sausage
    d.rounded_rectangle([o + w * 0.08, o + h * 0.08, o + w * 0.9, o + h * 0.2], radius=8, fill=(206, 96, 70))
    pts = [(o + w * (0.1 + 0.8 * i / 14), o + h * (0.28 + 0.1 * (i % 2))) for i in range(15)]
    d.line(pts, fill=(250, 206, 40), width=max(3, int(9 * scale)), joint="curve")                     # mustard
    d.rounded_rectangle([o, o + h * 0.55, o + w, o + h], radius=int(h * 0.42), fill=(236, 188, 116))
    # white cut-out border
    a = im.getchannel("A").filter(ImageFilter.MaxFilter(13))
    bord = Image.new("RGBA", im.size, K.WHITEP + (255,)); bord.putalpha(a)
    bord.alpha_composite(im)
    return bord
HD = [make_hotdog(s) for s in (0.7, 0.85, 1.0)]
FC = K.cutout(ImageOps.fit(load("fc_queens"), (860, 620), Image.LANCZOS, centering=(0.62, 0.45)), seed=2)
KR = K.KR
rng = np.random.default_rng(12)
DROPS = [(T2 + 0.9 + i * 0.075, rng.uniform(150, 1800), rng.uniform(-40, 40), int(rng.integers(0, 3)), rng.uniform(820, 1010)) for i in range(40)]

def frame_collage(t):
    fi = int(t * 10); tq = fi / 10
    lt = tq - T2
    base = Image.new("RGBA", (W, H))
    # background layer (slow)
    bx = -40 - 20 * lt
    base.paste(KR.resize((W + 200, H + 120)), (int(bx), -60))
    # mid layer
    mx = -60 * lt
    k = ease(lt / 0.5)
    K.place(base, FC, (560 + mx, 470 + 700 * (1 - k)), 2 + K.jit(fi, 80, 0.3))
    K.tape(base, (560 + mx, 160 + 700 * (1 - k)), -4)
    # foreground layer: hot dogs rain down and pile up (fast parallax)
    fxo = -110 * lt
    for (t0, x, rot, vi, yend) in DROPS:
        if tq < t0: continue
        u = clamp((tq - t0) / 0.5)
        y = -200 + (yend - -200) * (u * u)
        K.place(base, HD[vi], (x + fxo, y), rot + (1 - u) * 30, lift=0.3 if u < 1 else 0.1)
    v = int(245_000_000 * ease_io((tq - 10.55) / 1.15)) if tq > 10.55 else 0
    s = f"{v:,}"
    if tq > 9.5:
        x = 1080 + mx * 0.6; y = 300
        for i, ch in enumerate(s.rjust(11)):
            if ch == " ": x += 64; continue
            if ch == ",":
                ImageDraw.Draw(base).text((x + 18, y + 125), ",", font=F(INTER, 110), fill=K.INKC, anchor="ms"); x += 36; continue
            tile = Image.new("RGBA", (70, 130), K.WHITEP + (255,)); td = ImageDraw.Draw(tile)
            td.text((35, 66), ch, font=F(INTER, 104), fill=K.INKC, anchor="mm"); td.line([(0, 65), (70, 65)], fill=(180, 170, 150), width=2)
            K.place(base, tile, (x + 35, y + 65), K.jit(fi, 100 + i, 1.5), lift=0.15)
            x += 74
    if tq > 11.9:
        s_, lift = K.pop(tq, 11.9)
        K.place(base, K.strip("COMBOS SOLD IN ONE YEAR", F(INTER, 56), K.YEL, K.INKC, (24, 12), 90), (1440 + mx * 0.6, 540), -2, s_, lift=lift)
    return base

# --- noir comic page
PAGE = noise_bg(N.PAPER, 5, 7)
PA = (60, 60, 1150, 700); PB = (1190, 60, 2340, 700); PC = (60, 740, 2340, 1340)
SIN = N.ht_photo("sinegal", (PB[2] - PB[0], PB[3] - PB[1]), (0.5, 0.3), cell=7)
HD_N = ImageOps.grayscale(HD[2].convert("RGB")).convert("RGB")
HD_N = N.halftone(ImageOps.autocontrast(HD_N), cell=6, angle=0.785, ink=N.INKC, paper=N.PAPER)
HD_N_A = HD[2].getchannel("A")

def tag_sprite(txt, sub=None):
    im = Image.new("RGBA", (420, 230), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    im = Image.new("RGBA", (360, 320), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.polygon([(10, 80), (180, 8), (350, 80), (350, 312), (10, 312)], fill=N.PAPER, outline=N.INKC, width=7)
    d.ellipse([166, 44, 194, 72], fill=N.INKC)
    d.text((180, 200), txt, font=F(INTER, 96), fill=N.INKC, anchor="mm")
    return im

def world_noir(t):
    wd = PAGE.copy().convert("RGBA"); d = ImageDraw.Draw(wd)
    lt = t - T3
    # panel A: the price tag the CEO wanted to change
    pa = Image.new("RGB", (PA[2] - PA[0], PA[3] - PA[1]), N.INKC)
    b = N.burst((1400, 1400), (34, 34, 38), 30, rot=t * 0.2); pa.paste(b, (pa.size[0] // 2 - 700, pa.size[1] // 2 - 700), b)
    pd = ImageDraw.Draw(pa)
    ang = 14 * math.sin(lt * 5) * math.exp(-lt * 0.7)
    hx, hy = pa.size[0] / 2 - 150, 150
    pd.line([(hx, 0), (hx, hy)], fill=N.PAPER, width=4)
    tg = tag_sprite("$1.50").rotate(ang, center=(180, 58), resample=Image.BICUBIC)
    pa.paste(tg, (int(hx - 180), int(hy - 58)), tg)
    if t > 14.15:
        k = ease((t - 14.15) / 0.3)
        pd.line([(hx - 150, 330), (hx - 150 + 300 * k, 250)], fill=N.GRN, width=16)
    if t > 14.4:
        N.out_text(pd, (pa.size[0] / 2 + 270, 330), "$1.75?", F(INTER, 130), N.GRN, 8)
    wd.paste(pa, PA[:2])
    N.box(d, (PA[0] + 30, PA[1] + 30), "THE CEO WANTS 25 CENTS MORE", F(INTER, 40))
    d.rectangle(PA, outline=N.INKC, width=12)
    # panel B: Sinegal
    if t > 15.2:
        k = ease((t - 15.2) / 0.25)
        pb = N.kenburns(SIN, clamp((t - 15.2) / 4.5), SIN.size, 1.0, 1.15, 0.5, 0.4, 0.5, 0.35) if False else fx.kenburns(SIN, clamp((t - 15.2) / 4.5), SIN.size, 1.0, 1.15, 0.5, 0.4, 0.5, 0.35)
        wd.paste(pb, (PB[0] + int(300 * (1 - k)), PB[1]))
        d.rectangle([PB[2], PB[1], WW, PB[3]], fill=N.PAPER)  # clip slide-in
        N.box(d, (PB[0] + 30, PB[3] - 30), "JIM SINEGAL  ·  CO-FOUNDER", F(INTER, 40), "lb")
        d.rectangle(PB, outline=N.INKC, width=12)
    # panel C: the threat
    if t > 16.8:
        pc = Image.new("RGB", (PC[2] - PC[0], PC[3] - PC[1]), N.INKC); cd = ImageDraw.Draw(pc)
        rr = np.random.default_rng(5)
        for i in range(40):
            y = rr.uniform(0, pc.size[1]); Ln = rr.uniform(300, 1000); x = (rr.uniform(0, 3000) - (t - 16.8) * 1400 * rr.uniform(0.6, 1.4)) % 3400 - 800
            cd.line([(x, y), (x + Ln, y)], fill=(34, 34, 38), width=int(rr.uniform(2, 9)))
        hd = HD_N.resize((int(HD_N.size[0] * 1.6), int(HD_N.size[1] * 1.6))); am = HD_N_A.resize(hd.size)
        pc.paste(hd, (260, 200), am)
        wd.paste(pc, PC[:2]); d = ImageDraw.Draw(wd)
        # speech bubble
        bx0, by0, bx1, by1 = 820, 790, 2290, 1290
        d.ellipse([bx0, by0, bx1, by1], fill=N.PAPER, outline=N.INKC, width=10)
        d.polygon([(bx0 + 200, by1 - 120), (bx0 - 40, by1 + 10), (bx0 + 300, by1 - 60)], fill=N.PAPER)
        d.line([(bx0 + 200, by1 - 118), (bx0 - 40, by1 + 10), (bx0 + 300, by1 - 62)], fill=N.INKC, width=10)
        if t > 16.9: d.text(((bx0 + bx1) / 2, 940), "\"IF YOU RAISE THE HOT DOG,", font=F(INTER, 72), fill=N.INKC, anchor="mm")
        if t > 18.28:
            s = back((t - 18.28) / 0.3)
            d.text(((bx0 + bx1) / 2, 1100), "I WILL KILL YOU.\"", font=F(INTER, max(8, int(130 * s))), fill=N.INKC, anchor="mm")
        d.rectangle(PC, outline=N.INKC, width=12)
    return wd.convert("RGB")

def cam_noir(t):
    A0 = (605, 380, 1.45, -7, 0, 0); A1 = (605, 390, 1.65, -4, 0, 0)
    B = (1765, 380, 1.55, 5, 0, 0); Cc = (1200, 1040, 0.83, -2, 0, 0); C2 = (1450, 1040, 1.1, 1, 0, 0)
    page = (1200, 700, 0.68, 0, 22, -8)
    if t < 15.15: return lerp_cam(A0, A1, ease_io((t - T3) / 2.3))
    if t < 16.75: return lerp_cam(A1, B, ease_io((t - 15.15) / 0.35))
    if t < 18.2: return lerp_cam(B, Cc, ease_io((t - 16.75) / 0.4))
    if t < 19.1: return lerp_cam(Cc, C2, ease((t - 18.2) / 0.25))
    return lerp_cam(C2, page, ease_io((t - 19.1) / 0.9))

# ------------------------------------------------------------------ captions per style
def caption(t, im, style):
    st = cap_state(t)
    if not st: return im
    words, act = st
    im = im.convert("RGBA"); d = ImageDraw.Draw(im)
    if style == "engraved":
        f = F(SERIFB, 48); sp = 22; ws = [text_w(w.upper(), f) for w in words]; tot = sum(ws) + sp * (len(ws) - 1)
        rx0, rx1 = W / 2 - tot / 2 - 60, W / 2 + tot / 2 + 60
        d.polygon([(rx0 - 30, 972), (rx0, 1003), (rx0 - 30, 1034), (rx1 + 30, 1034), (rx1, 1003), (rx1 + 30, 972)], fill=E.PAPER, outline=E.INK)
        x = W / 2 - tot / 2
        for i, (w, ww) in enumerate(zip(words, ws)):
            d.text((x, 1004), w.upper(), font=f, fill=E.SER if i == act else E.INK, anchor="lm"); x += ww + sp
    elif style == "ledger":
        f = F(MONO, 52); sp = 26; ws = [text_w(w.upper(), f) for w in words]; tot = sum(ws) + sp * (len(ws) - 1)
        x = W / 2 - tot / 2
        d.rectangle([x - 40, 960, x + tot + 40, 1046], fill=L.PAPER + (235,))
        for i, (w, ww) in enumerate(zip(words, ws)):
            if i == act: d.rectangle([x - 10, 970, x + ww + 10, 1036], fill=L.HL)
            d.text((x, 1003), w.upper(), font=f, fill=L.INK if i <= act else (120, 128, 156), anchor="lm"); x += ww + sp
    elif style == "collage":
        tiles = []
        for i, w in enumerate(words):
            bg = K.YEL if i == act else K.INKC; fg = K.INKC if i == act else (K.WHITEP if i < act else (150, 150, 150))
            bb = F(MONO, 46).getbbox(w.upper()); tw = bb[2] - bb[0] + 36
            ti = Image.new("RGBA", (tw, 72), bg + (255,)); ImageDraw.Draw(ti).text((18 - bb[0], 36), w.upper(), font=F(MONO, 46), fill=fg, anchor="lm")
            tiles.append(ti)
        tot = sum(ti.size[0] for ti in tiles) + 18 * (len(tiles) - 1); x = W / 2 - tot / 2
        for i, ti in enumerate(tiles):
            K.place(im, ti, (x + ti.size[0] / 2, 1000), (-1.5 if i % 2 else 1.2), lift=0.05); x += ti.size[0] + 18
    else:
        f = F(INTER, 50); sp = 24; ws = [text_w(w.upper(), f) for w in words]; tot = sum(ws) + sp * (len(ws) - 1)
        x = W / 2 - tot / 2
        for i, (w, ww) in enumerate(zip(words, ws)):
            col = N.GRN if i == act else (N.PAPER if i < act else (130, 130, 130))
            d.text((x, 1005), w.upper(), font=f, fill=col, anchor="lm", stroke_width=7, stroke_fill=N.INKC); x += ww + sp
    return im

# ------------------------------------------------------------------ edit
def shake(im, amt, t):
    if amt <= 0: return im
    dx = int(amt * math.sin(t * 97)); dy = int(amt * math.cos(t * 71))
    return ImageChops.offset(im, dx, dy)

def frame(t):
    if t < T1 + 0.12:
        im = camera(world_engraved(t), *cam_engraved(t), fill=(12, 22, 18))
        im = caption(t, im, "engraved")
        if t > T1 - 0.25:  # zoom-through: dissolve into the ledger paper
            k = ease((t - (T1 - 0.25)) / 0.37)
            im2 = caption(t, camera(world_ledger(t), *cam_ledger(max(t, T1))), "ledger")
            im = Image.blend(im.convert("RGB"), im2.convert("RGB"), k)
        return im
    if t < T2:
        im = caption(t, camera(world_ledger(t), *cam_ledger(t), fill=L.PAPER), "ledger")
        if t > T2 - 0.4:  # paper tear reveals the collage underneath
            k = ease_io((t - (T2 - 0.4)) / 0.4)
            under = caption(t, frame_collage(T2 + 0.01), "collage").convert("RGB")
            rngm = np.random.default_rng(4)
            pts = [(W / 2 + rngm.uniform(-40, 40), y) for y in np.linspace(-20, H + 20, 40)]
            ml = Image.new("L", (W, H), 0); ImageDraw.Draw(ml).polygon([(-10, -20)] + pts + [(-10, H + 20)], fill=255)
            top = im.convert("RGB")
            out = under.copy()
            off = int(k * W * 0.6)
            left = Image.new("RGB", (W, H)); left.paste(top, (-off, 0)); lm = ImageChops.offset(ml, -off, 0)
            if off: ImageDraw.Draw(lm).rectangle([W - off, 0, W, H], fill=0)
            right = Image.new("RGB", (W, H)); right.paste(top, (off, 0)); rm = ImageChops.offset(ImageChops.invert(ml), off, 0)
            if off: ImageDraw.Draw(rm).rectangle([0, 0, off, H], fill=0)
            out.paste(left.rotate(-6 * k, center=(0, H)), (0, 0), lm.rotate(-6 * k, center=(0, H)))
            out.paste(right.rotate(6 * k, center=(W, H)), (0, 0), rm.rotate(6 * k, center=(W, H)))
            return out
        return im
    if t < T3:
        return caption(t, frame_collage(t), "collage")
    im = camera(world_noir(t), *cam_noir(t), fill=(10, 10, 12))
    im = caption(t, im, "noir").convert("RGB")
    sh = 0
    if T3 <= t < T3 + 0.25: sh = 14 * (1 - (t - T3) / 0.25)
    if 18.28 <= t < 18.8: sh = 18 * (1 - (t - 18.28) / 0.52)
    im = shake(im, sh, t)
    if T3 <= t < T3 + 0.07: im = Image.blend(im, Image.new("RGB", (W, H), (255, 255, 255)), 0.7)
    return im

def render(out):
    n = int(DUR * FPS)
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                          "-i", os.path.join(SAMPLE, "vo.mp3"), "-filter_complex", "[1:a]apad[a]", "-map", "0:v", "-map", "[a]", "-shortest",
                          "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k", out], stdin=subprocess.PIPE)
    for i in range(n):
        p.stdin.write(frame(i / FPS).convert("RGB").tobytes())
    p.stdin.close(); p.wait()

if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "stills":
        ts = [float(x) for x in sys.argv[2:]]
        tw, th = 640, 360; c = Image.new("RGB", (tw * 4, th * ((len(ts) + 3) // 4)))
        for i, t in enumerate(ts):
            c.paste(frame(t).convert("RGB").resize((tw, th)), ((i % 4) * tw, (i // 4) * th))
        c.save(os.path.join(SAMPLE, "stills.jpg"))
    else:
        render(os.path.join(SAMPLE, "mixed-style-sample.mp4"))
