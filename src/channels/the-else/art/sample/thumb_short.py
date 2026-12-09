"""Four Inks thumbnails (ART_STYLE §6) for the Costco Short: 1080x1920 cover and 1280x720 feed image.

  python src/channels/the-else/art/sample/thumb_short.py <out_dir>

Drawn at 2x and downsized. Reuses the Short's engraved banknote (short.py), minus its own "$1.50",
so the giant money-green number owns the price.
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import short as S
from short import *
from PIL import Image, ImageDraw, ImageFilter

def bill_img():
    # bill without its engraved "$1.50" (big_t0 far ahead) so the giant green number owns the price
    return draw_bill(BILL1, OVAL1, BIG150, 20.0, 0.0, 99.0, None)

def desk(w, h):
    bg = noise_bg((22, 40, 32), (w, h), 5, 3, 1.1)
    # soft light pool behind the bill
    g = Image.new("L", (w, h), 0); ImageDraw.Draw(g).ellipse([w * 0.1, h * 0.05, w * 0.9, h * 0.8], fill=90)
    g = g.filter(ImageFilter.GaussianBlur(min(w, h) // 5))
    return Image.composite(Image.new("RGB", (w, h), (60, 96, 74)), bg, g)

def place_bill(base, b, cx, cy, scale, rot):
    b = b.resize((int(b.size[0] * scale), int(b.size[1] * scale)), Image.LANCZOS).rotate(rot, expand=True, resample=Image.BICUBIC)
    sh = Image.new("RGBA", b.size, (0, 0, 0, 0)); sh.putalpha(b.getchannel("A").point(lambda v: v * 0.6))
    sh = sh.filter(ImageFilter.GaussianBlur(28))
    base.alpha_composite(sh, (int(cx - b.size[0] / 2 + 30), int(cy - b.size[1] / 2 + 40)))
    base.alpha_composite(b, (int(cx - b.size[0] / 2), int(cy - b.size[1] / 2)))

def big_text(base, xy, txt, size, fill, stroke, anchor="mm", rot=0):
    f = F(INTER, size)
    layer = Image.new("RGBA", base.size, (0, 0, 0, 0)); d = ImageDraw.Draw(layer)
    # drop shadow
    d.text((xy[0] + size * 0.04, xy[1] + size * 0.06), txt, font=f, fill=(0, 0, 0, 170), anchor=anchor, stroke_width=stroke, stroke_fill=(0, 0, 0, 170))
    layer = layer.filter(ImageFilter.GaussianBlur(size * 0.03)); d = ImageDraw.Draw(layer)
    d.text(xy, txt, font=f, fill=fill, anchor=anchor, stroke_width=stroke, stroke_fill=N.INKC)
    if rot: layer = layer.rotate(rot, center=xy, resample=Image.BICUBIC)
    base.alpha_composite(layer)

def stamp(base, txt, cx, cy, size, rot, color=E.SER):
    st = stamp_img(txt, color, size, rot)
    base.alpha_composite(st, (int(cx - st.size[0] / 2), int(cy - st.size[1] / 2)))

def vertical():
    W2, H2 = 2160, 3840
    base = desk(W2, H2).convert("RGBA")
    place_bill(base, bill_img(), W2 * 0.5, H2 * 0.55, 1.45, -6)
    big_text(base, (W2 / 2, H2 * 0.115), "$1.50", 600, N.GRN, 28, rot=4)
    stamp(base, "SINCE 1985", W2 * 0.5, H2 * 0.352, 200, -8)
    big_text(base, (W2 / 2, H2 * 0.775), "WHY?", 420, N.PAPER, 24, rot=-3)
    return base.convert("RGB").resize((1080, 1920), Image.LANCZOS)

def landscape():
    W2, H2 = 2560, 1440
    base = desk(W2, H2).convert("RGBA")
    place_bill(base, bill_img(), W2 * 0.76, H2 * 0.5, 0.72, -7)
    big_text(base, (W2 * 0.31, H2 * 0.42), "$1.50", 560, N.GRN, 26, rot=4)
    stamp(base, "SINCE 1985", W2 * 0.31, H2 * 0.80, 180, -5)
    return base.convert("RGB").resize((1280, 720), Image.LANCZOS)

if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else "/tmp/s2"
    vertical().save(f"{out}/thumbnail-vertical.png", optimize=True)
    landscape().save(f"{out}/thumbnail-1280x720.png", optimize=True)
