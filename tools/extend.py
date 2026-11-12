#!/usr/bin/env python3
"""Extend the studio backdrop of aligned photos so a poster can use the ORIGINAL photo full-bleed.

Why: fading a photo's edges into a flat colour leaves a lighter "frame" around the cup (the studio light is
brighter near the cup). Instead we keep the real photo edge to edge and continue the plain wall/floor
outward: each edge row/column is repeated outward, heavily blurred along the extension and given a
little grain, so it reads as more of the same seamless backdrop.

Reads  assets/aligned/<name>.jpg + <name>_cup.png + <name>.json  (from align.py + cutout.py)
Writes assets/bleed/<name>.jpg, <name>_cup.png, <name>.json      (same cup, shifted bbox, bleed: true)
Usage: python3 -I tools/extend.py assets/cup-shape.json [--top 0.7 --bottom 0.35 --sides 0.35]
"""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

cfg_path = Path(sys.argv[1]); cfg = json.loads(cfg_path.read_text()); root = cfg_path.parent
def arg(name, default):
    return float(sys.argv[sys.argv.index(f'--{name}') + 1]) if f'--{name}' in sys.argv else default
T, B, S = arg('top', 0.7), arg('bottom', 0.35), arg('sides', 0.35)
out_dir = root / 'bleed'; out_dir.mkdir(exist_ok=True)
rng = np.random.default_rng(7)

def soften(block, axis, sigma):
    """blur only along the extension direction so the continuation has no streaks"""
    im = Image.fromarray(block.clip(0, 255).astype(np.uint8))
    if axis == 0:   # vertical extension: blur strongly horizontally too, wall is smooth
        im = im.filter(ImageFilter.GaussianBlur(sigma))
    else:
        im = im.filter(ImageFilter.GaussianBlur(sigma))
    return np.asarray(im).astype(np.float32)

for f in cfg['files']:
    stem = Path(f).stem
    src = np.asarray(Image.open(root / 'aligned' / f).convert('RGB')).astype(np.float32)
    h, w, _ = src.shape
    t, b, s = int(h * T), int(h * B), int(w * S)
    H, W = h + t + b, w + 2 * s
    canvas = np.zeros((H, W, 3), np.float32)
    canvas[t:t + h, s:s + w] = src

    # top / bottom: repeat the mean of the outermost 12 rows, then blur; fade the photo seam over 40px
    top_row = src[:12].mean(0)
    bot_row = src[-12:].mean(0)
    canvas[:t, s:s + w] = top_row[None]
    canvas[t + h:, s:s + w] = bot_row[None]
    # sides: per row, use only plain backdrop pixels (low saturation) so props at the edge never smear
    strip = canvas[:, s:s + w]
    mx, mn = strip.max(2), strip.min(2)
    sat = (mx - mn) / np.maximum(mx, 1)
    plain = (sat < 0.10) & (mx > 120)
    def side_tone(cols):
        tone = np.zeros((H, 3), np.float32)
        for y in range(H):
            px = strip[y, cols][plain[y, cols]]
            tone[y] = np.median(px, 0) if len(px) > 6 else (tone[y - 1] if y else strip[y, cols].mean(0))
        img = Image.fromarray(np.repeat(tone[:, None], 8, 1).clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(30))
        return np.asarray(img).astype(np.float32)[:, 0]
    canvas[:, :s] = side_tone(slice(0, 60))[:, None]          # each side continues ITS OWN edge tone
    canvas[:, s + w:] = side_tone(slice(w - 60, w))[:, None]

    ext = soften(canvas, 0, 60)
    mask = np.zeros((H, W), np.float32); mask[t:t + h, s:s + w] = 1
    mask = np.asarray(Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(45))).astype(np.float32) / 255
    mask = np.maximum(mask, 0); inner = np.zeros_like(mask); inner[t + 110:t + h - 110, s + 110:s + w - 110] = 1
    mask = np.maximum(mask, inner)
    out = canvas * mask[..., None] + ext * (1 - mask[..., None])
    out += rng.normal(0, 1.6, out.shape) * (1 - mask[..., None])          # matching grain in the new area
    Image.fromarray(out.clip(0, 255).astype(np.uint8)).save(out_dir / f, quality=95)

    cup = Image.open(root / 'aligned' / f'{stem}_cup.png')
    pad = Image.new('RGBA', (W, H), (0, 0, 0, 0)); pad.paste(cup, (s, t)); pad.save(out_dir / f'{stem}_cup.png')

    meta = json.loads((root / 'aligned' / f'{stem}.json').read_text())
    x0, y0, x1, y1 = meta['cup_bbox']
    corner = np.median(out[int(H * 0.95):].reshape(-1, 3), 0)   # floor tone: used for footer bands + tints
    meta.update({'size': [W, H], 'cup_bbox': [x0 + s, y0 + t, x1 + s, y1 + t], 'bleed': True,
                 'bg': '#%02x%02x%02x' % tuple(int(c) for c in corner)})
    (out_dir / f'{stem}.json').write_text(json.dumps(meta, indent=1))
    print(f'{f}: {w}x{h} -> {W}x{H}')
