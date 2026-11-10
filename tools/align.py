#!/usr/bin/env python3
"""Line up product photos so a series looks shot on one set.

Uses only scale + crop (no AI, no pixels invented): every cup gets the same
rim width, the same centre line and the same table/base line.
Measurements live in assets/align.json (pixel coords in the ORIGINAL photo):
  rim_l, rim_r  = left/right edge of the cup rim
  base_y        = where the cup bottom meets the table
Usage: python3 -I tools/align.py assets/align.json [--guides]
"""
import json, sys
from pathlib import Path
from PIL import Image, ImageDraw

cfg_path = Path(sys.argv[1]); cfg = json.loads(cfg_path.read_text())
root = cfg_path.parent
guides = '--guides' in sys.argv
W_RIM = cfg.get('target_rim_width', 600)

# 1. scale each photo so the rim widths match, track where centre/base land
items = []
for it in cfg['photos']:
    im = Image.open(root / it['file']).convert('RGB')
    s = W_RIM / (it['rim_r'] - it['rim_l'])
    cx, by = (it['rim_l'] + it['rim_r']) / 2 * s, it['base_y'] * s
    w, h = im.size[0] * s, im.size[1] * s
    items.append(dict(it, im=im, s=s, cx=cx, by=by, w=w, h=h))

# 2. biggest canvas every photo can fill without inventing pixels
half = min(min(i['cx'], i['w'] - i['cx']) for i in items)
above = min(i['by'] for i in items)
below = min(i['h'] - i['by'] for i in items)
CW, CH = int(half * 2), int(above + below)
base_line = int(above)
print(f'canvas {CW}x{CH}, base line y={base_line}, rim width {W_RIM}px')

out = root / 'aligned'; out.mkdir(exist_ok=True)
for i in items:
    big = i['im'].resize((round(i['w']), round(i['h'])), Image.LANCZOS)
    x0, y0 = round(i['cx'] - half), round(i['by'] - above)
    crop = big.crop((x0, y0, x0 + CW, y0 + CH))
    if guides:
        d = ImageDraw.Draw(crop)
        d.line([(0, base_line), (CW, base_line)], fill=(255, 0, 80), width=3)
        d.line([(CW / 2, 0), (CW / 2, CH)], fill=(255, 0, 80), width=3)
        for x in (CW / 2 - W_RIM / 2, CW / 2 + W_RIM / 2):
            d.line([(x, 0), (x, CH)], fill=(0, 120, 255), width=2)
    name = Path(i['file']).stem + ('_guides' if guides else '') + '.jpg'
    crop.save(out / name, quality=95)
    print(f"{i['file']}: scale {i['s']:.2f}x -> aligned/{name}")
