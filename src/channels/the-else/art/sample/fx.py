"""Photo treatments for the Four Inks style: ink sketch, line engraving, halftone, wobbly hand-drawn lines.

  from fx import sketch, engrave, halftone, wobble_pts, draw_partial
"""
from common import *

def sketch(img, blur=8, gamma=1.3, contrast=1.0):
    """photo -> pencil/ink line sketch, returns L alpha (255 = ink)"""
    g = np.asarray(img.convert("L"), np.float32)
    inv = 255 - g
    b = np.asarray(Image.fromarray(inv.astype(np.uint8)).filter(ImageFilter.GaussianBlur(blur)), np.float32)
    d = np.clip(g * 255.0 / np.maximum(1, 255 - b), 0, 255)
    a = (255 - d) / 255.0
    a = np.clip((a - 0.04) * 3.0 * contrast, 0, 1) ** gamma
    # add soft tone from darks
    tone = np.clip((140 - g) / 140, 0, 1) * 0.22
    a = np.clip(a + tone, 0, 1)
    return Image.fromarray((a * 255).astype(np.uint8), "L")

def wobble_pts(pts, seed=0, amp=2.5, step=6):
    rng = np.random.default_rng(seed)
    out = []
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        L = math.hypot(x1 - x0, y1 - y0); n = max(2, int(L / step))
        for i in range(n):
            u = i / n
            out.append([x0 + (x1 - x0) * u, y0 + (y1 - y0) * u])
    out.append(list(pts[-1]))
    out = np.array(out, float)
    k = np.arange(len(out))
    ph = rng.uniform(0, 6.28, 4)
    out[:, 0] += amp * (np.sin(k * 0.11 + ph[0]) + 0.5 * np.sin(k * 0.37 + ph[1]))
    out[:, 1] += amp * (np.sin(k * 0.13 + ph[2]) + 0.5 * np.sin(k * 0.29 + ph[3]))
    return out

def draw_partial(d, P, frac, fill, width):
    if frac <= 0: return
    seg = np.hypot(*np.diff(P, axis=0).T); cum = np.concatenate([[0], np.cumsum(seg)])
    L = cum[-1] * clamp(frac)
    idx = np.searchsorted(cum, L)
    pts = [tuple(p) for p in P[:max(1, idx)]]
    if idx < len(P) and idx > 0:
        u = (L - cum[idx - 1]) / max(1e-6, seg[idx - 1])
        pts.append(tuple(P[idx - 1] + (P[idx] - P[idx - 1]) * u))
    if len(pts) >= 2:
        d.line(pts, fill=fill, width=width, joint="curve")
        r = width / 2
        for p in (pts[0], pts[-1]):
            d.ellipse([p[0] - r, p[1] - r, p[0] + r, p[1] + r], fill=fill)

def ellipse_pts(cx, cy, rx, ry, turns=1.12, start=-2.2, seed=0):
    n = 160; pts = []
    for i in range(n + 1):
        a = start + turns * 2 * math.pi * i / n
        s = 1 + 0.06 * i / n
        pts.append((cx + rx * s * math.cos(a), cy + ry * s * math.sin(a)))
    return wobble_pts(pts, seed, amp=2.0, step=8)

def text_w(txt, f):
    return f.getbbox(txt)[2] - f.getbbox(txt)[0]

def halftone(img, cell=9, angle=0.0, ink=(0, 0, 0), paper=(255, 255, 255), gamma=1.0, rows=None):
    """dot-screen halftone of grayscale img"""
    g = np.asarray(img.convert("L"), np.float32) / 255.0
    h, w = g.shape
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    ca, sa = math.cos(angle), math.sin(angle)
    u = (xx * ca + yy * sa) / cell; v = (-xx * sa + yy * ca) / cell
    fu = u - np.floor(u) - 0.5; fv = v - np.floor(v) - 0.5
    dist = np.sqrt(fu ** 2 + fv ** 2)  # 0..0.707
    small = img.convert("L").resize((max(1, w // cell), max(1, h // cell)), Image.BILINEAR).resize((w, h), Image.BILINEAR)
    dark = 1 - np.asarray(small, np.float32) / 255.0
    rad = np.sqrt(np.clip(dark, 0, 1) ** gamma) * 0.62
    m = np.clip((rad - dist) * cell * 1.2 + 0.5, 0, 1)
    out = np.array(paper, np.float32)[None, None] * (1 - m[..., None]) + np.array(ink, np.float32)[None, None] * m[..., None]
    return Image.fromarray(out.astype(np.uint8), "RGB")

def engrave(img, period=7.0, ink=(20, 60, 45), paper=(236, 230, 210), angle=0.35, wave=0.0, contrast=1.15):
    """banknote line engraving: modulated-width parallel lines that bend with the image tone"""
    gimg = ImageOps.autocontrast(img.convert("L"), cutoff=1)
    g = np.asarray(gimg, np.float32) / 255.0
    g = np.clip((g - 0.5) * contrast + 0.5, 0, 1)
    h, w = g.shape
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    gb = np.asarray(gimg.filter(ImageFilter.GaussianBlur(6)), np.float32) / 255.0
    ca, sa = math.cos(angle), math.sin(angle)
    v = (-xx * sa + yy * ca) / period + gb * 1.4 + wave * np.sin(xx / 90.0)
    f = np.abs(v - np.floor(v) - 0.5) * 2  # 0 at line center .. 1 between
    dark = 1 - g
    thick = 0.08 + dark * 0.95
    m = np.clip((thick - f) * period * 0.6 + 0.5, 0, 1)
    # cross-hatch in the deepest shadows
    v2 = (xx * ca + yy * sa) / (period * 1.1)
    f2 = np.abs(v2 - np.floor(v2) - 0.5) * 2
    m2 = np.clip(((dark - 0.62) * 1.6 - f2) * period * 0.6 + 0.5, 0, 1) * (dark > 0.62)
    m = np.maximum(m, m2)
    out = np.array(paper, np.float32)[None, None] * (1 - m[..., None]) + np.array(ink, np.float32)[None, None] * m[..., None]
    return Image.fromarray(out.astype(np.uint8), "RGB"), Image.fromarray((m * 255).astype(np.uint8), "L")
