#!/usr/bin/env python3
"""Colour-correct parts of a drink photo without redrawing anything.

Only pixels inside the cup outline AND inside a colour range are touched, with
feathered masks so there are no seams. Shape, logo, ice, props stay identical.
Usage: python3 -I tools/recolor.py <recipe.json>
recipe: { "in": "...", "out": "...", "cup": [[x,y],...],
          "regions": [ { "name","hue":[lo,hi],"sat_min","y":[top,bottom],
                         "hue_shift","sat_mul","sat_target","val_mul","val_add","strength" } ] }
"""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

r = json.loads(Path(sys.argv[1]).read_text()); base = Path(sys.argv[1]).parent
img = Image.open(base / r['in']).convert('RGB'); W, H = img.size
hsv = np.asarray(img.convert('HSV')).astype(float)  # PIL HSV: 0..255 each
h, s, v = hsv[..., 0] * 360 / 255, hsv[..., 1] / 255, hsv[..., 2] / 255

cup = Image.new('L', (W, H), 0); ImageDraw.Draw(cup).polygon([tuple(p) for p in r['cup']], fill=255)
cup = np.asarray(cup.filter(ImageFilter.GaussianBlur(3))) / 255
yy = np.arange(H)[:, None] * np.ones((1, W))

for g in r['regions']:
    lo, hi = g['hue']
    m = ((h >= lo) & (h <= hi) & (s >= g.get('sat_min', 0)) & (yy >= g['y'][0]) & (yy <= g['y'][1])).astype(np.uint8) * 255
    m = np.asarray(Image.fromarray(m).filter(ImageFilter.GaussianBlur(g.get('feather', 4)))) / 255 * cup * g.get('strength', 1)
    nh = (h + g.get('hue_shift', 0)) % 360
    ns = s * g.get('sat_mul', 1)
    if 'sat_target' in g: ns = ns + (g['sat_target'] - ns) * g.get('sat_pull', .6)
    nv = np.clip(v * g.get('val_mul', 1) + g.get('val_add', 0), 0, 1)
    ns = np.clip(ns, 0, 1)
    h, s, v = h + (nh - h) * m if not g.get('hue_shift') else np.where(m > 0, (h + g['hue_shift'] * m) % 360, h), s + (ns - s) * m, v + (nv - v) * m
    print(f"{g['name']}: {int((m > .5).sum())} px adjusted")

out = np.stack([h / 360 * 255, s * 255, v * 255], -1).round().clip(0, 255).astype(np.uint8)
Image.fromarray(out, 'HSV').convert('RGB').save(base / r['out'], quality=96)
print('->', r['out'])
