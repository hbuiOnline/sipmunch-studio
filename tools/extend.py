#!/usr/bin/env python3
"""Extend the studio backdrop of aligned photos so posters can use the ORIGINAL photo full-bleed.

Why: fading a photo into a flat colour leaves a lighter "frame" around the cup. Instead the real photo
stays edge to edge and its plain wall/floor continues outward:
  1. clean the outer bands of the photo (props at the edge are replaced by the plain backdrop tone),
  2. replicate each cleaned edge outward (so the seam matches the photo's own edge),
  3. smooth only ALONG the edge (no global blur that would shift brightness), add matching grain.

Reads  assets/aligned/<name>.jpg + <name>_cup.png + <name>.json  (from align.py + cutout.py)
Writes assets/bleed/<name>.jpg, <name>_cup.png, <name>.json      (same cup, shifted bbox, bleed: true)
Usage: python3 -I tools/extend.py assets/cup-shape.json [--top 0.7 --bottom 0.35 --sides 1.2]
"""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

cfg_path = Path(sys.argv[1]); cfg = json.loads(cfg_path.read_text()); root = cfg_path.parent
def arg(name, default):
    return float(sys.argv[sys.argv.index(f'--{name}') + 1]) if f'--{name}' in sys.argv else default
T, B, S = arg('top', 0.7), arg('bottom', 0.35), arg('sides', 1.2)
out_dir = root / 'bleed'; out_dir.mkdir(exist_ok=True)
rng = np.random.default_rng(7)
BAND = 5

def smooth1d(v, sigma):
    """gaussian smoothing of an (N,3) profile along N"""
    r = int(sigma * 3); k = np.exp(-0.5 * (np.arange(-r, r + 1) / sigma) ** 2); k /= k.sum()
    pad = np.pad(v, ((r, r), (0, 0)), mode='edge')
    return np.stack([np.convolve(pad[:, c], k, mode='valid') for c in range(3)], 1)

def plain_profile(band, axis):
    """median of plain backdrop pixels across the band -> one colour per row (axis 0) or column (axis 1)"""
    mx, mn = band.max(2), band.min(2)
    plain = ((mx - mn) / np.maximum(mx, 1) < 0.12) & (mx > 110)
    n = band.shape[0] if axis == 0 else band.shape[1]
    prof = np.full((n, 3), np.nan, np.float32)
    for i in range(n):
        px = band[i][plain[i]] if axis == 0 else band[:, i][plain[:, i]]
        if len(px) >= 4: prof[i] = np.median(px, 0)
    good = ~np.isnan(prof[:, 0])                                  # rows/cols hit by props: interpolate
    for c in range(3):
        prof[:, c] = np.interp(np.arange(n), np.flatnonzero(good), prof[good, c])
    return prof

for f in cfg['files']:
    stem = Path(f).stem
    src = np.asarray(Image.open(root / 'aligned' / f).convert('RGB')).astype(np.float32)
    EDGE = 3                                                     # resampling leaves a faint line on the border
    src = src[EDGE:-EDGE, EDGE:-EDGE]
    h, w, _ = src.shape
    t, b, s = int(h * T), int(h * B), int(w * S)
    H, W = h + t + b, w + 2 * s
    fill = np.zeros((H, W, 3), np.float32)
    fill[t:t + h, s:s + w] = src

    # top & bottom: per-column colour of the cleaned outer band, replicated outward
    fill[:t, s:s + w] = smooth1d(plain_profile(src[:BAND], 1), 6)[None]
    fill[t + h:, s:s + w] = smooth1d(plain_profile(src[-BAND:], 1), 12)[None]
    # sides: per-row colour of the cleaned outer band over the full (now taller) height
    fill[:, :s] = smooth1d(plain_profile(fill[:, s:s + BAND], 0), 40)[:, None]
    fill[:, s + w:] = smooth1d(plain_profile(fill[:, s + w - BAND:s + w], 0), 40)[:, None]
    # near the photo keep the exact continuation; further out fade into a very soft version (no streaks)
    small = Image.fromarray(fill.clip(0, 255).astype(np.uint8)).resize((W // 8, H // 8), Image.BILINEAR)
    far = np.asarray(small.filter(ImageFilter.GaussianBlur(18)).resize((W, H), Image.BILINEAR)).astype(np.float32)
    yy, xx = np.mgrid[0:H, 0:W]
    dx = np.maximum(np.maximum(s - xx, xx - (s + w - 1)), 0); dy = np.maximum(np.maximum(t - yy, yy - (t + h - 1)), 0)
    wnear = np.exp(-np.maximum(dx, dy) / 160.0)[..., None].astype(np.float32)
    fill = fill * wnear + far * (1 - wnear)

    # photo pixels win inside; a short feather at the seam blends the photo's own edge into its continuation
    photo = fill.copy(); photo[t:t + h, s:s + w] = src           # outside the photo it equals the fill (no dark seam)
    mask = np.zeros((H, W), np.uint8); mask[t + 10:t + h - 10, s + 10:s + w - 10] = 255
    k = np.asarray(Image.fromarray(mask).filter(ImageFilter.GaussianBlur(8))).astype(np.float32)[..., None] / 255
    out = photo * k + fill * (1 - k)
    out += rng.normal(0, 1.4, out.shape) * (1 - k)                 # matching grain in the new area
    Image.fromarray(out.clip(0, 255).astype(np.uint8)).save(out_dir / f, quality=95)

    cup = Image.open(root / 'aligned' / f'{stem}_cup.png')
    pad = Image.new('RGBA', (W, H), (0, 0, 0, 0)); pad.paste(cup, (s - EDGE, t - EDGE)); pad.save(out_dir / f'{stem}_cup.png')

    meta = json.loads((root / 'aligned' / f'{stem}.json').read_text())
    x0, y0, x1, y1 = meta['cup_bbox']
    floor = np.median(out[int(H * 0.95):].reshape(-1, 3), 0)       # floor tone: footer bands + tints
    meta.update({'size': [W, H], 'cup_bbox': [x0 + s - EDGE, y0 + t - EDGE, x1 + s - EDGE, y1 + t - EDGE], 'bleed': True,
                 'bg': '#%02x%02x%02x' % tuple(int(c) for c in floor)})
    (out_dir / f'{stem}.json').write_text(json.dumps(meta, indent=1))
    print(f'{f}: {w}x{h} -> {W}x{H}')
