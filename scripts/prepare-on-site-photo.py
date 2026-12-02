#!/usr/bin/env python3
"""Prepare a photo for a /tours 'Everything Is On Site' tile.

    python3 scripts/prepare-on-site-photo.py <tile 1-8> <input photo> <short-name> [x0 y0 x1 y1]

Tiles (same order as copy.home.onSite in itCopy.js):
  1 hotel  2 restaurant & cafe  3 IPL trials ground  4 pitches  5 turf nets
  6 gym & recovery  7 Royals change room  8 Royals museum
Every tile photo is cropped to exactly 4:5 and saved at 800x1000 WebP, so all
tiles match whatever photo is sent. The optional x0 y0 x1 y1 (fractions 0-1)
first cut out the part of the photo to use, e.g. just the building.
Output: src/assets/india-tour-2026/on-site/<tile>-<short-name>.webp
(any older photo for the same tile is replaced).
"""
import glob
import os
import sys

from PIL import Image, ImageOps

W, H = 800, 1000
tile, src, name = int(sys.argv[1]), sys.argv[2], sys.argv[3]
assert 1 <= tile <= 8, 'tile must be 1-8'
out_dir = os.path.join(os.path.dirname(__file__), '..', 'src', 'assets', 'india-tour-2026', 'on-site')
os.makedirs(out_dir, exist_ok=True)
for old in glob.glob(os.path.join(out_dir, f'{tile}-*')):
    os.remove(old)

im = ImageOps.exif_transpose(Image.open(src)).convert('RGB')
if len(sys.argv) >= 8:
    x0, y0, x1, y1 = (float(v) for v in sys.argv[4:8])
    w, h = im.size
    im = im.crop((int(x0 * w), int(y0 * h), int(x1 * w), int(y1 * h)))
im = ImageOps.fit(im, (W, H), method=Image.LANCZOS, centering=(0.5, 0.5))
out = os.path.join(out_dir, f'{tile}-{name}.webp')
im.save(out, 'WEBP', quality=80, method=6)
print(f'tile {tile}: {os.path.basename(out)} {im.size} {os.path.getsize(out) // 1024} KB')
