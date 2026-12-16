"""Split public/logo.png into the three ribbons used by the intro animation.

Run from the repository root after replacing public/logo.png (needs Pillow, numpy, scipy):
    python3 tools/split-logo.py

The artwork has thin white edges between its shapes. The script finds each separate blue shape,
then groups the shapes into three ribbons, each ending in one arrow. The name in the centre and
the soft shadow are left out; they appear when the complete logo fades in over the ribbons.
White is made transparent so the ribbons can pass over each other while they move.
"""
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

SRC = "public/logo.png"
SCALE = 4          # shapes are traced on an enlarged copy for cleaner edges
THRESHOLD = 185    # darker than this counts as part of a shape
# One point inside each shape, as fractions of the image (x, y), grouped by ribbon.
RIBBONS = {
    "logo-piece-1.png": [(0.21, 0.41), (0.28, 0.73)],                              # left band and up arrow, lower-left band
    "logo-piece-2.png": [(0.31, 0.23), (0.66, 0.22), (0.70, 0.38), (0.84, 0.50)],  # top fold, top band, down arrow, right fold
    "logo-piece-3.png": [(0.85, 0.67), (0.60, 0.72), (0.53, 0.89)],                # lower-right band, left arrow, bottom fold
}

im = Image.open(SRC).convert("RGB")
w, h = im.size
big = np.asarray(im.resize((w * SCALE, h * SCALE), Image.LANCZOS)).astype(int)
labels, _ = ndi.label(big.min(axis=2) < THRESHOLD)

group = np.zeros(labels.shape, dtype=np.uint8)
for index, points in enumerate(RIBBONS.values(), start=1):
    for fx, fy in points:
        label = labels[int(fy * h * SCALE), int(fx * w * SCALE)]
        if label == 0:
            raise SystemExit(f"No shape found at {fx}, {fy}; adjust RIBBONS for this artwork")
        group[labels == label] = index

# Give each shape its soft edge: nearby light pixels join the closest ribbon.
distance, (near_y, near_x) = ndi.distance_transform_edt(group == 0, return_indices=True)
nearest = group[near_y, near_x]
grown = np.where(distance <= 1.6 * SCALE, nearest, 0)

rgb = np.asarray(im).astype(np.float64)
alpha = 1.0 - rgb.min(axis=2) / 255.0
safe = np.where(alpha > 0, alpha, 1.0)[..., None]
colour = np.clip((rgb - (1.0 - alpha[..., None]) * 255.0) / safe, 0, 255)

for index, name in enumerate(RIBBONS, start=1):
    share = (grown == index).reshape(h, SCALE, w, SCALE).mean(axis=(1, 3))
    out = np.dstack([colour, alpha * share * 255]).round().astype(np.uint8)
    Image.fromarray(out, "RGBA").save(f"public/{name}")
    print(name, "covers", round(float(share.mean()) * 100, 1), "% of the image")
