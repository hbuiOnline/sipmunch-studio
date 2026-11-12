#!/usr/bin/env python3
"""Cut the cup out of aligned photos (same cup shape for the whole series).

All series photos are aligned first (tools/align.py), so one traced outline fits
every cup. Writes RGBA PNGs next to the aligned JPGs: <name>_cup.png
Usage: python3 -I tools/cutout.py assets/cup-shape.json
"""
import json, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

cfg = json.loads(Path(sys.argv[1]).read_text()); root = Path(sys.argv[1]).parent
for f in cfg['files']:
    src = root / 'aligned' / f
    im = Image.open(src).convert('RGB'); W, H = im.size
    S = 4  # supersample for smooth edges
    m = Image.new('L', (W * S, H * S), 0); d = ImageDraw.Draw(m)
    sc = lambda pts: [(x * S, y * S) for x, y in pts]
    dome = cfg['dome']; d.ellipse(sc([(dome['cx'] - dome['rx'], dome['cy'] - dome['ry']), (dome['cx'] + dome['rx'], dome['cy'] + dome['ry'])]), fill=255)
    d.polygon(sc(cfg['body']), fill=255)
    b = cfg['base']; d.ellipse(sc([(b['cx'] - b['rx'], b['cy'] - b['ry']), (b['cx'] + b['rx'], b['cy'] + b['ry'])]), fill=255)
    m = m.resize((W, H), Image.LANCZOS).filter(ImageFilter.GaussianBlur(cfg.get('feather', 1.5)))
    # Auto-trim above the rim: the traced dome is generic, real foam heights differ per drink. Any pixel
    # there that matches the studio wall beside the cup (same row) is wall, not foam -> transparent.
    import numpy as np
    px = np.asarray(im).astype(np.float32)
    ma = np.asarray(m).astype(np.float32)
    rim_y = int(cfg['dome']['cy'])
    top_y = int(cfg['dome']['cy'] - cfg['dome']['ry']) - 4
    xl, xr = int(cfg['dome']['cx'] - cfg['dome']['rx']), int(cfg['dome']['cx'] + cfg['dome']['rx'])
    for y in range(max(top_y, 0), rim_y):
        wall = np.concatenate([px[y, max(xl - 70, 0):max(xl - 20, 1)], px[y, xr + 20:xr + 70]])
        if len(wall) < 10: continue
        ref = np.median(wall, 0)
        d = np.abs(px[y, xl:xr] - ref).max(1)              # colour distance to the wall on this row
        tol = cfg.get('wall_tol_per_file', {}).get(f, cfg.get('wall_tol', 10))
        if tol <= 0: break                                   # trimming disabled for this photo
        keep = np.clip((d - tol) / 6, 0, 1)
        ma[y, xl:xr] *= keep
    m = Image.fromarray(ma.clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8))
    # background colour = median of the top band (used to blend photo edges into the canvas)
    import statistics as st
    band = list(im.crop((0, 0, W, int(H * 0.12))).getdata())
    bg = '#%02x%02x%02x' % tuple(int(st.median(c[i] for c in band)) for i in range(3))
    meta = {'image': f, 'cutout': src.stem + '_cup.png', 'size': [W, H], 'bg': bg,
            'cup_bbox': [min(p[0] for p in cfg['body']), cfg['dome']['cy'] - cfg['dome']['ry'],
                         max(p[0] for p in cfg['body']), cfg['base']['cy'] + cfg['base']['ry']]}
    src.with_name(src.stem + '.json').write_text(json.dumps(meta, indent=1))
    out = im.copy(); out.putalpha(m)
    out.save(src.with_name(src.stem + '_cup.png'))
    print('->', src.with_name(src.stem + '_cup.png').name)
