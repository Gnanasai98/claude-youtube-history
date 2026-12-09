"""Motion-graphics engine for The Else: renders scenes to mp4 with PIL + ffmpeg.

Ported from the GTA 6 video. Set ELSE_FORMAT=short before import for 1080x1920 (Shorts).
Fonts: Inter Display if installed, else DejaVu (always present on Debian/Ubuntu).
"""
import math, random, subprocess, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H, FPS = (1080, 1920, 30) if os.environ.get("ELSE_FORMAT") == "short" else (1920, 1080, 30)
FD = "/usr/share/fonts/opentype/inter/"
FONTS = {
    "black": FD + "InterDisplay-Black.otf",
    "bold": FD + "InterDisplay-Bold.otf",
    "semi": FD + "InterDisplay-SemiBold.otf",
    "reg": FD + "InterDisplay-Regular.otf",
    "italic": FD + "InterDisplay-MediumItalic.otf",
    "serif": "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf",
    "mono": "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf",
}
_fc = {}
_FALLBACK = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
def font(kind, size):
    k = (kind, size)
    if k not in _fc:
        f = FONTS[kind]
        _fc[k] = ImageFont.truetype(f if os.path.exists(f) else _FALLBACK, size)
    return _fc[k]

WHITE = (242, 242, 245)
GRAY = (150, 150, 165)
PINK = (255, 61, 139)
ORANGE = (255, 170, 70)
RED = (255, 59, 59)
GREEN = (61, 220, 132)
YELLOW = (255, 214, 10)
DARK = (14, 12, 20)
CARD = (30, 26, 40)

def ease(x):
    x = max(0.0, min(1.0, x))
    return 1 - (1 - x) ** 3

def ease_io(x):
    x = max(0.0, min(1.0, x))
    return x * x * (3 - 2 * x)

# ---------- static overlays ----------
def make_bg(accent=PINK):
    y = np.linspace(0, 1, H)[:, None]
    x = np.linspace(0, 1, W)[None, :]
    base = np.array(DARK, float)
    acc = np.array(accent, float)
    # soft glow from bottom-right
    d = np.sqrt((x - 0.85) ** 2 + (y - 0.9) ** 2)
    g = np.clip(1 - d / 0.9, 0, 1) ** 2 * 0.22
    d2 = np.sqrt((x - 0.1) ** 2 + (y - 0.05) ** 2)
    g2 = np.clip(1 - d2 / 0.8, 0, 1) ** 2 * 0.10
    img = base[None, None, :] * (1 - g[..., None]) + acc[None, None, :] * g[..., None]
    img = img * (1 - g2[..., None]) + np.array((80, 60, 160), float)[None, None, :] * g2[..., None]
    return Image.fromarray(np.clip(img, 0, 255).astype(np.uint8), "RGB")

def make_vignette():
    y = np.linspace(-1, 1, H)[:, None]
    x = np.linspace(-1, 1, W)[None, :]
    d = np.sqrt(x ** 2 * 0.8 + y ** 2)
    a = np.clip((d - 0.55) / 0.9, 0, 1) ** 1.6 * 200
    arr = np.zeros((H, W, 4), np.uint8)
    arr[..., 3] = a.astype(np.uint8)
    return Image.fromarray(arr, "RGBA")

