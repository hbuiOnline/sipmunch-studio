#!/usr/bin/env python3
"""Print the white SIPMUNCH logo on every composited cup: wrapped on the cylinder (narrowing + smile curve
seen from above), white ink at partial opacity with the drink faintly showing through, light from the left,
and the cup's own gloss streaks + condensation laid back over the print.
usage: apply_logo.py layout.json lineup.png logo.png out.png [size=0.50] [opacity=0.82]"""
import sys, json, cv2, numpy as np
L = json.load(open(sys.argv[1])); cups = json.load(open(L['cups']))
img = cv2.imread(sys.argv[2]).astype(np.float32)
logo = cv2.imread(sys.argv[3], cv2.IMREAD_UNCHANGED)
size = float(sys.argv[5]) if len(sys.argv) > 5 else 0.78
opac = float(sys.argv[6]) if len(sys.argv) > 6 else 0.92
a = logo[..., 3]; ys, xs = np.where(a > 8); logo = logo[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
la = logo[..., 3].astype(np.float32) / 255; lh, lw = la.shape
R = L['rim']; H, W = img.shape[:2]
blur_s = cv2.GaussianBlur(img, (0, 0), 2.0)
detail = img - blur_s                                   # droplets / fine texture
gloss = np.clip(img - cv2.GaussianBlur(img, (0, 0), 18), 0, None)   # bright streaks
for it in json.load(open(sys.argv[2] + '.json')):
    c = cups[it['name']]; k = it['_k']; X, B = it['x'], it['base']
    rw = (c['rim'][1] - c['rim'][0]) * k
    rim_y = B - (c['base'] - c['rim_y']) * k
    bw = rw * c.get('base_k', 0.74 if c.get('oz') != 22 else 0.63)
    yc = rim_y + 0.50 * (B - rim_y)                     # logo centre: middle of the body
    r = 0.5 * (rw + (bw - rw) * (yc - rim_y) / (B - rim_y))      # cylinder radius at that height
    e = 0.17 if c.get('oz') != 22 else 0.13             # ellipse squash seen from above
    Lw = size * 2 * r                                   # chord width of the logo
    phi = np.arcsin(min(0.95, Lw / (2 * r)))            # half-angle covered
    arc = 2 * r * phi; s = arc / lw; Lh = lh * s
    x0, x1 = int(X - r), int(X + r); y0, y1 = int(yc - Lh / 2 - e * r - 4), int(yc + Lh / 2 + 4)
    gx, gy = np.meshgrid(np.arange(x0, x1, dtype=np.float32), np.arange(y0, y1, dtype=np.float32))
    sn = np.clip((gx - X) / r, -0.999, 0.999); th = np.arcsin(sn)
    u = (th + phi) / (2 * phi) * lw
    v = (gy - yc + e * r * (1 - np.cos(th))) / s + lh / 2
    A = cv2.remap(la, u.astype(np.float32), v.astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
    A *= (np.abs(th) < phi)
    A = cv2.GaussianBlur(A, (0, 0), 0.6)
    light = 0.80 + 0.24 * np.clip(np.cos(th + 0.85), 0, 1) ** 1.2   # Lambert: light from the left-front
    A = A * opac * (0.55 + 0.45 * np.cos(th) ** 0.7)     # ink thins as it turns away
    reg = img[y0:y1, x0:x1]
    ink = np.array([246, 247, 247], np.float32) * light[..., None]
    ink = ink * 0.88 + reg * 0.12                        # drink colour shows through faintly
    out = reg * (1 - A[..., None]) + ink * A[..., None]
    out += detail[y0:y1, x0:x1] * A[..., None] * 0.9 + gloss[y0:y1, x0:x1] * A[..., None] * 0.6
    img[y0:y1, x0:x1] = out
mask = cv2.imread(sys.argv[2].replace('.png', '_mask.png'), 0).astype(np.float32) / 255
for it in json.load(open(sys.argv[2] + '.json')):
    X = it['cx_canvas']; ry, B = it['rim_y_canvas'], it['base_canvas']; tw, bw = it['rim_w_canvas'], it['base_w_canvas']
    y0, y1 = int(ry - 0.6 * tw), int(B + 4); x0, x1 = int(X - tw / 2 - 6), int(X + tw / 2 + 6)
    gy, gx = np.mgrid[y0:y1, x0:x1].astype(np.float32)
    r = np.clip(tw / 2 + (bw - tw) / 2 * (gy - ry) / (B - ry), bw / 2, tw / 2)
    sn = np.clip((gx - X) / r, -1, 1); th = np.arcsin(sn)
    f = 0.93 + 0.11 * np.clip(np.cos(th + 0.85), 0, 1)        # same light as the print and the shadows
    m = mask[y0:y1, x0:x1][..., None]
    img[y0:y1, x0:x1] = img[y0:y1, x0:x1] * (1 + (f[..., None] - 1) * m)
cv2.imwrite(sys.argv[4], np.clip(img, 0, 255).astype(np.uint8))
print('ok', sys.argv[4])
