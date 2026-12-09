"""Four Inks vertical Short (approved style, 2026-12-09): why Costco's $1.50 hot dog never changes, 1080x1920.

  python src/channels/the-else/art/sample/short.py               # render video.mp4 (no audio) into THE_ELSE_SHORT
  python src/channels/the-else/art/sample/short.py stills 1 5    # contact sheet at chosen seconds

THE_ELSE_SHORT holds vo.mp3 + words.json (default: the project files episode folder).
"""
import sys, os, json, math, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps, ImageChops
import cam as CAM
CAM.W, CAM.H = 1080, 1920
from cam import camera, lerp, lerp_cam
from common import F, INTER, INTERB, MONO, MONOR, SERIF, SERIFB, SERIFI, ease, ease_io, back, clamp, load, inflation
from fx import text_w
import fx
import s2_engraved as E
import s3_noir as N
import s4_collage as K
import s1_ledger as L

W, H, FPS = 1080, 1920, 30
DIR = os.environ.get("THE_ELSE_SHORT", "/mnt/project-files/the-else/shorts/2026-12-09-costco-hot-dog")
WORDS = [tuple(w) for w in json.load(open(f"{DIR}/words.json"))]
SPL = [(0, 1), (1, 5), (5, 10), (10, 13), (13, 14), (14, 18), (18, 21), (21, 25), (25, 26), (26, 29), (29, 31), (31, 35),
       (35, 38), (38, 42), (42, 44), (44, 47), (47, 49), (49, 53), (53, 56), (56, 60), (60, 63), (63, 67), (67, 69), (69, 71),
       (71, 74), (74, 77), (77, 80), (80, 84), (84, 88), (88, 91), (91, 94)]
CH = [WORDS[a:b] for a, b in SPL]
T1, T2, T3, T4, T5 = 6.2, 10.95, 14.2, 22.75, 30.1
DUR = 34.9
CAPY = 1400

def wt(i): return WORDS[i][0]

def cap_state(t):
    for i, c in enumerate(CH):
        end = CH[i + 1][0][0] if i + 1 < len(CH) else 99
        if c[0][0] - 0.05 <= t < end:
            act = max([j for j, w in enumerate(c) if t >= w[0] - 0.03] or [0])
            return [w[2].replace(" last", "") for w in c], act
    return None

def noise_bg(col, size, amp=6, seed=0, vig=0.9):
    rng = np.random.default_rng(seed)
    a = np.full((size[1], size[0], 3), col, np.float32) + rng.normal(0, amp, (size[1], size[0], 1))
    yy, xx = np.mgrid[0:size[1], 0:size[0]]
    v = ((xx / size[0] - 0.5) ** 2 + (yy / size[1] - 0.5) ** 2)
    a *= (1 - v * vig)[..., None]
    return Image.fromarray(a.clip(0, 255).astype(np.uint8))

# =============================================================== ENGRAVED (vertical banknotes)
def make_bill(w, h, title, foot, serial):
    a = np.full((h, w, 3), E.PAPER, np.float32)
    g = E.guilloche(w, h, w * 0.5, h * 0.55)
    a = a * (1 - g[..., None] * 0.5) + np.array(E.PALE, np.float32) * g[..., None] * 0.5
    im = Image.fromarray(a.clip(0, 255).astype(np.uint8)).convert("RGBA")
    d = ImageDraw.Draw(im)
    d.rectangle([14, 14, w - 15, h - 15], outline=E.INK, width=7)
    d.rectangle([34, 34, w - 35, h - 35], outline=E.INK, width=2)
    E.spaced(d, (w / 2, 135), title, F(SERIFB, 38), E.INK, 6, "m")
    E.spaced(d, (w / 2, h - 80), foot, F(SERIFB, 30), E.INK, 6, "m")
    E.spaced(d, (90, 230), serial, F(MONO, 40), E.SER, 5)
    for (x, y) in ((95, 95), (w - 95, 95), (95, h - 95), (w - 95, h - 95)):
        d.text((x, y), "1.50", font=F(SERIFB, 34), fill=E.INK, anchor="mm")
    return im

BW, BH = 1000, 1800
BILL1 = make_bill(BW, BH, "THE COSTCO FOOD COURT", "ONE HOT DOG · ONE SODA", "A 0198 5150 F")
BILL2 = make_bill(BW, BH, "COSTCO WHOLESALE", "84 MILLION PAID MEMBERS", "M 0065 2026 K")
OVAL1 = E.engraved_block("combo_queens", (780, 860), (0.4, 0.5), oval=True)
def make_oval2():
    src = load("card"); w0, h0 = src.size
    logo = src.crop((int(w0 * 0.11), int(h0 * 0.22), int(w0 * 0.89), int(h0 * 0.52))).resize((640, 250), Image.LANCZOS)
    rgb, m = fx.engrave(logo, period=5.5, ink=E.INK, paper=E.PAPER, angle=0.0)
    out = Image.new("RGBA", (780, 860), (0, 0, 0, 0)); d = ImageDraw.Draw(out)
    d.rounded_rectangle([50, 230, 730, 650], radius=36, outline=E.INK + (255,), width=6)
    d.rounded_rectangle([64, 244, 716, 636], radius=28, outline=E.INK + (255,), width=2)
    lg = Image.new("RGBA", (640, 250), E.INK + (0,)); lg.putalpha(m); out.alpha_composite(lg, (70, 270))
    E.spaced(d, (390, 600), "MEMBERSHIP CARD", F(SERIFB, 40), E.INK + (255,), 8, "m")
    return out
