#!/usr/bin/env python3
"""Clean product-photo versions (no text) for every platform size.
Crops when the subject still fits with margin; otherwise fits the photo and extends the
backdrop with a heavily blurred, edge-feathered copy of itself (works well on smooth studio backdrops).
Usage: python3 -I tools/photo_formats.py in.jpg out_dir prefix  sx0 sy0 sx1 sy1   (subject box in source px)
"""
import sys
from pathlib import Path
from PIL import Image, ImageFilter
import numpy as np

src, out, prefix = sys.argv[1], Path(sys.argv[2]), sys.argv[3]
bx0, by0, bx1, by1 = map(int, sys.argv[4:8])
im = Image.open(src).convert('RGB'); W, H = im.size
F = {'feed-4x5': (1080, 1350), 'story-9x16': (1080, 1920), 'square-1x1': (1080, 1080), 'pinterest-2x3': (1000, 1500),
     'google-4x3': (1200, 900), 'landscape-16x9': (1920, 1080), 'tv-portrait-21x37': (2160, 3840), 'tv-landscape-37x21': (3840, 2160)}
cx, cy = (bx0 + bx1) / 2, (by0 + by1) / 2
for name, (tw, th) in F.items():
    # 1) try a crop: largest window of target aspect inside the photo, centred on the subject
    ar = tw / th
    cw, ch = (W, W / ar) if W / H < ar else (H * ar, H)
    x0 = min(max(cx - cw / 2, 0), W - cw); y0 = min(max(cy - ch / 2 + ch * 0.05, 0), H - ch)
    fits = (bx0 - x0 > cw * 0.06 and x0 + cw - bx1 > cw * 0.06 and by0 - y0 > ch * 0.08 and y0 + ch - by1 > ch * 0.04)
    if fits:
        res = im.crop((int(x0), int(y0), int(x0 + cw), int(y0 + ch))).resize((tw, th), Image.LANCZOS)
    else:
        # 2) fit: subject fills ~70% of the short side, backdrop extended
        s = min(tw / W, th / H)
        fg = np.asarray(im.resize((int(W * s), int(H * s)), Image.LANCZOS)).astype(np.float32)
        fh, fw = fg.shape[:2]; ox, oy = (tw - fw) // 2, (th - fh) // 2
        canvas = np.zeros((th, tw, 3), np.float32)
        def prof(band):  # per-row colour of an edge band, smoothed vertically
            p = np.median(band, axis=1)
            k = np.exp(-0.5 * (np.arange(-30, 31) / 10) ** 2); k /= k.sum()
            return np.stack([np.convolve(np.pad(p[:, c], 30, mode='edge'), k, 'valid') for c in range(3)], 1)
        L, R = prof(fg[:, :8]), prof(fg[:, -8:])
        xl = np.arange(ox)[::-1] / max(ox, 1); xr = np.arange(tw - ox - fw) / max(tw - ox - fw, 1)
        canvas[oy:oy + fh, :ox] = L[:, None] * (1 - 0.35 * xl[None, :, None])      # gentle vignette outward
        canvas[oy:oy + fh, ox + fw:] = R[:, None] * (1 - 0.35 * xr[None, :, None])
        canvas[oy:oy + fh, ox:ox + fw] = fg
        if fh < th:
            canvas[:oy] = canvas[oy]; canvas[oy + fh:] = canvas[oy + fh - 1]
        # soften the seam: blend 24px each side of the photo edge
        g = np.asarray(Image.fromarray(canvas.clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(12))).astype(np.float32)
        wmask = np.zeros((th, tw), np.float32)
        for x in (ox, ox + fw): wmask[:, max(x - 24, 0):x + 24] = 1
        wmask = np.asarray(Image.fromarray((wmask * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(10))).astype(np.float32)[..., None] / 255
        canvas = canvas * (1 - wmask) + g * wmask
        canvas += np.random.default_rng(3).normal(0, 1.5, canvas.shape)
        res = Image.fromarray(canvas.clip(0, 255).astype(np.uint8))
    p = out / f'{prefix}_{name}_v1.jpg'
    res.save(p, quality=92)
    print(name, 'crop' if fits else 'fit+extend', p.name)
