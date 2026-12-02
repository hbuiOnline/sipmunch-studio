#!/usr/bin/env python3
"""Stand product photos (shot on light seamless backdrops) side by side on ONE continuous backdrop.
Each cup is lifted from its photo as a 'ratio layer' (photo / its fitted backdrop) inside a geometric cup mask
(rim, taper, base, foam dome), so the cup keeps its own transparency but the photo's backdrop and shadow are
dropped. Every cup then gets the SAME generated contact + cast shadow (one light for the whole board).
usage: compose_lineup.py layout.json out.png"""
import sys, json, cv2, numpy as np
L = json.load(open(sys.argv[1])); cups = json.load(open(L['cups']))
W, H = L['size']; R = L['rim']
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
top, bot = np.array(L['bg_top'][::-1], np.float32), np.array(L['bg_bottom'][::-1], np.float32)
canvas = top + (bot - top) * (yy / H)[..., None]
canvas *= (1.0 + 0.035 * np.exp(-(((xx - W * 0.2) / (W * 0.6)) ** 2 + ((yy - H * 0.1) / (H * 0.7)) ** 2)))[..., None]

def backdrop_fit(im, ex):
    h, w = im.shape[:2]; s = 8
    sm = cv2.resize(im, (w // s, h // s), interpolation=cv2.INTER_AREA).astype(np.float32)
    Y, X = np.mgrid[0:h // s, 0:w // s].astype(np.float32); Xn, Yn = X / (w / s), Y / (h / s)
    x0, y0, x1, y1 = [v / s for v in ex]
    keep = ~((X >= x0) & (X <= x1) & (Y >= y0) & (Y <= y1))
    A = np.stack([np.ones_like(Xn), Xn, Yn, Xn * Xn, Yn * Yn, Xn * Yn], -1)
    Yf, Xf = np.mgrid[0:h, 0:w].astype(np.float32); Xf /= w; Yf /= h
    Af = np.stack([np.ones_like(Xf), Xf, Yf, Xf * Xf, Yf * Yf, Xf * Yf], -1)
    out = np.zeros((h, w, 3), np.float32)
    for c in range(3):
        coef, *_ = np.linalg.lstsq(A[keep], sm[..., c][keep], rcond=None)
        out[..., c] = Af @ coef
    return out

def cup_mask(h, w, c):
    """geometric silhouette in source px: dome/top area + tapered body + base ellipse"""
    rl, rr = c['rim']; rw = rr - rl; cx = (rl + rr) / 2; ry = c['rim_y']; b = c['base']
    bw = rw * c.get('base_k', 0.74 if c.get('oz') != 22 else 0.63); eb = 0.10 * rw; er = 0.22 * rw
    m = np.zeros((h, w), np.uint8)
    pad = 0.0
    cv2.rectangle(m, (int(rl - pad), int(c['top'] - 0.04 * rw)), (int(rr + pad), int(ry)), 255, -1)
    cv2.ellipse(m, (int(cx), int(ry)), (int(rw / 2 + pad), int(er)), 0, 0, 360, 255, -1)
    poly = np.array([[rl - pad, ry], [rr + pad, ry], [cx + bw / 2 + pad, b - eb], [cx - bw / 2 - pad, b - eb]], np.int32)
    cv2.fillPoly(m, [poly], 255)
    cv2.ellipse(m, (int(cx), int(b - eb)), (int(bw / 2 + pad), int(eb)), 0, 0, 360, 255, -1)
    m = cv2.GaussianBlur(m.astype(np.float32) / 255, (0, 0), 0.006 * rw)
    return m, bw, eb

ratio_total = np.ones((H, W, 3), np.float32)
shadow = np.zeros((H, W), np.float32); contact = np.zeros((H, W), np.float32)
cupmask = np.zeros((H, W), np.float32); tintmap = np.ones((H, W, 3), np.float32); tintw = np.zeros((H, W), np.float32)
for it in L['items']:
    c = cups[it['name']]; im = cv2.imread(f"{L['src']}/{it['name']}.jpg").astype(np.float32)
    h, w = im.shape[:2]; rl, rr = c['rim']; rw = rr - rl; cx = (rl + rr) / 2
    ex = (rl - 0.12 * rw, c['top'] - 0.15 * rw, w, h)
    ratio = im / np.maximum(backdrop_fit(im, ex), 1)
    mask, bw, eb = cup_mask(h, w, c)
    lum = ratio.mean(2); chroma = np.abs(ratio - lum[..., None]).max(2)
    Yg, Xg = np.mgrid[0:h, 0:w].astype(np.float32)
    edge = (np.abs(Xg - cx) > 0.30 * rw) & (Yg > c['base'] - 0.18 * rw)
    shadowish = edge & (lum < 0.985) & (chroma < 0.03)
    mask = mask * (1 - cv2.GaussianBlur(shadowish.astype(np.float32), (0, 0), 4))
    above = (Yg < c['rim_y'] - 0.18 * rw)
    content = cv2.GaussianBlur((np.abs(ratio - 1).max(2) > 0.035).astype(np.float32), (0, 0), 3)
    mask = np.where(above, mask * np.clip(content * 1.5, 0, 1), mask)
    ratio = 1 + (ratio - 1) * mask[..., None]
    x0, x1 = int(max(0, rl - 0.1 * rw)), int(min(w, rr + 0.1 * rw))
    y0, y1 = int(max(0, c['top'] - 0.1 * rw)), int(min(h, c['base'] + 0.05 * rw))
    ratio = ratio[y0:y1, x0:x1]
    k = R / rw
    if c.get('oz') == 22 and L.get('tall_h'): k = L['tall_h'] * R / (c['base'] - c['rim_y'])
    ratio = cv2.resize(ratio, (int((x1 - x0) * k), int((y1 - y0) * k)), interpolation=cv2.INTER_AREA if k < 1 else cv2.INTER_CUBIC)
    rh, rwid = ratio.shape[:2]
    px = int(it['x'] - (cx - x0) * k); py = int(it['base'] - (c['base'] - y0) * k)
    dx0, dy0 = max(0, px), max(0, py); dx1, dy1 = min(W, px + rwid), min(H, py + rh)
    ratio_total[dy0:dy1, dx0:dx1] *= ratio[dy0 - py:dy1 - py, dx0 - px:dx1 - px]
    # placed cup mask (for lighting / shadow occlusion) and drink tint (light through the clear cup tints the shadow)
    mk = cv2.resize(mask[y0:y1, x0:x1], (rwid, rh))
    cupmask[dy0:dy1, dx0:dx1] = np.maximum(cupmask[dy0:dy1, dx0:dx1], mk[dy0 - py:dy1 - py, dx0 - px:dx1 - px])
    body = im[int(c['rim_y'] + 0.2 * rw):int(c['base'] - 0.1 * rw), int(cx - 0.2 * rw):int(cx + 0.2 * rw)].reshape(-1, 3)
    tint = np.median(body, 0); tint = tint / max(tint.mean(), 1)
    # --- one light from the upper left: physically shaped cast shadow = base ellipse swept to the back-right ---
    X, B = it['x'], it['base']; hh = (c['base'] - c['top']) * k; BW = bw * k; EB = eb * k; TW = rw * k
    Lsh = 0.55 * hh; v = np.array([1.0, -0.12]); n = 9
    for i in range(n):
        t0, t1 = i / n, (i + 1) / n
        pts = []
        for t in (t0, t1):
            ctr = np.array([X, B - EB]) + v * Lsh * t
            rx = (BW + (TW - BW) * t) / 2; ry = EB * (1 + 0.6 * t)
            ang = np.linspace(0, 2 * np.pi, 48)
            pts.append(np.stack([ctr[0] + rx * np.cos(ang), ctr[1] + ry * np.sin(ang)], 1))
        hull = cv2.convexHull(np.concatenate(pts).astype(np.float32)).astype(np.int32)
        m = np.zeros((H, W), np.float32); cv2.fillPoly(m, [hull], 1.0)
        tm = (t0 + t1) / 2
        m = cv2.GaussianBlur(m, (0, 0), (0.008 + 0.06 * tm) * R) * (1 - 0.75 * tm) ** 1.1
        shadow = np.maximum(shadow, m)
        tintmap = np.where(m[..., None] > tintw[..., None] * 0, tintmap * (1 - m[..., None]) + tint * m[..., None], tintmap)
    m = np.zeros((H, W), np.float32)
    cv2.ellipse(m, (int(X), int(B - EB)), (int(BW / 2 * 1.02), int(EB * 1.05)), 0, 0, 360, 1.0, -1)
    contact = np.maximum(contact, cv2.GaussianBlur(m, (0, 0), 0.02 * R))
    it.update(cx_canvas=float(X), rim_y_canvas=float(B - (c['base'] - c['rim_y']) * k), base_canvas=float(B), rim_w_canvas=float(TW), base_w_canvas=float(BW))
    it['_k'] = float(k); it['_top'] = int(B - hh)
shadow = np.clip(shadow, 0, 1); S = L.get('shadow', 0.42)
# coloured shadow: grey darkening, slightly tinted by the drink the light passed through
tint = np.clip(tintmap, 0.6, 1.5)
fac = 1 - S * shadow[..., None] * (1 - 0.30 * (tint - 1)) - 0.30 * np.clip(contact, 0, 1)[..., None]
occl = 1 - cupmask[..., None]                    # shadow is on the surface, not on the cup
fac = fac * occl + (1 - 0.15 * (1 - fac)) * (1 - occl)
out = np.clip(canvas * ratio_total * fac, 0, 255).astype(np.uint8)
eff = cupmask * cv2.GaussianBlur(np.clip(np.abs(ratio_total - 1).max(2) / 0.05, 0, 1), (0, 0), 3)
cv2.imwrite(sys.argv[2].replace('.png', '_mask.png'), (eff * 255).astype(np.uint8))
cv2.imwrite(sys.argv[2], out)
json.dump(L['items'], open(sys.argv[2] + '.json', 'w'), indent=1)
print('ok', sys.argv[2])
