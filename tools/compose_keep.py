#!/usr/bin/env python3
"""Line up finished product photos on ONE backdrop, keeping each photo's own (short) shadow and lighting.
ratio = photo / its fitted backdrop -> multiplied onto a shared canvas colour, so every photo's backdrop
becomes exactly the same white and nothing else changes. Crops include the whole shadow; edges feather to 1.
usage: compose_keep.py layout.json out.png"""
import sys, json, cv2, numpy as np
L = json.load(open(sys.argv[1])); cups = json.load(open(L['cups']))
W, H = L['size']; R = L['rim']
canvas = np.empty((H, W, 3), np.float32); canvas[:] = np.array(L['bg'][::-1], np.float32)

def backdrop_fit(im, ex):
    h, w = im.shape[:2]; s = 8
    sm = cv2.resize(im, (w // s, h // s), interpolation=cv2.INTER_AREA)
    Y, X = np.mgrid[0:h // s, 0:w // s].astype(np.float32); Xn, Yn = X / (w / s), Y / (h / s)
    x0, y0, x1, y1 = [v / s for v in ex]
    keep = ~((X >= x0) & (X <= x1) & (Y >= y0) & (Y <= y1))
    A = np.stack([np.ones_like(Xn), Xn, Yn, Xn * Xn, Yn * Yn, Xn * Yn], -1)
    Yf, Xf = np.mgrid[0:h, 0:w].astype(np.float32); Xf /= w; Yf /= h
    Af = np.stack([np.ones_like(Xf), Xf, Yf, Xf * Xf, Yf * Yf, Xf * Yf], -1)
    out = np.zeros((h, w, 3), np.float32)
    for c in range(3):
        coef, *_ = np.linalg.lstsq(A[keep], sm[..., c][keep], rcond=None); out[..., c] = Af @ coef
    return out

ratio_total = np.ones((H, W, 3), np.float32)
for it in L['items']:
    c = cups[it['name']]; im = cv2.imread(f"{L['src']}/{it['name']}.jpg").astype(np.float32)
    h, w = im.shape[:2]; rl, rr = c['rim']; rw = rr - rl; cx = (rl + rr) / 2
    ex = (rl - 0.10 * rw, c['top'] - 0.10 * rw, rr + 0.95 * rw, c['base'] + 0.30 * rw)   # cup + its short shadow
    ratio = im / np.maximum(backdrop_fit(im, ex), 1)
    x0, x1 = int(max(0, rl - 0.30 * rw)), int(min(w, rr + 1.05 * rw))
    y0, y1 = int(max(0, c['top'] - 0.20 * rw)), int(min(h, c['base'] + 0.40 * rw))
    ratio = ratio[y0:y1, x0:x1]
    k = R / rw
    if c.get('oz') == 22 and L.get('tall_h'): k = L['tall_h'] * R / (c['base'] - c['rim_y'])
    ratio = cv2.resize(ratio, (int((x1 - x0) * k), int((y1 - y0) * k)), interpolation=cv2.INTER_AREA)
    rh, rwid = ratio.shape[:2]; f = 0.16 * R
    wx = np.clip(np.minimum(np.arange(rwid), rwid - 1 - np.arange(rwid)) / f, 0, 1)
    wy = np.clip(np.minimum(np.arange(rh), rh - 1 - np.arange(rh)) / f, 0, 1)
    wgt = (np.minimum(wy[:, None], wx[None, :]) ** 1.5)[..., None]
    ratio = 1 + (ratio - 1) * wgt
    px = int(it['x'] - (cx - x0) * k); py = int(it['base'] - (c['base'] - y0) * k)
    dx0, dy0 = max(0, px), max(0, py); dx1, dy1 = min(W, px + rwid), min(H, py + rh)
    ratio_total[dy0:dy1, dx0:dx1] *= ratio[dy0 - py:dy1 - py, dx0 - px:dx1 - px]
out = np.clip(canvas * ratio_total, 0, 255).astype(np.uint8)
cv2.imwrite(sys.argv[2], out); print('ok', sys.argv[2])
