#!/usr/bin/env python3
"""Find the cup in a studio product shot on a light backdrop.
Outputs JSON per image: backdrop colour, cup bbox, rim width (widest row in top third), base y.
Shadow (neutral, darker than backdrop, low saturation) is excluded."""
import sys, json, cv2, numpy as np
from pathlib import Path
out = {}
for p in sys.argv[1:]:
    im = cv2.imread(p); H, W = im.shape[:2]
    f = im.astype(np.float32)
    corners = np.concatenate([f[:H//10, :W//10].reshape(-1,3), f[:H//10, -W//10:].reshape(-1,3)])
    bg = np.median(corners, 0)
    # backdrop brightens/darkens with vignette: model it per row from both edges
    edge = np.concatenate([f[:, :W//14], f[:, -W//14:]], 1)
    rowbg = cv2.GaussianBlur(np.median(edge, 1)[:, None, :], (1, 0), 0) if False else np.median(edge, 1)
    diff = np.linalg.norm(f - rowbg[:, None, :], axis=2)
    hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV).astype(np.float32)
    lum = f.mean(2); rowl = rowbg.mean(1)[:, None]
    shadow = (lum < rowl - 6) & (hsv[..., 1] < 40)
    m = ((diff > 22) & ~shadow).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((25, 25), np.uint8))
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((9, 9), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    k = 1 + np.argmax(st[1:, cv2.CC_STAT_AREA])
    x, y, w, h = st[k, :4]
    cup = (lab == k)
    widths = cup.sum(1)
    top = y + h // 3
    rim_row = y + int(np.argmax(widths[y:top]))
    cols = np.where(cup[rim_row])[0]
    out[Path(p).stem] = dict(size=[W, H], bg=[int(v) for v in bg[::-1]], bbox=[int(x), int(y), int(x + w), int(y + h)],
                            rim=[int(cols.min()), int(cols.max())], rim_y=int(rim_row), rim_w=int(cols.max() - cols.min()),
                            cx=float((cols.min() + cols.max()) / 2), base_y=int(y + h))
print(json.dumps(out, indent=1))
