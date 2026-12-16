"""Split public/logo.png into the three arrow pieces used by the intro animation.

Run from the repository root after replacing public/logo.png:
    python3 tools/split-logo.py
Each piece is one third of the hexagon, cut around the centre so that it holds one arrow.
White is made transparent so the pieces can pass over each other while they move.
"""
import math
import numpy as np
from PIL import Image

SRC = "public/logo.png"
# Angles are measured clockwise from straight up. Each sector holds one arrow.
SECTORS = {"logo-piece-1.png": (14, 131), "logo-piece-2.png": (131, 266), "logo-piece-3.png": (266, 374)}
# The name in the centre is left out of the pieces; it fades in once they have met.
NAME_BOX = (0.24, 0.435, 0.79, 0.555)  # left, top, right, bottom as fractions

im = Image.open(SRC).convert("RGB")
w, h = im.size
rgb = np.asarray(im).astype(np.float64)
alpha = 1.0 - rgb.min(axis=2) / 255.0
safe = np.where(alpha > 0, alpha, 1.0)[..., None]
colour = np.clip((rgb - (1.0 - alpha[..., None]) * 255.0) / safe, 0, 255)

ys, xs = np.mgrid[0:h, 0:w]
angle = (np.degrees(np.arctan2(xs - (w - 1) / 2, -(ys - (h - 1) / 2))) + 360) % 360
in_name = (xs >= NAME_BOX[0] * w) & (xs <= NAME_BOX[2] * w) & (ys >= NAME_BOX[1] * h) & (ys <= NAME_BOX[3] * h)

for name, (start, end) in SECTORS.items():
    a = np.where(angle < start, angle + 360, angle) if end > 360 else angle
    keep = (a >= start) & (a < end) & ~in_name
    out = np.dstack([colour, np.where(keep, alpha, 0) * 255]).round().astype(np.uint8)
    Image.fromarray(out, "RGBA").save(f"public/{name}")
    print(name, int(keep.sum()), "pixels")