OVAL2 = make_oval2()
BIG150 = E.lined_text("$1.50", F(SERIFB, 230), 6)
BIG65 = E.lined_text("$65", F(SERIFB, 230), 6)
def seal(r=150):
    s = r * 2; g = E.guilloche(s, s, s / 2, s / 2)
    a = np.zeros((s, s, 4), np.uint8); a[..., :3] = E.INK
    yy, xx = np.mgrid[0:s, 0:s]; rr = np.sqrt((xx - s / 2) ** 2 + (yy - s / 2) ** 2)
    a[..., 3] = (np.clip(g * 1.8, 0, 1) * (rr < s / 2 - 4) * 255).astype(np.uint8)
    im = Image.fromarray(a); ImageDraw.Draw(im).ellipse([2, 2, s - 3, s - 3], outline=E.INK + (255,), width=5)
    return im
SEAL = seal()
DESK = noise_bg((22, 40, 32), (2800, 2400), 5, 1)

def stamp_img(txt, color=E.SER, size=86, rot=-12):
    f = F(INTER, size); tw = text_w(txt, f)
    im = Image.new("RGBA", (tw + 80, size + 70), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle([6, 6, tw + 74, size + 64], radius=14, outline=color + (235,), width=9)
    d.text(((tw + 80) / 2, (size + 70) / 2), txt, font=f, fill=color + (235,), anchor="mm")
    # worn ink
    rng = np.random.default_rng(3); m = (rng.random((im.size[1], im.size[0])) > 0.18).astype(np.uint8) * 255
    im.putalpha(ImageChops.multiply(im.getchannel("A"), Image.fromarray(m)))
    return im.rotate(rot, expand=True, resample=Image.BICUBIC)

ST_NOT = stamp_img("NOT THE PRODUCT")
ST_REAL = stamp_img("THE REAL PRODUCT", (30, 140, 70), 80, 8)

def draw_bill(base_bill, oval, big, t, scan_t0, big_t0, extra=None):
    b = base_bill.copy()
    b.alpha_composite(SEAL.rotate(-t * 25, resample=Image.BICUBIC), (BW - 360, BH - 420))
    k = ease_io((t - scan_t0) / 1.5)
    ov = oval.copy()
    if k < 1:
        m = Image.new("L", ov.size, 0); ImageDraw.Draw(m).rectangle([0, 0, ov.size[0], int(ov.size[1] * k)], fill=255)
        ov.putalpha(ImageChops.multiply(ov.getchannel("A"), m))
    ox, oy = BW // 2 - 390, 540
    b.alpha_composite(ov, (ox, oy))
    d = ImageDraw.Draw(b)
    d.ellipse([ox - 14, oy - 14, ox + 794, oy + 874], outline=E.INK, width=5)
    d.ellipse([ox - 30, oy - 30, ox + 810, oy + 890], outline=E.INK, width=2)
    if 0 < k < 1:
        d.line([(ox, oy + 860 * k), (ox + 780, oy + 860 * k)], fill=(255, 250, 220, 255), width=4)
    s = back((t - big_t0) / 0.5)
    if s > 0:
        bb = big.resize((max(1, int(big.size[0] * s)), max(1, int(big.size[1] * s))))
        b.alpha_composite(bb, (BW // 2 - bb.size[0] // 2, 395 - bb.size[1] // 2))
    if extra: extra(b, ImageDraw.Draw(b), t)
    return b

def bill1_extra(b, d, t):
    if t > wt(13) - 0.05:
        a = int(255 * ease((t - (wt(13) - 0.05)) / 0.25))
        E.spaced(d, (BW / 2 - 140, 1530), "SERIES", F(SERIFB, 40), E.INK + (a,), 10, "m")
        E.spaced(d, (BW / 2 - 140, 1630), "1985", F(MONO, 110), E.SER + (a,), 14, "m")
    if t > wt(80) - 0.05:   # "is NOT the product"
        s = back((t - (wt(80) - 0.05)) / 0.25, 2.5)
        st = ST_NOT.resize((max(1, int(ST_NOT.size[0] * (2.2 - 1.2 * s))), max(1, int(ST_NOT.size[1] * (2.2 - 1.2 * s)))))
        st.putalpha(ImageChops.multiply(st.getchannel("A"), Image.new("L", st.size, int(255 * clamp(s)))))
        b.alpha_composite(st, (BW // 2 - st.size[0] // 2, 980 - st.size[1] // 2))

def bill2_extra(b, d, t):
    if t > wt(84):
        a = int(255 * ease((t - wt(84)) / 0.3))
        E.spaced(d, (BW / 2, 1540), "PER YEAR", F(SERIFB, 52), E.INK + (a,), 12, "m")
    if t > wt(89):   # "keep paying"
        s = back((t - wt(89)) / 0.25, 2.5)
        st = ST_REAL.resize((max(1, int(ST_REAL.size[0] * (2.2 - 1.2 * s))), max(1, int(ST_REAL.size[1] * (2.2 - 1.2 * s)))))
        st.putalpha(ImageChops.multiply(st.getchannel("A"), Image.new("L", st.size, int(255 * clamp(s)))))
        b.alpha_composite(st, (BW // 2 - st.size[0] // 2, 1300 - st.size[1] // 2))

B1X, B1Y, B2X, B2Y = 260, 300, 1540, 300   # bills on the desk (world 2800x2400)
def world_bills(t, second=False):
    wd = DESK.copy().convert("RGBA")
    b1 = draw_bill(BILL1, OVAL1, BIG150, t, 0.15, 0.55, bill1_extra)
    sh = Image.new("RGBA", (BW, BH), (0, 0, 0, 150))
    wd.alpha_composite(sh, (B1X + 24, B1Y + 30)); wd.alpha_composite(b1, (B1X, B1Y))
    if second:
        b2 = draw_bill(BILL2, OVAL2, BIG65, t, wt(84) - 0.3, wt(84) - 0.1, bill2_extra)
        wd.alpha_composite(sh, (B2X + 24, B2Y + 30)); wd.alpha_composite(b2, (B2X, B2Y))
    return wd.convert("RGB")

def bill_pt(bx, by, x, y): return (bx + x, by + y)

def cam_open(t):
    c1 = (B1X + BW / 2, B1Y + BH / 2)
    lying = (*c1, 0.42, -14, 52, 6)
    flat = (*c1, 0.95, 0, 0, 0)
    near = (*c1, 1.02, 2, 8, -5)
    ser = (*bill_pt(B1X, B1Y, BW / 2 - 140, 1600), 2.0, -5, 14, -10)
    thru = (*bill_pt(B1X, B1Y, BW / 2, 980), 7.5, 0, 0, 0)
    if t < 1.8: return lerp_cam(lying, flat, ease_io(t / 1.8))
    if t < 4.7: return lerp_cam(flat, near, ease_io((t - 1.8) / 2.9))
    if t < 5.7: return lerp_cam(near, ser, ease_io((t - 4.7) / 0.4))
    return lerp_cam(ser, thru, clamp((t - 5.7) / (T1 - 5.7)) ** 2.2)

def cam_close(t):
    c1 = (B1X + BW / 2, B1Y + BH / 2 + 60); c2 = (B2X + BW / 2, B2Y + BH / 2 + 60)
    start = (*bill_pt(B1X, B1Y, BW / 2, 980), 4.0, 0, 0, 0)
    on1 = (*c1, 1.0, -3, 6, 4)
    on2 = (*c2, 1.0, 3, 6, -4)
    away = ((c1[0] + c2[0]) / 2, c1[1], 0.4, -10, 50, 0)
    if t < T5 + 0.5: return lerp_cam(start, on1, ease_io((t - T5) / 0.5))
    if t < wt(84) - 0.1: return on1
    if t < wt(84) + 0.35: return lerp_cam(on1, on2, ease_io((t - (wt(84) - 0.1)) / 0.45))
    if t < 33.75: return on2
    return lerp_cam(on2, away, ease_io((t - 33.75) / 1.1))

# =============================================================== LEDGER (two vertical pages)
def grid_paper(w, h):
    im = Image.new("RGB", (w, h), L.PAPER); a = np.asarray(im, np.float32)
    rng = np.random.default_rng(3); a = a + rng.normal(0, 3, (h, w, 1))
    im = Image.fromarray(a.clip(0, 255).astype(np.uint8)); d = ImageDraw.Draw(im)
    for x in range(0, w, 30): d.line([(x, 0), (x, h)], fill=L.GRID2 if x % 150 == 0 else L.GRID, width=2 if x % 150 == 0 else 1)
    for y in range(0, h, 30): d.line([(0, y), (w, y)], fill=L.GRID2 if y % 150 == 0 else L.GRID, width=2 if y % 150 == 0 else 1)
    for x in (148, 156): d.line([(x, 0), (x, h)], fill=L.MARGIN, width=2)
    return im
GPW, GPH = 1500, 2600
GP = grid_paper(GPW, GPH)
def cxy(year, price):
    x0, x1, y0, y1 = 330, 1130, 1650, 750
    return (x0 + (year - 1985) / 40 * (x1 - x0), y0 - price / 5.0 * (y0 - y1))
YRS = np.linspace(1985, 2025, 60)
P_INF = fx.wobble_pts([cxy(y, inflation(y)) for y in YRS], 21, 1.6, 10)
P_FLAT = fx.wobble_pts([cxy(1985, 1.5), cxy(2025, 1.5)], 31, 1.4, 10)
P_AX = fx.wobble_pts([cxy(1985, 5.3), cxy(1985, 0), cxy(2028, 0)], 11, 1.6)
LB, LC, LD = T1 + 0.35, wt(20) + 0.2, wt(24) + 0.25   # flat line start, inflation start, inflation end

def tip(P, k):
    seg = np.hypot(*np.diff(P, axis=0).T); cum = np.concatenate([[0], np.cumsum(seg)])
    Lk = cum[-1] * clamp(k); i = int(np.clip(np.searchsorted(cum, Lk), 1, len(P) - 1))
    u = (Lk - cum[i - 1]) / max(1e-6, seg[i - 1]); return P[i - 1] + (P[i] - P[i - 1]) * u

def pen(d, x, y):
    ang = math.radians(-35)
    def r(px, py): return (x + px * math.cos(ang) - py * math.sin(ang), y + px * math.sin(ang) + py * math.cos(ang))
    d.polygon([r(0, 0), r(40, -16), r(260, -26), r(260, 26), r(40, 16)], fill=(30, 30, 36))
    d.polygon([r(0, 0), r(40, -12), r(70, -14), r(70, 14), r(40, 12)], fill=(200, 170, 90))
    d.line([r(4, 0), r(60, 0)], fill=(60, 40, 10), width=2)

SK_DOG = None
def kf(t): return ease_io((t - LB) / (LC - LB))
def ki(t): return ease_io((t - LC) / (LD - LC))

def highlight(wd, box, k, txt, f, col=L.INK):
    x0, y0 = box; tw = text_w(txt, f)
    hl = Image.new("RGBA", wd.size); hd = ImageDraw.Draw(hl)
    hd.polygon([(x0 - 20, y0 - 4), (x0 - 20 + (tw + 40) * k, y0 - 8), (x0 - 20 + (tw + 40) * k, y0 + f.size + 16), (x0 - 20, y0 + f.size + 20)], fill=L.HL + (150,))
    wd = Image.alpha_composite(wd.convert("RGBA"), hl).convert("RGB")
    ImageDraw.Draw(wd).text((x0, y0), txt, font=f, fill=col)
    return wd

def world_ledger1(t):
    wd = GP.copy(); d = ImageDraw.Draw(wd)
    d.text((220, 520), "ENTRY 002 · WHAT $1.50 SHOULD COST", font=F(MONOR, 32), fill=L.INK)
    fx.draw_partial(d, P_AX, ease((t - T1) / 0.5), L.INK, 6)
    if t > T1 + 0.25:
        for yr in (1985, 2005, 2025):
            x, y = cxy(yr, 0); d.text((x, y + 24), str(yr), font=F(MONO, 40), fill=L.INK, anchor="ma")
        for pr in (1, 2, 3, 4):
            x, y = cxy(1985, pr); d.text((x - 22, y), f"${pr}", font=F(MONO, 40), fill=L.INK, anchor="rm")
    fx.draw_partial(d, P_FLAT, kf(t), L.RED, 10)
    if kf(t) >= 1: d.text((cxy(2025, 1.5)[0] - 10, cxy(2025, 1.5)[1] + 30), "$1.50", font=F(MONO, 80), fill=L.RED, anchor="ra")
    k = ki(t)
    fx.draw_partial(d, P_INF, k, L.INK, 8)
    if k > 0:
        yr = 1985 + 40 * k; x, y = cxy(yr, inflation(yr))
        d.text((x - 10, y - 30), f"${inflation(yr):.2f}", font=F(MONO, 84), fill=L.INK, anchor="rb")
    if t > wt(25) - 0.1:
        a = ease((t - (wt(25) - 0.1)) / 0.4)
        fx.draw_partial(d, fx.ellipse_pts(cxy(2025, 4.49)[0] - 150, cxy(2025, 4.49)[1] - 70, 200, 80, seed=4), a, L.RED, 7)
    if t > wt(20) - 0.1:
        f = F(SERIFI, 52); txt = "if it kept up with inflation"
        n = int(len(txt) * clamp((t - (wt(20) - 0.1)) / 0.6)); d.text((220, 600), txt[:n], font=f, fill=L.INK)
    if LB - 0.2 < t < LD + 0.15:
        p = tip(P_FLAT, kf(t)) if t < LC else tip(P_INF, ki(t)); pen(d, p[0], p[1])
    return wd

def cam_ledger1(t):
    p = tip(P_FLAT, kf(t)) if t < LC else tip(P_INF, ki(t))
    follow = (p[0] + 40, p[1] - 80, 1.35, -5, 28, -8)
    wide = (740, 1180, 0.9, 0, 0, 0)
    start = (cxy(1985, 1.5)[0] + 200, cxy(1985, 1.5)[1] - 100, 3.0, 0, 0, 0)
    f0 = (cxy(1985, 1.5)[0] + 40, cxy(1985, 1.5)[1] - 80, 1.35, -5, 28, -8)
    if t < T1 + 0.5: return lerp_cam(start, f0, ease_io((t - T1) / 0.5))
    if t < LD: return follow
    return lerp_cam(follow, wide, ease_io((t - LD) / 0.6))

# fees page: one tall bar = operating profit FY2026, split into fees / everything else
BX0, BX1, BY0, BY1 = 300, 760, 700, 2000
P_BAR = fx.wobble_pts([(BX0, BY1), (BX0, BY0), (BX1, BY0), (BX1, BY1), (BX0, BY1)], 51, 1.6)
BMID = BY0 + (BY1 - BY0) * (5.778 / 11.685)   # fees on top: 5.907 / 11.685 of height ≈ half
P_MID = fx.wobble_pts([(BX0, BMID), (BX1, BMID)], 52, 1.4)
FA, FB = T4 + 0.25, wt(67) - 0.1   # bar outline drawn between these
SK_CARD = L.ink_drawing("card", (520, 330), (0.5, 0.5))

def world_ledger2(t):
    wd = GP.copy(); d = ImageDraw.Draw(wd)
    d.text((220, 480), "ENTRY 005 · WHERE THE PROFIT COMES FROM", font=F(MONOR, 32), fill=L.INK)
    d.text((220, 540), "OPERATING PROFIT, FISCAL 2026", font=F(MONO, 44), fill=L.INK)
    if t > FA + 0.3: d.text((BX1 + 40, BY0 - 30), "$11.7B", font=F(MONO, 64), fill=L.INK, anchor="lm") if False else None
    k = ease_io((t - FA) / (FB - FA))
    fx.draw_partial(d, P_BAR, k, L.INK, 7)
    if k > 0 and k < 1: p = tip(P_BAR, k); pen(d, p[0], p[1])
    if t > FB:
        # hatch the fees (top) part
        kk = ease((t - FB) / 0.6)
        yy0 = BY0; yy1 = BY0 + (BMID - BY0) * kk
        for y in range(int(BY0) - 460, int(BMID) + 10, 16):
            d.line([(BX0, y + (BX1 - BX0)), (BX1, y)], fill=L.INK, width=3)
        # clip hatch to drawn region by painting paper below the fill level and outside
        sub = GP.crop((BX0 - 40, int(yy1), BX1 + 40, BY1 + 40)); wd.paste(sub, (BX0 - 40, int(yy1)))
        sub = GP.crop((BX0 - 40, int(BY0) - 480, BX1 + 40, int(BY0) - 3)); wd.paste(sub, (BX0 - 40, int(BY0) - 480))
        d = ImageDraw.Draw(wd)
        d.text((220, 480), "ENTRY 005 · WHERE THE PROFIT COMES FROM", font=F(MONOR, 32), fill=L.INK)
        d.text((220, 540), "OPERATING PROFIT, FISCAL 2026", font=F(MONO, 44), fill=L.INK)
        fx.draw_partial(d, P_BAR, 1, L.INK, 7)
        fx.draw_partial(d, P_MID, ease((t - FB) / 0.4), L.INK, 7)
    if t > wt(67) + 0.2:
        d.text((BX1 + 50, BY0 + 40), "MEMBERSHIP", font=F(MONO, 56), fill=L.INK)
        d.text((BX1 + 50, BY0 + 110), "FEES", font=F(MONO, 56), fill=L.INK)
    if t > wt(69) - 0.05:
        wd = highlight(wd, (BX1 + 50, BY0 + 200), ease((t - (wt(69) - 0.05)) / 0.4), "$5.9B", F(MONO, 110)); d = ImageDraw.Draw(wd)
    if t > wt(71):
        d.text((BX1 + 50, BMID + 60), "EVERYTHING", font=F(MONO, 46), fill=L.INK)
        d.text((BX1 + 50, BMID + 115), "ELSE", font=F(MONO, 46), fill=L.INK)
        d.text((BX1 + 50, BMID + 180), "$5.8B", font=F(MONO, 80), fill=L.INK)
        d.text((BX1 + 50, BMID + 280), "selling $297B", font=F(SERIFI, 46), fill=L.INK)
        d.text((BX1 + 50, BMID + 335), "of goods", font=F(SERIFI, 46), fill=L.INK)
    if t > wt(72):
        a = ease((t - wt(72)) / 0.5)
        fx.draw_partial(d, fx.ellipse_pts((BX0 + BX1) / 2, BMID, 330, 110, seed=8), a, L.RED, 8)
        if t > wt(72) + 0.3: d.text((BX1 + 50, BMID - 60), "≈ HALF", font=F(MONO, 64), fill=L.RED, anchor="lm")
    return wd

def cam_ledger2(t):
    p = tip(P_BAR, ease_io((t - FA) / (FB - FA)))
    start = ((BX0 + BX1) / 2, BY0, 3.2, 0, 0, 0)
    follow = (p[0] + 120, p[1], 1.2, -4, 24, -8)
    top = (BX1 + 120, (BY0 + BMID) / 2 - 60, 1.05, 3, 6, 4)
    wide = (750, 1300, 0.78, 0, 0, 0)
    if t < T4 + 0.45: return lerp_cam(start, (BX0 + 120, BY1, 1.2, -4, 24, -8), ease_io((t - T4) / 0.45))
    if t < FB: return follow
    if t < FB + 0.5: return lerp_cam(follow, top, ease_io((t - FB) / 0.5))
    if t < wt(71) - 0.2: return top
    return lerp_cam(top, wide, ease_io((t - (wt(71) - 0.2)) / 0.6))

# =============================================================== CUT & PASTE (screen space)
def make_hotdog(scale=1.0):
    w, h = int(340 * scale), int(130 * scale)
    im = Image.new("RGBA", (w + 30, h + 30), (0, 0, 0, 0)); d = ImageDraw.Draw(im); o = 15
    d.rounded_rectangle([o, o + h * 0.18, o + w, o + h], radius=int(h * 0.42), fill=(222, 170, 98))
    d.rounded_rectangle([o + w * 0.04, o, o + w * 0.96, o + h * 0.62], radius=int(h * 0.3), fill=(168, 58, 40))
    d.rounded_rectangle([o + w * 0.08, o + h * 0.08, o + w * 0.9, o + h * 0.2], radius=8, fill=(206, 96, 70))
    pts = [(o + w * (0.1 + 0.8 * i / 14), o + h * (0.28 + 0.1 * (i % 2))) for i in range(15)]
    d.line(pts, fill=(250, 206, 40), width=max(3, int(9 * scale)), joint="curve")
    d.rounded_rectangle([o, o + h * 0.55, o + w, o + h], radius=int(h * 0.42), fill=(236, 188, 116))
    a = im.getchannel("A").filter(ImageFilter.MaxFilter(13))
    bord = Image.new("RGBA", im.size, K.WHITEP + (255,)); bord.putalpha(a); bord.alpha_composite(im)
    return bord
HD = [make_hotdog(s) for s in (0.75, 0.9, 1.05)]
FC = K.cutout(ImageOps.fit(load("fc_queens"), (900, 640), Image.LANCZOS, centering=(0.62, 0.45)), seed=2)
KR = noise_bg(K.KRAFT, (W + 200, H + 200), 7, 4, 0.6)
rng = np.random.default_rng(12)
DROPS = [(T2 + 0.8 + i * 0.06, rng.uniform(80, 1000), rng.uniform(-40, 40), int(rng.integers(0, 3)), rng.uniform(1560, 1820)) for i in range(48)]

def frame_collage(t):
    fi = int(t * 10); tq = fi / 10; lt = tq - T2
    base = Image.new("RGBA", (W, H))
    base.paste(KR, (int(-60 - 18 * lt), -100))
    my = -26 * lt
    k = ease(lt / 0.45)
    K.place(base, FC, (540, 470 + my - 900 * (1 - k)), 2 + K.jit(fi, 80, 0.3))
    K.tape(base, (540, 150 + my - 900 * (1 - k)), -4)
    for (t0, x, rot, vi, yend) in DROPS:
        if tq < t0: continue
        u = clamp((tq - t0) / 0.5); y = -200 + (yend + 200) * (u * u)
        K.place(base, HD[vi], (x, y), rot + (1 - u) * 30, lift=0.3 if u < 1 else 0.1)
    v = int(245_000_000 * ease_io((tq - wt(29)) / 1.0)) if tq > wt(29) else 0
    if tq > T2 + 0.5:
        s = f"{v:,}".rjust(11); x = 540 - 375; y = 940 + my * 0.5
        for i, ch in enumerate(s):
            if ch == " ": x += 64; continue
            if ch == ",": ImageDraw.Draw(base).text((x + 18, y + 125), ",", font=F(INTER, 110), fill=K.INKC, anchor="ms"); x += 36; continue
            tile = Image.new("RGBA", (70, 130), K.WHITEP + (255,)); td = ImageDraw.Draw(tile)
            td.text((35, 66), ch, font=F(INTER, 104), fill=K.INKC, anchor="mm"); td.line([(0, 65), (70, 65)], fill=(180, 170, 150), width=2)
            K.place(base, tile, (x + 35, y + 65), K.jit(fi, 100 + i, 1.5), lift=0.15); x += 74
    if tq > wt(31):
        s_, lift = K.pop(tq, wt(31))
        K.place(base, K.strip("COMBOS SOLD EVERY YEAR", F(INTER, 58), K.YEL, K.INKC, (24, 12), 90), (540, 1170 + my * 0.5), -2, s_, lift=lift)
    return base

# =============================================================== MONEY NOIR (vertical comic page)
NPW, NPH = 1400, 2400
PAGE = noise_bg(N.PAPER, (NPW, NPH), 5, 7, 0.5)
PA = (40, 40, 1360, 760); PB = (40, 800, 1360, 1520); PC = (40, 1560, 1360, 2360)
SIN = N.ht_photo("sinegal", (PB[2] - PB[0], PB[3] - PB[1]), (0.5, 0.3), cell=7)
HD_N = N.halftone(ImageOps.autocontrast(ImageOps.grayscale(HD[2].convert("RGB")).convert("RGB")), cell=6, angle=0.785, ink=N.INKC, paper=N.PAPER)
HD_N_A = HD[2].getchannel("A")

def tag_sprite(txt):
    im = Image.new("RGBA", (360, 320), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.polygon([(10, 80), (180, 8), (350, 80), (350, 312), (10, 312)], fill=N.PAPER, outline=N.INKC, width=7)
    d.ellipse([166, 44, 194, 72], fill=N.INKC)
    d.text((180, 200), txt, font=F(INTER, 96), fill=N.INKC, anchor="mm")
    return im

def world_noir(t):
    wd = PAGE.copy().convert("RGBA"); d = ImageDraw.Draw(wd); lt = t - T3
    pa = Image.new("RGB", (PA[2] - PA[0], PA[3] - PA[1]), N.INKC)
    b = N.burst((1600, 1600), (34, 34, 38), 30, rot=t * 0.2); pa.paste(b, (pa.size[0] // 2 - 800, pa.size[1] // 2 - 800), b)
    pd = ImageDraw.Draw(pa)
    ang = 14 * math.sin(lt * 5) * math.exp(-lt * 0.7)
    hx, hy = pa.size[0] / 2 - 200, 190
    pd.line([(hx, 0), (hx, hy)], fill=N.PAPER, width=4)
    tg = tag_sprite("$1.50").rotate(ang, center=(180, 58), resample=Image.BICUBIC)
    pa.paste(tg, (int(hx - 180), int(hy - 58)), tg)
    if t > wt(40):
        k = ease((t - wt(40)) / 0.3); pd.line([(hx - 150, 370), (hx - 150 + 300 * k, 290)], fill=N.GRN, width=16)
    if t > wt(43) - 0.05:
        s = back((t - (wt(43) - 0.05)) / 0.3)
        N.out_text(pd, (hx + 470, 360), "$1.75?", F(INTER, max(8, int(140 * s))), N.GRN, 8)
    wd.paste(pa, PA[:2])
    N.box(d, (PA[0] + 30, PA[1] + 30), "THE CEO WANTS 25 CENTS MORE", F(INTER, 44))
    d.rectangle(PA, outline=N.INKC, width=12)
    dark = Image.new("RGB", (PB[2] - PB[0], PB[3] - PB[1]), N.INKC)
    b2 = N.burst((1600, 1600), (26, 26, 30), 24, rot=-t * 0.15); dark.paste(b2, (dark.size[0] // 2 - 800, dark.size[1] // 2 - 800), b2)
    wd.paste(dark, PB[:2]); d.rectangle(PB, outline=N.INKC, width=12)
    wd.paste(dark, (PC[0], PC[1])); wd.paste(dark, (PC[0], PC[1] + 80)); d.rectangle(PC, outline=N.INKC, width=12)
    if t > wt(44) - 0.1:
        k = ease((t - (wt(44) - 0.1)) / 0.25)
        pb = fx.kenburns(SIN, clamp((t - wt(44)) / 4.5), SIN.size, 1.0, 1.15, 0.5, 0.4, 0.5, 0.35)
        wd.paste(pb, (PB[0] + int(400 * (1 - k)), PB[1])); d.rectangle([PB[2], PB[1], NPW, PB[3]], fill=N.PAPER)
        N.box(d, (PB[0] + 30, PB[3] - 30), "JIM SINEGAL · CO-FOUNDER", F(INTER, 46), "lb")
        d.rectangle(PB, outline=N.INKC, width=12)
    if t > wt(49) - 0.15:
        pc = Image.new("RGB", (PC[2] - PC[0], PC[3] - PC[1]), N.INKC); cd = ImageDraw.Draw(pc)
        rr = np.random.default_rng(5)
        for i in range(36):
            y = rr.uniform(0, pc.size[1]); Ln = rr.uniform(300, 900); x = (rr.uniform(0, 2400) - (t - wt(49)) * 1300 * rr.uniform(0.6, 1.4)) % 2600 - 700
            cd.line([(x, y), (x + Ln, y)], fill=(34, 34, 38), width=int(rr.uniform(2, 9)))
        hd = HD_N.resize((int(HD_N.size[0] * 1.5), int(HD_N.size[1] * 1.5))); am = HD_N_A.resize(hd.size)
        pc.paste(hd.rotate(-12, expand=False), (600, 520), am.rotate(-12, expand=False))
        wd.paste(pc, PC[:2]); d = ImageDraw.Draw(wd)
        bx0, by0, bx1, by1 = 110, 1620, 1290, 2130
        d.ellipse([bx0, by0, bx1, by1], fill=N.PAPER, outline=N.INKC, width=10)
        d.polygon([(bx1 - 420, by1 - 60), (bx1 - 200, by1 + 150), (bx1 - 260, by1 - 40)], fill=N.PAPER)
        d.line([(bx1 - 420, by1 - 58), (bx1 - 200, by1 + 150), (bx1 - 262, by1 - 42)], fill=N.INKC, width=10)
        if t > wt(49) - 0.05:
            d.text(((bx0 + bx1) / 2, 1770), "\"IF YOU RAISE THE", font=F(INTER, 66), fill=N.INKC, anchor="mm")
            d.text(((bx0 + bx1) / 2, 1850), "EFFING HOT DOG,", font=F(INTER, 66), fill=N.INKC, anchor="mm")
        if t > wt(56) - 0.05:
            s = back((t - (wt(56) - 0.05)) / 0.3)
            d.text(((bx0 + bx1) / 2, 1990), "I WILL KILL YOU.\"", font=F(INTER, max(8, int(100 * s))), fill=N.INKC, anchor="mm")
        d.rectangle(PC, outline=N.INKC, width=12)
    return wd.convert("RGB")

def cam_noir(t):
    A0 = (700, 420, 0.95, -7, 0, 0); A1 = (700, 430, 1.08, -4, 0, 0)
    B = (700, 1160, 0.95, 5, 0, 0); Cc = (700, 1900, 0.86, -3, 0, 0); C2 = (700, 1880, 1.0, 1, 0, 0)
    page = (700, 1200, 0.5, 0, 20, -8)
    if t < wt(44) - 0.35: return lerp_cam(A0, A1, ease_io((t - T3) / 3.2))
    if t < wt(49) - 0.4: return lerp_cam(A1, B, ease_io((t - (wt(44) - 0.35)) / 0.35))
    if t < wt(56) - 0.05: return lerp_cam(B, Cc, ease_io((t - (wt(49) - 0.4)) / 0.4))
    if t < 22.3: return lerp_cam(Cc, C2, ease((t - (wt(56) - 0.05)) / 0.25))
    return lerp_cam(C2, page, ease_io((t - 22.3) / 0.45))

# =============================================================== captions
def caption(t, im, style):
    st = cap_state(t)
    if not st: return im
    words, act = st
    im = im.convert("RGBA"); d = ImageDraw.Draw(im); y = CAPY
    if style == "engraved":
        f = F(SERIFB, 66); sp = 26; ws = [text_w(w.upper(), f) for w in words]; tot = sum(ws) + sp * (len(ws) - 1)
        rx0, rx1 = W / 2 - tot / 2 - 50, W / 2 + tot / 2 + 50
        d.polygon([(rx0 - 34, y - 46), (rx0, y), (rx0 - 34, y + 46), (rx1 + 34, y + 46), (rx1, y), (rx1 + 34, y - 46)], fill=E.PAPER, outline=E.INK)
        d.line([(rx0, y - 37), (rx1, y - 37)], fill=E.INK, width=1); d.line([(rx0, y + 37), (rx1, y + 37)], fill=E.INK, width=1)
        x = W / 2 - tot / 2
        for i, (w, ww) in enumerate(zip(words, ws)):
            d.text((x, y + 2), w.upper(), font=f, fill=E.SER if i == act else E.INK, anchor="lm"); x += ww + sp
    elif style == "ledger":
        f = F(MONO, 70); sp = 28; ws = [text_w(w.upper(), f) for w in words]; tot = sum(ws) + sp * (len(ws) - 1)
        x = W / 2 - tot / 2
        d.rectangle([x - 34, y - 58, x + tot + 34, y + 58], fill=L.PAPER + (240,), outline=L.GRID2)
        for i, (w, ww) in enumerate(zip(words, ws)):
            if i == act: d.rectangle([x - 10, y - 44, x + ww + 10, y + 44], fill=L.HL)
            d.text((x, y), w.upper(), font=f, fill=L.INK if i <= act else (120, 128, 156), anchor="lm"); x += ww + sp
    elif style == "collage":
        tiles = []
        for i, w in enumerate(words):
            bg = K.YEL if i == act else K.INKC; fg = K.INKC if i == act else (K.WHITEP if i < act else (150, 150, 150))
            bb = F(MONO, 64).getbbox(w.upper()); tw = bb[2] - bb[0] + 40
            ti = Image.new("RGBA", (tw, 96), bg + (255,)); ImageDraw.Draw(ti).text((20 - bb[0], 48), w.upper(), font=F(MONO, 64), fill=fg, anchor="lm")
            tiles.append(ti)
        tot = sum(ti.size[0] for ti in tiles) + 16 * (len(tiles) - 1); x = W / 2 - tot / 2
        for i, ti in enumerate(tiles):
            K.place(im, ti, (x + ti.size[0] / 2, y), (-1.5 if i % 2 else 1.2), lift=0.05); x += ti.size[0] + 16
    else:
        f = F(INTER, 76); sp = 26; ws = [text_w(w.upper(), f) for w in words]; tot = sum(ws) + sp * (len(ws) - 1)
        x = W / 2 - tot / 2
        for i, (w, ww) in enumerate(zip(words, ws)):
            col = N.GRN if i == act else (N.PAPER if i < act else (150, 150, 150))
            d.text((x, y), w.upper(), font=f, fill=col, anchor="lm", stroke_width=9, stroke_fill=N.INKC); x += ww + sp
    return im.convert("RGB")

# =============================================================== edit
def shake(im, amt, t):
    if amt <= 0: return im
    return ImageChops.offset(im, int(amt * math.sin(t * 97)), int(amt * math.cos(t * 71)))

def tear(top, under, k, seed=4):
    rngm = np.random.default_rng(seed)
    pts = [(W / 2 + rngm.uniform(-34, 34), y) for y in np.linspace(-20, H + 20, 60)]
    ml = Image.new("L", (W, H), 0); ImageDraw.Draw(ml).polygon([(-10, -20)] + pts + [(-10, H + 20)], fill=255)
    out = under.copy(); off = int(k * W * 0.7)
    left = Image.new("RGB", (W, H)); left.paste(top, (-off, 0)); lm = ImageChops.offset(ml, -off, 0)
    if off: ImageDraw.Draw(lm).rectangle([W - off, 0, W, H], fill=0)
    right = Image.new("RGB", (W, H)); right.paste(top, (off, 0)); rm = ImageChops.offset(ImageChops.invert(ml), off, 0)
    if off: ImageDraw.Draw(rm).rectangle([0, 0, off, H], fill=0)
    out.paste(left.rotate(-7 * k, center=(0, H)), (0, 0), lm.rotate(-7 * k, center=(0, H)))
    out.paste(right.rotate(7 * k, center=(W, H)), (0, 0), rm.rotate(7 * k, center=(W, H)))
    return out

def f_open(t): return caption(t, camera(world_bills(t), *cam_open(t), fill=(12, 22, 18)), "engraved")
def f_led1(t): return caption(t, camera(world_ledger1(t), *cam_ledger1(max(t, T1)), fill=L.PAPER), "ledger")
def f_coll(t): return caption(t, frame_collage(t).convert("RGB"), "collage")
def f_noir(t): return caption(t, camera(world_noir(t), *cam_noir(t), fill=(10, 10, 12)), "noir")
def f_led2(t): return caption(t, camera(world_ledger2(t), *cam_ledger2(max(t, T4)), fill=L.PAPER), "ledger")
def f_close(t): return caption(t, camera(world_bills(t, True), *cam_close(max(t, T5)), fill=(12, 22, 18)), "engraved")

def frame(t):
    if t < T1:
        im = f_open(t)
        if t > T1 - 0.3: im = Image.blend(im, f_led1(T1 + 0.01), ease((t - (T1 - 0.3)) / 0.3))
        return im
    if t < T2:
        im = f_led1(t)
        if t > T2 - 0.4: im = tear(im, f_coll(T2 + 0.5), ease_io((t - (T2 - 0.4)) / 0.4))
        return im
    if t < T3: return f_coll(t)
    if t < T4:
        im = f_noir(t); sh = 0
        if T3 <= t < T3 + 0.25: sh = 16 * (1 - (t - T3) / 0.25)
        if wt(56) <= t < wt(56) + 0.5: sh = 20 * (1 - (t - wt(56)) / 0.5)
        im = shake(im, sh, t)
        if T3 <= t < T3 + 0.07: im = Image.blend(im, Image.new("RGB", (W, H), (255, 255, 255)), 0.7)
        if t > T4 - 0.4: im = tear(im, f_led2(T4 + 0.01), ease_io((t - (T4 - 0.4)) / 0.4), 9)
        return im
    if t < T5:
        im = f_led2(t)
        if t > T5 - 0.3: im = Image.blend(im, f_close(T5 + 0.01), ease((t - (T5 - 0.3)) / 0.3))
        return im
    return f_close(t)

def render(out):
    n = int(DUR * FPS)
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                          "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-pix_fmt", "yuv420p", out], stdin=subprocess.PIPE)
    for i in range(n): p.stdin.write(frame(i / FPS).convert("RGB").tobytes())
    p.stdin.close(); p.wait()

if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "stills":
        ts = [float(x) for x in sys.argv[2:]]
        tw, th = 360, 640; c = Image.new("RGB", (tw * 8, th * ((len(ts) + 7) // 8)))
        for i, t in enumerate(ts): c.paste(frame(t).resize((tw, th)), ((i % 8) * tw, (i // 8) * th))
        c.save(f"{DIR}/stills.jpg")
    else:
        render(f"{DIR}/video.mp4")
