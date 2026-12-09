"""3D camera for the Four Inks style: renders a flat world image through a tilted, rotated, zoomed camera.

  from cam import camera; frame = camera(world, cx, cy, zoom, rz, rx, ry)
"""
import math, numpy as np
from PIL import Image
W, H = 1920, 1080

def _project(X, Y, cx, cy, zoom, rz, rx, ry, f=1500.0):
    x, y = (X - cx) * zoom, (Y - cy) * zoom
    c, s = math.cos(rz), math.sin(rz)
    x, y = x * c - y * s, x * s + y * c
    # tilt around x axis (top goes away)
    z = -y * math.sin(rx); y = y * math.cos(rx)
    # around y axis
    x2 = x * math.cos(ry) + z * math.sin(ry); z2 = -x * math.sin(ry) + z * math.cos(ry)
    k = f / (f + z2)
    return W / 2 + x2 * k, H / 2 + y * k

def _coeffs(src, dst):
    """PIL PERSPECTIVE coeffs mapping output pts(src) -> input pts(dst)"""
    A, B = [], []
    for (x, y), (u, v) in zip(src, dst):
        A.append([x, y, 1, 0, 0, 0, -u * x, -u * y]); B.append(u)
        A.append([0, 0, 0, x, y, 1, -v * x, -v * y]); B.append(v)
    return np.linalg.solve(np.array(A, float), np.array(B, float)).tolist()

def camera(world, cx, cy, zoom=1.0, rz=0.0, rx=0.0, ry=0.0, fill=(0, 0, 0)):
    """render a flat world image through a 3D camera. angles in degrees."""
    rz, rx, ry = math.radians(rz), math.radians(rx), math.radians(ry)
    d = 300 / zoom
    wp = [(cx - d, cy - d), (cx + d, cy - d), (cx + d, cy + d), (cx - d, cy + d)]
    sp = [_project(X, Y, cx, cy, zoom, rz, rx, ry) for X, Y in wp]
    co = _coeffs(sp, wp)
    return world.transform((W, H), Image.PERSPECTIVE, co, Image.BILINEAR, fillcolor=fill)

def lerp(a, b, k): return a + (b - a) * k
def lerp_cam(c0, c1, k): return tuple(lerp(a, b, k) for a, b in zip(c0, c1))
