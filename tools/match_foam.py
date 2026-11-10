#!/usr/bin/env python3
"""Match one drink layer's colour to a reference photo's same layer.

Tone-by-tone: hue gets the median shift, saturation and brightness are
quantile-matched, so highlights match highlights and shadows match shadows.
Only touches masked pixels inside the cup outline (feathered edges).
Usage: python3 -I tools/match_foam.py <recipe.json>
"""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

r = json.loads(Path(sys.argv[1]).read_text()); base = Path(sys.argv[1]).parent

def load(p):
    im = Image.open(base / p).convert('RGB')
    a = np.asarray(im.convert('HSV')).astype(float)
    return im, a[..., 0] * 360 / 255, a[..., 1] / 255, a[..., 2] / 255

def mask(size, poly, h, s, hue, sat_min, ys, feather):
    W, H = size
    cup = Image.new('L', size, 0); ImageDraw.Draw(cup).polygon([tuple(p) for p in poly], fill=255)
    yy = np.arange(H)[:, None] * np.ones((1, W))
    m = (np.asarray(cup) > 0) & (h >= hue[0]) & (h <= hue[1]) & (s >= sat_min) & (yy >= ys[0]) & (yy <= ys[1])
    soft = np.asarray(Image.fromarray(m.astype(np.uint8) * 255).filter(ImageFilter.GaussianBlur(feather))) / 255
    return m, soft

im, h, s, v = load(r['in'])
_, rh, rs, rv = load(r['ref']['file'])
rm, _ = mask(Image.open(base / r['ref']['file']).size, r['ref']['cup'], rh, rs, r['hue'], r['sat_min'], r['ref']['y'], 1)

for layer in r['layers']:
    m, soft = mask(im.size, r['cup'], h, s, layer['hue'], layer.get('sat_min', 0), layer['y'], layer.get('feather', 4))
    if layer.get('match_ref'):
        q = np.linspace(0, 1, 101)
        def qmap(src, ref):  # quantile mapping src->ref
            return np.interp(src, np.quantile(src[m], q), np.quantile(ref[rm], q))
        nh = h + (np.median(rh[rm]) - np.median(h[m]))
        ns, nv = qmap(s, rs), qmap(v, rv)
    else:
        nh = h + layer.get('hue_shift', 0)
        ns = s + (layer.get('sat_target', 0) - s) * layer.get('sat_pull', 0) if 'sat_target' in layer else s
        nv = np.clip(v * layer.get('val_mul', 1), 0, 1)
    k = soft * layer.get('strength', 1)
    h, s, v = h + (nh - h) * k, s + (ns - s) * k, v + (nv - v) * k
    print(f"{layer['name']}: {int(m.sum())} px")

out = np.stack([(h % 360) / 360 * 255, np.clip(s, 0, 1) * 255, np.clip(v, 0, 1) * 255], -1).round().astype(np.uint8)
Image.fromarray(out, 'HSV').convert('RGB').save(base / r['out'], quality=96)
print('->', r['out'])