def make_grain(n=6, seed=1):
    rng = np.random.default_rng(seed)
    out = []
    for _ in range(n):
        g = rng.integers(0, 255, (H // 2, W // 2), dtype=np.uint8)
        arr = np.zeros((H // 2, W // 2, 4), np.uint8)
        arr[..., 0] = g; arr[..., 1] = g; arr[..., 2] = g
        arr[..., 3] = 6
        out.append(Image.fromarray(arr, "RGBA").resize((W, H), Image.BICUBIC))
    return out

# ---------- sprite helpers ----------
def text_sprite(txt, kind, size, color, stroke=0, stroke_color=(0, 0, 0), shadow=True, spacing=8, align="center"):
    f = font(kind, size)
    dummy = ImageDraw.Draw(Image.new("RGBA", (1, 1)))
    bbox = dummy.multiline_textbbox((0, 0), txt, font=f, stroke_width=stroke, spacing=spacing, align=align)
    w, h = int(bbox[2] - bbox[0] + 40), int(bbox[3] - bbox[1] + 40)
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    if shadow:
        sh = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        ImageDraw.Draw(sh).multiline_text((20 - bbox[0] + 4, 20 - bbox[1] + 6), txt, font=f, fill=(0, 0, 0, 170),
                                          stroke_width=stroke, spacing=spacing, align=align)
        sh = sh.filter(ImageFilter.GaussianBlur(8))
        im.alpha_composite(sh)
    d.multiline_text((20 - bbox[0], 20 - bbox[1]), txt, font=f, fill=color + (255,), stroke_width=stroke,
                     stroke_fill=stroke_color + (255,), spacing=spacing, align=align)
    return im

def wrap(txt, kind, size, maxw):
    f = font(kind, size)
    words, lines, cur = txt.split(), [], ""
    for w_ in words:
        t = (cur + " " + w_).strip()
        if f.getlength(t) <= maxw or not cur:
            cur = t
        else:
            lines.append(cur); cur = w_
    if cur:
        lines.append(cur)
    return "\n".join(lines)

def rrect(size, color, radius=24, border=None, bw=3):
    im = Image.new("RGBA", size, (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, size[0] - 1, size[1] - 1), radius, fill=color, outline=border, width=bw if border else 0)
    return im

def set_alpha(im, a):
    if a >= 0.999:
        return im
    im = im.copy()
    al = im.getchannel("A").point(lambda v: int(v * a))
    im.putalpha(al)
    return im

# ---------- elements ----------
class El:
    """Element appearing at `at` (fraction of scene) and leaving at `until`."""
    anim = "up"
    def __init__(self, at=0.0, until=1.0, pos=(W // 2, H // 2), anim=None, cue=None):
        self.at, self.until, self.pos = at, until, pos
        self.cue = cue   # a word or phrase of the narration: the build moves `at` to the moment it is spoken
        if anim:
            self.anim = anim
        self._cache = None
    def static(self):
        return None
    def sprite(self, ta, dur_el):
        if self._cache is None:
            self._cache = self.static()
        return self._cache
    def draw(self, frame, t, dur):
        t0, t1 = self.at * dur, self.until * dur
        if t < t0 or t > t1:
            return
        ta = t - t0
        sp = self.sprite(ta, t1 - t0)
        if sp is None:
            return
        fin = ease(ta / 0.45)
        fout = 1.0 if self.until >= 0.999 else ease((t1 - t) / 0.3)
        a = min(fin, fout)
        x, y = self.pos
        if self.anim == "up":
            y += int((1 - fin) * 40)
        elif self.anim == "pop":
            s = 0.7 + 0.3 * ease(ta / 0.35) + 0.04 * math.sin(min(ta / 0.35, 1) * math.pi)
            if abs(s - 1) > 0.01:
                sp = sp.resize((max(1, int(sp.width * s)), max(1, int(sp.height * s))), Image.BILINEAR)
        elif self.anim == "left":
            x -= int((1 - fin) * 80)
        elif self.anim == "none":
            pass
        sp = set_alpha(sp, a)
        frame.alpha_composite(sp, (int(x - sp.width / 2), int(y - sp.height / 2)))

class Text(El):
    def __init__(self, txt, size=80, color=WHITE, kind="black", maxw=1600, **kw):
        super().__init__(**kw)
        self.txt, self.size, self.color, self.kind, self.maxw = txt, size, color, kind, maxw
    def static(self):
        return text_sprite(wrap(self.txt, self.kind, self.size, self.maxw), self.kind, self.size, self.color)

class Rich(El):
    """One line of text where words wrapped in *stars* get the accent color."""
    def __init__(self, txt, size=72, color=WHITE, accent=PINK, kind="black", maxw=1650, **kw):
        super().__init__(**kw)
        self.txt, self.size, self.color, self.accent, self.kind, self.maxw = txt, size, color, accent, kind, maxw
    def static(self):
        f = font(self.kind, self.size)
        words = self.txt.split()
        lines, cur, curw = [], [], 0
        sp = f.getlength(" ")
        for w_ in words:
            clean = w_.replace("*", "")
            wl = f.getlength(clean)
            if cur and curw + sp + wl > self.maxw:
                lines.append(cur); cur, curw = [], 0
            cur.append(w_); curw += (sp if curw else 0) + wl
        if cur:
            lines.append(cur)
        lh = int(self.size * 1.2)
        widths = [sum(f.getlength(w.replace("*", "")) for w in l) + sp * (len(l) - 1) for l in lines]
        im = Image.new("RGBA", (int(max(widths)) + 60, lh * len(lines) + 60), (0, 0, 0, 0))
        sh = Image.new("RGBA", im.size, (0, 0, 0, 0))
        d, ds = ImageDraw.Draw(im), ImageDraw.Draw(sh)
        hl = False
        for i, l in enumerate(lines):
            x = 30 + (im.width - 60 - widths[i]) / 2
            for w_ in l:
                starts, ends = w_.startswith("*"), w_.endswith("*") and len(w_) > 1
                if starts:
                    hl = True
                clean = w_.replace("*", "")
                col = self.accent if hl else self.color
                ds.text((x + 4, 30 + i * lh + 6), clean, font=f, fill=(0, 0, 0, 170))
                d.text((x, 30 + i * lh), clean, font=f, fill=col + (255,))
                x += f.getlength(clean) + sp
                if ends:
                    hl = False
        sh = sh.filter(ImageFilter.GaussianBlur(8))
        sh.alpha_composite(im)
        return sh

class Counter(El):
    def __init__(self, start, end, fmt="{:,.0f}", size=170, color=WHITE, kind="black", spin=1.6, prefix="", suffix="", **kw):
        super().__init__(**kw)
        self.start, self.end, self.fmt, self.size, self.color, self.kind = start, end, fmt, size, color, kind
        self.spin, self.prefix, self.suffix = spin, prefix, suffix
        self._last = None
    def sprite(self, ta, dur_el):
        p = ease_io(ta / self.spin)
        v = self.start + (self.end - self.start) * p
        s = self.prefix + self.fmt.format(v) + self.suffix
        if self._last and self._last[0] == s:
            return self._last[1]
        sp = text_sprite(s, self.kind, self.size, self.color)
        self._last = (s, sp)
        return sp

class Strike(El):
    """Text that gets crossed out with a red line after `delay` seconds."""
    def __init__(self, txt, size=70, color=WHITE, delay=0.6, kind="black", **kw):
        super().__init__(**kw)
        self.txt, self.size, self.color, self.delay, self.kind = txt, size, color, delay, kind
        self.base = None
    def sprite(self, ta, dur_el):
        if self.base is None:
            self.base = text_sprite(self.txt, self.kind, self.size, self.color)
        p = ease((ta - self.delay) / 0.35)
        if p <= 0:
            return self.base
        im = self.base.copy()
        d = ImageDraw.Draw(im)
        y = im.height // 2 + 4
        d.line((14, y, 14 + (im.width - 28) * p, y), fill=RED + (255,), width=max(6, self.size // 9))
        if p >= 1:
            dim = set_alpha(im, 0.75)
            return dim
        return im

class Stamp(El):
    """Rotated stamp label like a rubber stamp."""
    anim = "pop"
    def __init__(self, txt, color=RED, size=64, angle=-8, **kw):
        super().__init__(**kw)
        self.txt, self.color, self.size, self.angle = txt, color, size, angle
    def static(self):
        f = font("black", self.size)
        w = int(f.getlength(self.txt)) + 60
        h = int(self.size * 1.5)
        im = Image.new("RGBA", (w + 20, h + 20), (0, 0, 0, 0))
        d = ImageDraw.Draw(im)
        d.rounded_rectangle((10, 10, w + 10, h + 10), 14, outline=self.color + (255,), width=7, fill=(20, 10, 15, 200))
        d.text((10 + w / 2, 10 + h / 2), self.txt, font=f, fill=self.color + (255,), anchor="mm")
        return im.rotate(self.angle, expand=True, resample=Image.BICUBIC)

class Card(El):
    """Rounded card with title line + optional subtitle."""
    def __init__(self, title, sub="", w=520, h=None, color=CARD, accent=PINK, tsize=54, ssize=36, scolor=GRAY, **kw):
        super().__init__(**kw)
        self.scolor = scolor
        self.title, self.sub, self.w, self.h, self.color, self.accent = title, sub, w, h, color, accent
        self.tsize, self.ssize = tsize, ssize
    def static(self):
        t = wrap(self.title, "black", self.tsize, self.w - 70)
        s = wrap(self.sub, "semi", self.ssize, self.w - 70) if self.sub else ""
        ft, fs = font("black", self.tsize), font("semi", self.ssize)
        d0 = ImageDraw.Draw(Image.new("RGBA", (1, 1)))
        tb = d0.multiline_textbbox((0, 0), t, font=ft, spacing=6)
        sb = d0.multiline_textbbox((0, 0), s, font=fs, spacing=6) if s else (0, 0, 0, 0)
        h = self.h or (tb[3] - tb[1]) + ((sb[3] - sb[1]) + 22 if s else 0) + 80
        im = rrect((self.w, h), self.color + (235,), 26)
        d = ImageDraw.Draw(im)
        d.rounded_rectangle((0, 0, 12, h - 1), 6, fill=self.accent + (255,))
        d.multiline_text((44, 40 - tb[1]), t, font=ft, fill=WHITE + (255,), spacing=6)
        if s:
            d.multiline_text((44, 40 + (tb[3] - tb[1]) + 22 - sb[1]), s, font=fs, fill=self.scolor + (255,), spacing=6)
        return im

class Person(El):
    """Profile card: circle avatar (photo or initials), name, role."""
    def __init__(self, name, role, photo=None, accent=PINK, w=560, **kw):
        super().__init__(**kw)
        self.name, self.role, self.photo, self.accent, self.w = name, role, photo, accent, w
    def static(self):
        w, h = self.w, 560
        im = rrect((w, h), CARD + (240,), 30)
        d = ImageDraw.Draw(im)
        r = 150
        cx, cy = w // 2, 60 + r
        if self.photo and os.path.exists(self.photo):
            ph = Image.open(self.photo).convert("RGB")
            s = min(ph.size)
            ph = ph.crop(((ph.width - s) // 2, max(0, (ph.height - s) // 4), (ph.width - s) // 2 + s, max(0, (ph.height - s) // 4) + s))
            ph = ph.resize((2 * r, 2 * r), Image.LANCZOS).convert("RGBA")
            mask = Image.new("L", (2 * r, 2 * r), 0)
            ImageDraw.Draw(mask).ellipse((0, 0, 2 * r - 1, 2 * r - 1), fill=255)
            ph.putalpha(mask)
            im.alpha_composite(ph, (cx - r, cy - r))
        else:
            d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(55, 48, 72, 255))
            # silhouette
            d.ellipse((cx - 55, cy - 95, cx + 55, cy + 15), fill=(95, 88, 115, 255))
            d.pieslice((cx - 115, cy + 25, cx + 115, cy + 255), 180, 360, fill=(95, 88, 115, 255))
            mask = Image.new("L", im.size, 0)
        d.ellipse((cx - r, cy - r, cx + r, cy + r), outline=self.accent + (255,), width=6)
        d.text((w // 2, 2 * r + 110), self.name, font=font("black", 48), fill=WHITE + (255,), anchor="mm")
        role = wrap(self.role, "semi", 30, w - 60)
        d.multiline_text((w // 2, 2 * r + 175), role, font=font("semi", 30), fill=GRAY + (255,), anchor="ma", align="center", spacing=6)
        return im

class Bars(El):
    """Horizontal bar chart that grows. items: (label, value, color, valuetext)."""
    anim = "none"
    def __init__(self, items, maxv=None, w=1400, rowh=150, grow=1.4, stagger=0.5, **kw):
        super().__init__(**kw)
        self.items, self.w, self.rowh, self.grow, self.stagger = items, w, rowh, grow, stagger
        self.maxv = maxv or max(v for _, v, _, _ in items)
    def sprite(self, ta, dur_el):
        n = len(self.items)
        im = Image.new("RGBA", (self.w, self.rowh * n + 20), (0, 0, 0, 0))
        d = ImageDraw.Draw(im)
        lw = 560
        bw = self.w - lw - 300
        for i, (lab, v, col, vt) in enumerate(self.items):
            y = i * self.rowh + 10
            p = ease((ta - i * self.stagger) / self.grow)
            if p <= 0 and ta < i * self.stagger:
                continue
            a = int(255 * min(1, (ta - i * self.stagger) / 0.3))
            d.text((lw - 30, y + self.rowh / 2 - 10), lab, font=font("bold", 52), fill=WHITE + (a,), anchor="rm")
            d.rounded_rectangle((lw, y + 25, lw + bw, y + self.rowh - 45), 14, fill=(255, 255, 255, int(a * 0.08)))
            L = max(4, bw * (v / self.maxv) * p)
            d.rounded_rectangle((lw, y + 25, lw + L, y + self.rowh - 45), 14, fill=col + (a,))
            if p > 0.6:
                d.text((lw + L + 24, y + self.rowh / 2 - 10), vt, font=font("black", 72), fill=col + (int(255 * min(1, (p - 0.6) / 0.3)),), anchor="lm")
        return im

class Timeline(El):
    """Horizontal timeline; points appear one by one. events: (year, label)."""
    anim = "none"
    def __init__(self, events, w=1700, step=None, hi=None, **kw):
        super().__init__(**kw)
        self.events, self.w, self.step, self.hi = events, w, step, hi
    def sprite(self, ta, dur_el):
        n = len(self.events)
        step = self.step or max(0.5, (dur_el - 1.0) / n)
        im = Image.new("RGBA", (self.w, 420), (0, 0, 0, 0))
        d = ImageDraw.Draw(im)
        y = 200
        p_line = ease(ta / (step * n))
        d.line((40, y, 40 + (self.w - 80) * p_line, y), fill=(255, 255, 255, 120), width=6)
        for i, (yr, lab) in enumerate(self.events):
            x = 40 + (self.w - 80) * (i + 0.5) / n
            tt = ta - i * step
            if tt < 0:
                continue
            a = int(255 * min(1, tt / 0.3))
            last = (i == n - 1) if self.hi is None else (i == self.hi)
            col = PINK if last else ORANGE
            rr = 18 + 6 * math.sin(min(1, tt / 0.3) * math.pi)
            d.ellipse((x - rr, y - rr, x + rr, y + rr), fill=col + (a,))
            d.text((x, y - 50), yr, font=font("black", 46), fill=col + (a,), anchor="ms")
            lab_w = wrap(lab, "semi", 28, (self.w - 80) / n - 20)
            d.multiline_text((x, y + 50), lab_w, font=font("semi", 28), fill=WHITE + (a,), anchor="ma", align="center", spacing=6)
        return im

class Headline(El):
    """Newspaper-style headline card with highlighted words; slow zoom."""
    anim = "up"
    def __init__(self, source, title, hl=(), w=1300, **kw):
        super().__init__(**kw)
        self.source, self.title, self.hl, self.w = source, title, hl, w
    def static(self):
        w = self.w
        f = font("serif", 64)
        t = wrap(self.title, "serif", 64, w - 140)
        d0 = ImageDraw.Draw(Image.new("RGBA", (1, 1)))
        tb = d0.multiline_textbbox((0, 0), t, font=f, spacing=14)
        h = tb[3] - tb[1] + 210
        im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        d = ImageDraw.Draw(im)
        d.rectangle((0, 0, w - 1, h - 1), fill=(240, 236, 228, 255))
        d.text((70, 40), self.source.upper(), font=font("black", 30), fill=(150, 30, 40, 255))
        d.line((70, 95, w - 70, 95), fill=(30, 30, 30, 255), width=3)
        # highlight words
        y0 = 130
        lines = t.split("\n")
        lh = (tb[3] - tb[1] + 14) / len(lines)
        for i, line in enumerate(lines):
            for word in self.hl:
                idx = line.lower().find(word.lower())
                if idx >= 0:
                    x1 = 70 + f.getlength(line[:idx])
                    x2 = x1 + f.getlength(line[idx:idx + len(word)])
                    d.rectangle((x1 - 6, y0 + i * lh + 6, x2 + 6, y0 + i * lh + lh - 4), fill=(255, 214, 10, 255))
        d.multiline_text((70, y0 - tb[1]), t, font=f, fill=(20, 20, 20, 255), spacing=14)
        sh = Image.new("RGBA", (w + 80, h + 80), (0, 0, 0, 0))
        ImageDraw.Draw(sh).rectangle((40, 50, w + 40, h + 50), fill=(0, 0, 0, 160))
        sh = sh.filter(ImageFilter.GaussianBlur(16))
        sh.alpha_composite(im, (40, 40))
        return sh.rotate(-1.2, expand=True, resample=Image.BICUBIC)
    def sprite(self, ta, dur_el):
        sp = super().sprite(ta, dur_el)
        s = 1 + 0.05 * min(1, ta / max(1, dur_el))
        return sp.resize((int(sp.width * s), int(sp.height * s)), Image.BILINEAR)

class Photo(El):
    """User image with slow Ken Burns zoom; fills screen (bg=True) or framed."""
    anim = "none"
    def __init__(self, path, full=True, box=(1100, 700), zoom=(1.0, 1.12), darken=0.45, **kw):
        super().__init__(**kw)
        self.path, self.full, self.box, self.zoom, self.darken = path, full, box, zoom, darken
        self.img = None
    def sprite(self, ta, dur_el):
        if self.img is None:
            im = Image.open(self.path).convert("RGB")
            tw, th = (W, H) if self.full else self.box
            s = max(tw / im.width, th / im.height) * max(self.zoom)
            if s > 1.5:
                print(f"warning: {os.path.basename(self.path)} is upscaled {s:.1f}x and will look soft; use a bigger image", file=sys.stderr)
            im = im.resize((int(im.width * s) + 2, int(im.height * s) + 2), Image.LANCZOS)
            if self.darken:
                im = Image.blend(im, Image.new("RGB", im.size, (0, 0, 0)), self.darken)
            self.img = im.convert("RGBA")
        tw, th = (W, H) if self.full else self.box
        p = min(1, ta / max(0.1, dur_el))
        z = self.zoom[0] + (self.zoom[1] - self.zoom[0]) * p
        zm = max(self.zoom)
        cw, ch = int(tw * zm / z), int(th * zm / z)
        ox = (self.img.width - cw) // 2
        oy = (self.img.height - ch) // 2
        crop = self.img.crop((ox, oy, ox + cw, oy + ch)).resize((tw, th), Image.BICUBIC)
        if not self.full:
            m = Image.new("L", (tw, th), 0)
            ImageDraw.Draw(m).rounded_rectangle((0, 0, tw - 1, th - 1), 24, fill=255)
            crop.putalpha(m)
        return set_alpha(crop, ease(ta / 0.5))

class Tiles(El):
    """Grid of little video tiles popping in quickly (for 'leak everywhere')."""
    anim = "none"
    def __init__(self, n=40, seed=3, **kw):
        super().__init__(**kw)
        rng = random.Random(seed)
        self.cells = []
        cols, rows = 10, 6
        for i in range(n):
            c, r = rng.randrange(cols), rng.randrange(rows)
            self.cells.append((c * 190 + 15 + rng.randint(-10, 10), r * 175 + 25 + rng.randint(-10, 10), rng.random() * 2.0,
                               rng.choice([PINK, ORANGE, (120, 100, 255), GREEN])))
    def sprite(self, ta, dur_el):
        im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        d = ImageDraw.Draw(im)
        for x, y, t0, col in self.cells:
            if ta < t0:
                continue
            a = int(220 * min(1, (ta - t0) / 0.2))
            d.rounded_rectangle((x, y, x + 160, y + 140), 16, fill=(40, 34, 55, a), outline=col + (a,), width=3)
            cx, cy = x + 80, y + 70
            d.polygon([(cx - 18, cy - 22), (cx - 18, cy + 22), (cx + 24, cy)], fill=col + (a,))
        return im

class Calendar(El):
    """Calendar page icon with month/day text."""
    anim = "pop"
    def __init__(self, top, big, color=PINK, crossed_at=None, **kw):
        super().__init__(**kw)
        self.top, self.big, self.color, self.crossed_at = top, big, color, crossed_at
        self.base = None
    def sprite(self, ta, dur_el):
        if self.base is None:
            w, h = 380, 400
            im = rrect((w, h), (245, 245, 248, 255), 28)
            d = ImageDraw.Draw(im)
            d.rounded_rectangle((0, 0, w - 1, 110), 28, fill=self.color + (255,))
            d.rectangle((0, 80, w - 1, 110), fill=self.color + (255,))
            d.text((w / 2, 58), self.top, font=font("black", 46), fill=WHITE + (255,), anchor="mm")
            big = wrap(self.big, "black", 96, w - 40)
            d.multiline_text((w / 2, 255), big, font=font("black", 96 if "\n" not in big else 70), fill=(25, 25, 30, 255), anchor="mm", align="center")
            self.base = im
        if self.crossed_at is None or ta < self.crossed_at:
            return self.base
        p = ease((ta - self.crossed_at) / 0.3)
        im = set_alpha(self.base, 1 - 0.45 * p)
        d = ImageDraw.Draw(im)
        w, h = im.size
        d.line((30, 30, 30 + (w - 60) * p, 30 + (h - 60) * p), fill=RED + (255,), width=16)
        d.line((w - 30, 30, w - 30 - (w - 60) * p, 30 + (h - 60) * p), fill=RED + (255,), width=16)
        return im

class Arrow(El):
    """Stock-chart line dropping (down=True) or rising."""
    anim = "none"
    def __init__(self, down=True, w=900, h=420, color=None, **kw):
        super().__init__(**kw)
        self.down, self.w, self.h = down, w, h
        self.color = color or (RED if down else GREEN)
        rng = random.Random(7)
        n = 40
        self.pts = []
        v = 0.7 if down else 0.2
        for i in range(n):
            if down and i > n * 0.6:
                v -= 0.035
            elif not down:
                v += 0.015
            v += rng.uniform(-0.04, 0.04)
            self.pts.append(min(0.95, max(0.05, v)))
    def sprite(self, ta, dur_el):
        p = ease(ta / 1.6)
        im = Image.new("RGBA", (self.w, self.h), (0, 0, 0, 0))
        d = ImageDraw.Draw(im)
        n = len(self.pts)
        k = max(2, int(n * p))
        pts = [(i / (n - 1) * self.w, self.h - self.pts[i] * self.h) for i in range(k)]
        d.line(pts, fill=self.color + (255,), width=8, joint="curve")
        return im

class Progress(El):
    """Download/pre-load progress bar filling to 100%."""
    anim = "up"
    def __init__(self, label, w=1100, fill_t=2.5, **kw):
        super().__init__(**kw)
        self.label, self.w, self.fill_t = label, w, fill_t
    def sprite(self, ta, dur_el):
        p = ease_io(ta / self.fill_t)
        im = Image.new("RGBA", (self.w, 200), (0, 0, 0, 0))
        d = ImageDraw.Draw(im)
        d.text((0, 10), self.label, font=font("bold", 40), fill=WHITE + (255,))
        d.text((self.w, 10), f"{int(p * 100)}%", font=font("black", 40), fill=GREEN + (255,), anchor="ra")
        d.rounded_rectangle((0, 90, self.w - 1, 150), 30, fill=(255, 255, 255, 30))
        d.rounded_rectangle((0, 90, max(60, (self.w - 1) * p), 150), 30, fill=GREEN + (255,))
        return im

class Subscribe(El):
    anim = "pop"
    def static(self):
        im = rrect((560, 140), (220, 30, 40, 255), 70)
        d = ImageDraw.Draw(im)
        d.text((280, 70), "SUBSCRIBE", font=font("black", 58), fill=WHITE + (255,), anchor="mm")
        return im

class ChapterCard(El):
    anim = "none"
    def __init__(self, num, title, **kw):
        super().__init__(**kw)
        self.num, self.title = num, title
        self.a = text_sprite(num, "bold", 44, PINK, shadow=False)
        self.b = text_sprite(title, "black", 110, WHITE)
        digits = "".join(ch for ch in num if ch.isdigit())
        self.big = text_sprite(digits.zfill(2), "black", 620, (30, 26, 42), shadow=False) if digits else None
    def sprite(self, ta, dur_el):
        im = Image.new("RGBA", (W, H), (0, 0, 0, 255))
        p = ease(ta / 0.5)
        if self.big is not None:
            g = set_alpha(self.big, ease(ta / 0.8))
            im.alpha_composite(g, (W // 2 - g.width // 2 + int(40 * (1 - ease(ta / 1.2))), H // 2 - g.height // 2))
        line_w = int(700 * p)
        d = ImageDraw.Draw(im)
        d.line((W / 2 - line_w / 2, H / 2 + 10, W / 2 + line_w / 2, H / 2 + 10), fill=PINK + (255,), width=4)
        a = set_alpha(self.a, p)
        b = set_alpha(self.b, ease((ta - 0.2) / 0.5))
        im.alpha_composite(a, (W // 2 - a.width // 2, H // 2 - 90 - a.height // 2))
        im.alpha_composite(b, (W // 2 - b.width // 2, H // 2 + 95 - b.height // 2))
        return im
    def draw(self, frame, t, dur):
        t0, t1 = self.at * dur, self.until * dur
        if t < t0 or t > t1:
            return
        sp = self.sprite(t - t0, t1 - t0)
        fout = ease((t1 - t) / 0.35)
        frame.alpha_composite(set_alpha(sp, fout))

class Captions(El):
    """Word-by-word captions timed to the voice (Shorts style). words: [(start_s, end_s, text)] in scene time.
    Shows up to `group` words at a time; the word being spoken is yellow and pops."""
    anim = "none"
    def __init__(self, words, group=3, size=None, **kw):
        kw.setdefault("pos", (W // 2, int(H * (0.66 if H > W else 0.86))))
        super().__init__(**kw)
        self.words, self.group = words, group
        self.size = size or (110 if H > W else 64)
        self.chunks = [words[i:i + group] for i in range(0, len(words), group)]
        self._sp = {}
    def _line(self, chunk, hi):
        key = (id(chunk), hi)
        if key not in self._sp:
            parts = [text_sprite(w[2].upper(), "black", self.size, YELLOW if j == hi else WHITE, stroke=8,
                                 stroke_color=(0, 0, 0), shadow=True) for j, w in enumerate(chunk)]
            gap = int(self.size * 0.28)
            wd = sum(p.width for p in parts) + gap * (len(parts) - 1)
            ht = max(p.height for p in parts)
            im = Image.new("RGBA", (wd, ht))
            x = 0
            for p in parts:
                im.alpha_composite(p, (x, (ht - p.height) // 2)); x += p.width + gap
            if im.width > W - 80:
                r = (W - 80) / im.width
                im = im.resize((int(im.width * r), int(im.height * r)), Image.LANCZOS)
            self._sp[key] = im
        return self._sp[key]
    def draw(self, frame, t, dur):
        for chunk in self.chunks:
            if chunk[0][0] - 0.05 <= t <= chunk[-1][1] + 0.15:
                hi = max([j for j, w in enumerate(chunk) if w[0] <= t] or [0])
                sp = self._line(chunk, hi)
                k = ease((t - chunk[hi][0]) / 0.12)
                if k < 1:
                    s = 0.88 + 0.12 * k
                    sp = sp.resize((max(1, int(sp.width * s)), max(1, int(sp.height * s))), Image.BICUBIC)
                x, y = self.pos
                frame.alpha_composite(sp, (int(x - sp.width / 2), int(y - sp.height / 2)))
                return

# ---------- scene render ----------
class Scene:
    """tally: money that lands on the Ledger in this scene, [("in"|"out", amount, label, cue_or_at), ...].
    punch: change the picture at least every PUNCH_GAP s (default on for long videos)."""
    def __init__(self, els, accent=PINK, glitch=False, zoom=0.035, chapter=None, tally=(), punch=None):
        self.els, self.accent, self.glitch, self.zoom, self.chapter = els, accent, glitch, zoom, chapter
        self.tally = list(tally)
        self.punch = (W > H) if punch is None else punch

PUNCH_GAP = 4.5    # longest stretch with no visual change before the camera punches in
PUNCH_ZOOM = 1.07

def _is_bg(e):
    return type(e).__name__ == "Reel" or (type(e).__name__ == "Photo" and e.full)

def change_times(scene, dur):
    """Seconds at which something new appears on screen (elements, reel cuts)."""
    ts = {0.0}
    for e in scene.els:
        if type(e).__name__ in ("Captions", "Ledger"):
            continue
        ts.add(e.at * dur)
        if type(e).__name__ == "Reel":
            span = (e.until - e.at) * dur
            n = max(1, int(round(span / e.beat)))
            ts.update(e.at * dur + k * span / n for k in range(1, n))
    return sorted(t for t in ts if t < dur)

def punch_times(scene, dur):
    if not scene.punch:
        return []
    ts, out = change_times(scene, dur) + [dur], []
    for a, b in zip(ts, ts[1:]):
        if b - a > PUNCH_GAP:
            k = int((b - a) // 3.6)
            out += [a + (b - a) * j / (k + 1) for j in range(1, k + 1)]
    return out

def _punch_scale(t, punches):
    passed = [p for p in punches if p <= t]
    lvl = len(passed) % 2
    cur, prev = (PUNCH_ZOOM if lvl else 1.0), (1.0 if lvl else PUNCH_ZOOM)
    if not passed:
        return 1.0
    k = ease((t - passed[-1]) / 0.14)
    return prev + (cur - prev) * k

def _zoom_frame(fr, z):
    cw, ch = W / z, H / z
    box = ((W - cw) / 2, (H - ch) / 2, (W + cw) / 2, (H + ch) / 2)
    return fr.resize((W, H), Image.LANCZOS, box=box)

_bg_cache = {}
def render_scene(scene, dur, out_path, seed=0):
    if scene.accent not in _bg_cache:
        _bg_cache[scene.accent] = make_bg(scene.accent).convert("RGBA")
    bg = _bg_cache[scene.accent]
    vig = make_vignette()
    grain = make_grain(1, seed)[0]   # one static layer: per-frame noise eats bitrate and YouTube blurs it
    n = int(round(dur * FPS))
    proc = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                             "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "slow", "-crf", "16",
                             "-tune", "animation", "-profile:v", "high", "-pix_fmt", "yuv420p", "-r", str(FPS), out_path],
                            stdin=subprocess.PIPE)
    rng = random.Random(seed)
    punches = punch_times(scene, dur)
    for i in range(n):
        t = i / FPS
        # camera: slow push-in on the background only, so text and graphics stay pixel-sharp
        z = 1 + scene.zoom * (t / max(dur, 0.1))
        if z > 1.001:
            cw, ch = W / z, H / z
            fr = bg.crop((int((W - cw) / 2), int((H - ch) / 2), int((W + cw) / 2), int((H + ch) / 2))).resize((W, H), Image.BICUBIC)
        else:
            fr = bg.copy()
        bgs = [e for e in scene.els if _is_bg(e)]
        hud = [e for e in scene.els if type(e).__name__ in ("Ledger", "Captions")]
        fgs = [e for e in scene.els if not _is_bg(e) and e not in hud]
        z2 = _punch_scale(t, punches)
        for e in bgs:
            e.draw(fr, t, dur)
        if bgs and z2 > 1.001:          # punch the picture only, so text stays pixel-sharp
            fr = _zoom_frame(fr, z2)
        for e in fgs:
            e.draw(fr, t, dur)
        if not bgs and z2 > 1.001:      # no picture: punch the whole frame
            fr = _zoom_frame(fr, z2)
        for e in hud:                   # tracker and captions never move
            e.draw(fr, t, dur)
        fr.alpha_composite(grain)
        fr.alpha_composite(vig)
        arr = np.asarray(fr.convert("RGB")).copy()
        if scene.glitch and (i % 23 in (0, 1, 2) or rng.random() < 0.04):
            for _ in range(rng.randint(3, 7)):
                y0 = rng.randint(0, H - 80); hh = rng.randint(10, 80); sh = rng.randint(-60, 60)
                arr[y0:y0 + hh] = np.roll(arr[y0:y0 + hh], sh, axis=1)
            arr[..., 0] = np.roll(arr[..., 0], rng.randint(4, 14), axis=1)
        proc.stdin.write(arr.tobytes())
    proc.stdin.close()
    proc.wait()

# ---------- fast-cut reel (images + video clips) ----------
class _ClipReader:
    def __init__(self, path, start=0.0):
        self.p = subprocess.Popen(["ffmpeg", "-loglevel", "error", "-ss", f"{start:.3f}", "-i", path, "-f", "rawvideo",
                                   "-vf", f"scale={W}:{H}:force_original_aspect_ratio=increase:flags=lanczos,crop={W}:{H}",
                                   "-pix_fmt", "rgb24", "-r", str(FPS), "-"], stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)
        self.idx, self.last = -1, None
    def get(self, i):
        while self.idx < i:
            b = self.p.stdout.read(W * H * 3)
            if len(b) < W * H * 3:
                break
            self.last = b
            self.idx += 1
        return self.last
    def close(self):
        try:
            self.p.kill(); self.p.wait()
        except Exception:
            pass

_img_cache = {}
def _load_bg(path, zm, darken):
    k = (path, zm, darken)
    if k not in _img_cache:
        im = Image.open(path).convert("RGB")
        s = max(W / im.width, H / im.height) * zm
        im = im.resize((int(im.width * s) + 2, int(im.height * s) + 2), Image.LANCZOS)
        if darken:
            im = Image.blend(im, Image.new("RGB", im.size, (0, 0, 0)), darken)
        if len(_img_cache) > 24:
            _img_cache.clear()
        _img_cache[k] = im
    return _img_cache[k]

class Reel(El):
    """Full-screen background that hard-cuts between items every ~beat seconds.
    items: image paths, or ("clip", path, start_sec) tuples for video."""
    anim = "none"
    def __init__(self, items, beat=2.8, darken=0.55, seed=0, flash=True, **kw):
        super().__init__(**kw)
        self.items, self.beat, self.darken, self.flash = items, beat, darken, flash
        self.rng = random.Random(seed)
        self.moves = [self.rng.choice(["in", "out", "left", "right", "up"]) for _ in range(64)]
        self.cur_k, self.reader = None, None
    def draw(self, frame, t, dur):
        t0, t1 = self.at * dur, self.until * dur
        if t < t0 or t > t1:
            return
        ta, span = t - t0, t1 - t0
        n = max(1, int(round(span / self.beat)))
        bl = span / n
        k = min(n - 1, int(ta // bl))
        tb = ta - k * bl
        p = min(1.0, tb / bl)
        item = self.items[k % len(self.items)]
        if k != self.cur_k:
            if self.reader:
                self.reader.close(); self.reader = None
            self.cur_k = k
        if isinstance(item, tuple):
            _, path, st = item
            if self.reader is None:
                self.reader = _ClipReader(path, st)
            b = self.reader.get(int(tb * FPS))
            if b is None:
                return
            arr = np.frombuffer(b, np.uint8).reshape(H, W, 3).astype(np.float32)
            arr *= (1 - self.darken * 0.7)
            im = Image.fromarray(arr.astype(np.uint8), "RGB")
            z = 1.0 + 0.06 * p
            cw, ch = W / z, H / z
            im = im.crop((int((W - cw) / 2), int((H - ch) / 2), int((W + cw) / 2), int((H + ch) / 2))).resize((W, H), Image.BICUBIC)
        else:
            mv = self.moves[k % len(self.moves)]
            zm = 1.16
            img = _load_bg(item, zm, self.darken)
            e = ease_io(p)
            if mv == "in":
                z = 1.0 + 0.14 * e
            elif mv == "out":
                z = 1.14 - 0.14 * e
            else:
                z = 1.12
            # visible window in source pixels: the frame covers W*zm px wide at z=1
            vw = int(W * zm / z)
            vh = int(vw * H / W)
            vh = min(vh, img.height); vw = int(vh * W / H)
            ox, oy = (img.width - vw) / 2, (img.height - vh) / 2
            if mv == "left":
                ox = (img.width - vw) * (0.15 + 0.7 * e)
            elif mv == "right":
                ox = (img.width - vw) * (0.85 - 0.7 * e)
            elif mv == "up":
                oy = (img.height - vh) * (0.8 - 0.6 * e)
            im = img.crop((int(ox), int(oy), int(ox) + vw, int(oy) + vh)).resize((W, H), Image.BICUBIC)
        # fade in only at the reel's very start; flash on internal cuts
        if ta < 0.25 and k == 0 and self.at > 0:
            im = Image.blend(Image.new("RGB", (W, H), (0, 0, 0)), im, ease(ta / 0.25))
        elif self.flash and k > 0 and tb < 2.5 / FPS:
            im = Image.blend(im, Image.new("RGB", (W, H), (255, 255, 255)), 0.35 if tb < 1.0 / FPS else 0.15)
        frame.paste(im.convert("RGBA"), (0, 0))

# ---------- The Else signature elements ----------
MONEY = GREEN

def money(v, signed=False):
    """$1.50, $40M, $5.9B, $1.2T: how the channel writes money on screen."""
    a = abs(v)
    if a >= 1e12:
        t = f"{a / 1e12:.1f}T"
    elif a >= 1e9:
        t = f"{a / 1e9:.1f}B" if a < 1e11 else f"{a / 1e9:.0f}B"
    elif a >= 1e6:
        t = f"{a / 1e6:.0f}M"
    elif a >= 1e3:
        t = f"{a / 1e3:.0f}K"
    else:
        t = f"{a:,.2f}" if a >= 0.005 else "0"
    t = t.replace(".0B", "B").replace(".0T", "T")
    sign = ("-" if v < 0 else "+") if signed else ("-" if v < 0 else "")
    return f"{sign}${t}"


class Ledger(El):
    """The money tracker: a corner ledger of money IN and OUT in the story so far, on every scene.
    The build adds it: totals carried from earlier scenes, this scene's tally entries land at their cue."""
    anim = "none"
    PW, PH = 380, 150

    def __init__(self, title, before, entries, fade=False, **kw):
        kw.setdefault("pos", (W - 36 - self.PW // 2, 30 + self.PH // 2))
        super().__init__(**kw)
        self.title, self.before, self.entries, self.fade = title, before, entries, fade   # entries: [(at, side, amount, label)]
        self._cache = {}

    def _values(self, t, dur):
        v = dict(self.before)
        last = None
        for at, side, amt, lab in self.entries:
            te = at * dur
            if t >= te:
                p = ease_io((t - te) / 1.3)
                v[side] = v.get(side, 0) + amt * p
                last = (te, side, amt, lab)
        return v, last

    def _panel(self, vin, vout, flash):
        key = (money(vin), money(vout), flash)
        if key in self._cache:
            return self._cache[key]
        w, h = self.PW, self.PH
        im = Image.new("RGBA", (w + 30, h + 30), (0, 0, 0, 0))
        sh = Image.new("RGBA", im.size, (0, 0, 0, 0))
        ImageDraw.Draw(sh).rounded_rectangle((15, 21, w + 15, h + 21), 22, fill=(0, 0, 0, 150))
        im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(9)))
        d = ImageDraw.Draw(im)
        border = {"in": MONEY, "out": RED}.get(flash, (70, 64, 90))
        d.rounded_rectangle((15, 15, w + 15, h + 15), 22, fill=(18, 16, 26, 232), outline=border + (255,), width=3)
        d.ellipse((38, 38, 52, 52), fill=MONEY + (255,))
        d.text((64, 45), self.title, font=font("bold", 26), fill=GRAY + (255,), anchor="lm")
        for i, (lab, val, col) in enumerate((("IN", vin, MONEY), ("OUT", vout, RED))):
            y = 98 + i * 44
            d.text((40, y), lab, font=font("bold", 28), fill=col + (255,), anchor="lm")
            d.text((w - 8, y), money(val), font=font("black", 44), fill=WHITE + (255,), anchor="rm")
        self._cache[key] = im
        return im

    def draw(self, frame, t, dur):
        t0 = self.at * dur
        if t < t0:
            return
        v, last = self._values(t, dur)
        flash = last[1] if last and t - last[0] < 1.6 else None
        sp = self._panel(v.get("in", 0), v.get("out", 0), flash)
        if self.fade or self.at > 0:
            sp = set_alpha(sp, ease((t - t0) / 0.4))
        x, y = self.pos
        frame.alpha_composite(sp, (int(x - sp.width / 2), int(y - sp.height / 2)))
        if last and t - last[0] < 3.2:      # the "+$5.9B membership fees" pill under the panel
            te, side, amt, lab = last
            k = ease((t - te) / 0.35) * ease((last[0] + 3.2 - t) / 0.3)
            col = MONEY if side == "in" else RED
            key = ("pill", side, amt, lab)
            if key not in self._cache:
                txt = f"{money(amt if side == 'in' else -amt, True)}  {lab}"
                f = font("black", 34)
                pw = int(f.getlength(txt)) + 50
                pill = rrect((pw, 62), col + (255,), 31)
                ImageDraw.Draw(pill).text((pw / 2, 31), txt, font=f, fill=DARK + (255,), anchor="mm")
                self._cache[key] = pill
            pill = set_alpha(self._cache[key], k)
            px = int(W - 36 - pill.width)
            py = int(y + sp.height / 2 + 4 - (1 - k) * 20)
            frame.alpha_composite(pill, (px, py))


def _bezier(a, b, bend, n=48):
    (x0, y0), (x2, y2) = a, b
    dx, dy = x2 - x0, y2 - y0
    cx, cy = (x0 + x2) / 2 - dy * bend, (y0 + y2) / 2 + dx * bend
    return [((1 - u) ** 2 * x0 + 2 * (1 - u) * u * cx + u * u * x2, (1 - u) ** 2 * y0 + 2 * (1 - u) * u * cy + u * u * y2)
            for u in (i / (n - 1) for i in range(n))]


class Flow(El):
    """Signature money-flow diagram: boxes joined by curved arrows, with $ coins streaming along them.
    nodes: {key: (label, sub, (fx, fy))}, fx/fy 0..1 inside the w x h box.
    links: [(src, dst, label, weight)], weight 1..3 = arrow thickness and coin density; they draw one by one
    every `step` s (or at their own cue: a 5th item, the share of the scene)."""
    anim = "none"

    def __init__(self, nodes, links, w=1700, h=720, step=1.0, color=MONEY, bend=0.18, **kw):
        super().__init__(**kw)
        self.nodes, self.links, self.w, self.h, self.step, self.color, self.bend = nodes, links, w, h, step, color, bend
        self._boxes, self._paths = None, None
        rr = 15
        c = Image.new("RGBA", (2 * rr + 4, 2 * rr + 4), (0, 0, 0, 0))
        dc = ImageDraw.Draw(c)
        dc.ellipse((2, 2, 2 * rr + 2, 2 * rr + 2), fill=(255, 214, 10, 255), outline=(170, 120, 0, 255), width=2)
        dc.text((rr + 2, rr + 2), "$", font=font("black", 22), fill=(90, 60, 0, 255), anchor="mm")
        self.coin = c

    def _layout(self):
        self._boxes = {}
        for k, (lab, sub, (fx, fy)) in self.nodes.items():
            ft, fs = font("black", 44), font("semi", 28)
            bw = int(max(ft.getlength(lab), fs.getlength(sub) if sub else 0)) + 70
            bw = max(bw, 260)
            bh = 104 if sub else 84
            im = rrect((bw, bh), CARD + (245,), 20, border=(90, 82, 115, 255), bw=3)
            d = ImageDraw.Draw(im)
            d.text((bw / 2, 44 if sub else bh / 2), lab, font=ft, fill=WHITE + (255,), anchor="mm")
            if sub:
                d.text((bw / 2, 80), sub, font=fs, fill=GRAY + (255,), anchor="mm")
            cx = 20 + bw / 2 + fx * (self.w - 40 - bw)      # boxes stay inside the diagram
            cy = 20 + bh / 2 + fy * (self.h - 40 - bh)
            self._boxes[k] = (cx, cy, bw, bh, im)
        self._paths = []
        for ln in self.links:
            a, b = self._boxes[ln[0]], self._boxes[ln[1]]
            pa, pb = self._edge(a, b), self._edge(b, a)
            self._paths.append(_bezier(pa, pb, self.bend if ln[0] < ln[1] or True else -self.bend))

    @staticmethod
    def _edge(a, b):
        (ax, ay, aw, ah, _), (bx, by, _, _, _) = a, b
        dx, dy = bx - ax, by - ay
        if dx == dy == 0:
            return ax, ay
        k = min((aw / 2 + 14) / abs(dx) if dx else 1e9, (ah / 2 + 14) / abs(dy) if dy else 1e9)
        return ax + dx * k, ay + dy * k

    def _times(self, dur_el):
        out = []
        for i, ln in enumerate(self.links):
            out.append(ln[4] * dur_el if len(ln) > 4 else 0.5 + i * self.step)
        return out

    def sprite(self, ta, dur_el):
        if self._boxes is None:
            self._layout()
        im = Image.new("RGBA", (self.w, self.h), (0, 0, 0, 0))
        d = ImageDraw.Draw(im)
        times = self._times(dur_el)
        shown = {}
        for i, ln in enumerate(self.links):
            shown.setdefault(ln[0], times[i] - 0.4)
            shown[ln[0]] = min(shown[ln[0]], times[i] - 0.4)
        first = min(times) if times else 0
        for i, ln in enumerate(self.links):      # a box the money flows into appears when its arrow lands
            if ln[1] not in shown:
                shown[ln[1]] = 1e9
        for k in self.nodes:
            shown.setdefault(k, first)
        labels = []
        for i, ln in enumerate(self.links):
            src, dst, lab, wt = ln[:4]
            p = ease((ta - times[i]) / 0.7)
            if p <= 0:
                continue
            pts = self._paths[i]
            k = max(2, int(len(pts) * p))
            seg = pts[:k]
            col = self.color
            d.line(seg, fill=col + (60,), width=int(14 + 8 * wt), joint="curve")
            d.line(seg, fill=col + (235,), width=int(5 + 3 * wt), joint="curve")
            if p >= 0.98:
                (x1, y1), (x2, y2) = pts[-4], pts[-1]
                ang = math.atan2(y2 - y1, x2 - x1)
                L, Wd = 30 + 4 * wt, 18 + 3 * wt
                tip = (x2, y2)
                l = (x2 - L * math.cos(ang) + Wd * math.sin(ang), y2 - L * math.sin(ang) - Wd * math.cos(ang))
                r = (x2 - L * math.cos(ang) - Wd * math.sin(ang), y2 - L * math.sin(ang) + Wd * math.cos(ang))
                d.polygon([tip, l, r], fill=col + (255,))
                n = 2 + 2 * int(wt)
                for j in range(n):
                    u = ((ta - times[i]) * 0.42 + j / n) % 1.0
                    x, y = pts[int(u * (len(pts) - 1))]
                    im.alpha_composite(self.coin, (int(x - self.coin.width / 2), int(y - self.coin.height / 2)))
            if lab and p > 0.45:
                mx, my = pts[len(pts) // 2]
                labels.append((mx, my, lab, ease((p - 0.45) / 0.4)))
        for i, ln in enumerate(self.links):
            if ta >= times[i] + 0.55:
                shown[ln[1]] = min(shown.get(ln[1], 1e9), times[i] + 0.55)
        for k, (cx, cy, bw, bh, box) in self._boxes.items():
            t0 = shown.get(k, 1e9)
            if ta < t0:
                continue
            a = ease((ta - t0) / 0.35)
            s = 0.85 + 0.15 * a
            b = box if s > 0.995 else box.resize((int(bw * s), int(bh * s)), Image.BILINEAR)
            im.alpha_composite(set_alpha(b, a), (int(cx - b.width / 2), int(cy - b.height / 2)))
        for mx, my, lab, a in labels:
            f = font("black", 40)
            pw = int(f.getlength(lab)) + 44
            pill = rrect((pw, 60), (12, 40, 26, 240), 30, border=self.color + (255,), bw=3)
            ImageDraw.Draw(pill).text((pw / 2, 30), lab, font=f, fill=self.color + (255,), anchor="mm")
            im.alpha_composite(set_alpha(pill, a), (int(mx - pw / 2), int(my - 30)))
        return im


class Line(El):
    """Self-drawing line chart; the value tag rides the tip and counts as it climbs.
    series: [(name, colour, [v0, v1, ...])], xlabels: one per point; fmt: callable or format string."""
    anim = "none"

    def __init__(self, series, xlabels, fmt=money, w=1500, h=640, draw_t=2.4, ymin=0, ymax=None, **kw):
        super().__init__(**kw)
        self.series, self.xlabels, self.w, self.h, self.draw_t = series, xlabels, w, h, draw_t
        self.fmt = fmt if callable(fmt) else fmt.format
        self.ymin = ymin
        self.ymax = ymax or max(max(v) for _, _, v in series) * 1.18

    def sprite(self, ta, dur_el):
        w, h = self.w, self.h
        L, R, T, B = 40, 240, 30, 90
        im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        d = ImageDraw.Draw(im)
        n = len(self.xlabels)
        X = lambda i: L + (w - L - R) * i / max(1, n - 1)
        Y = lambda v: T + (h - T - B) * (1 - (v - self.ymin) / (self.ymax - self.ymin))
        ga = int(255 * ease(ta / 0.4))
        for g in range(1, 4):
            y = T + (h - T - B) * g / 4
            d.line((L, y, w - R, y), fill=(255, 255, 255, int(ga * 0.08)), width=2)
        d.line((L, h - B, w - R, h - B), fill=(255, 255, 255, int(ga * 0.5)), width=3)
        for i, xl in enumerate(self.xlabels):
            d.text((X(i), h - B + 44), xl, font=font("bold", 34), fill=GRAY + (ga,), anchor="mm")
        p = ease_io((ta - 0.3) / self.draw_t)
        for si, (name, col, vals) in enumerate(self.series):
            f = p * (n - 1)
            k = int(f)
            pts = [(X(i), Y(vals[i])) for i in range(min(k + 1, n))]
            if k < n - 1:
                u = f - k
                v = vals[k] + (vals[k + 1] - vals[k]) * u
                pts.append((X(k + u), Y(v)))
            else:
                v = vals[-1]
            if p <= 0:
                continue
            if len(pts) > 1:
                d.line(pts, fill=col + (55,), width=22, joint="curve")
                d.line(pts, fill=col + (255,), width=8, joint="curve")
            for i in range(min(k + 1, n)):
                x, y = X(i), Y(vals[i])
                d.ellipse((x - 9, y - 9, x + 9, y + 9), fill=col + (255,))
            x, y = pts[-1]
            d.ellipse((x - 16, y - 16, x + 16, y + 16), fill=WHITE + (255,), outline=col + (255,), width=5)
            tag = self.fmt(v)
            d.text((x + 30, y), tag, font=font("black", 54), fill=col + (255,), anchor="lm")
            if p >= 1 and name:
                d.text((x + 30, y + 46), name, font=font("semi", 28), fill=GRAY + (255,), anchor="lm")
        return im
