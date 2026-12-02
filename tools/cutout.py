#!/usr/bin/env python3
"""Cut a drink cup out of its studio background -> transparent PNG.

    python3 tools/cutout.py assets/top10/v2/strawberry-matcha.jpg [more.jpg ...] [--out assets/cutouts]

Uses the free ISNet background-removal model (tools/models/isnet-general-use.onnx, runs locally with
onnxruntime, no account, no cost). Writes <name>.png (alpha, cropped to the cup) and <name>_check.jpg
(the cut-out on magenta) — always look at the check image at full size before using a cut-out.
If the model file is missing:
  curl -L -o tools/models/isnet-general-use.onnx https://github.com/danielgatis/rembg/releases/download/v0.0.0/isnet-general-use.onnx
"""
import sys, os
import numpy as np, cv2, onnxruntime as ort

MODEL = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'models', 'isnet-general-use.onnx')
_sess = None

def mask_for(img):
    global _sess
    if _sess is None:
        _sess = ort.InferenceSession(MODEL, providers=['CPUExecutionProvider'])
    H, W = img.shape[:2]
    x = cv2.resize(cv2.cvtColor(img, cv2.COLOR_BGR2RGB), (1024, 1024), interpolation=cv2.INTER_LANCZOS4).astype(np.float32) / 255
    x = (x - .5) / 1.0
    x = x.transpose(2, 0, 1)[None]
    out = _sess.run(None, {_sess.get_inputs()[0].name: x})[0][0, 0]
    out = (out - out.min()) / (out.max() - out.min() + 1e-8)
    return cv2.resize(out, (W, H), interpolation=cv2.INTER_LINEAR)

def cutout(path, out_dir):
    img = cv2.imread(path)
    H, W = img.shape[:2]
    a = mask_for(img)
    # keep only the main object (drops stray specks)
    n, lbl, stats, _ = cv2.connectedComponentsWithStats((a > .5).astype(np.uint8), 8)
    if n > 1:
        k = 1 + np.argmax(stats[1:, cv2.CC_STAT_AREA])
        keep = cv2.dilate((lbl == k).astype(np.uint8), np.ones((15, 15), np.uint8))
        a = a * keep
    a = np.clip((a - .08) / .84, 0, 1)  # firm up the edge, keep soft anti-aliasing
    yy, xx = np.where(a > .05)
    m = int(.02 * max(H, W))
    y0, y1, x0, x1 = max(0, yy.min() - m), min(H, yy.max() + m), max(0, xx.min() - m), min(W, xx.max() + m)
    rgba = np.dstack([img, (a * 255).astype(np.uint8)])[y0:y1, x0:x1]
    name = os.path.splitext(os.path.basename(path))[0]
    os.makedirs(out_dir, exist_ok=True)
    cv2.imwrite(os.path.join(out_dir, name + '.png'), rgba)
    al = rgba[..., 3:] / 255
    chk = rgba[..., :3] * al + np.array([200, 30, 220]) * (1 - al)
    cv2.imwrite(os.path.join(out_dir, name + '_check.jpg'), chk.astype(np.uint8))
    print(f'{name}: {rgba.shape[1]}x{rgba.shape[0]} -> {out_dir}/{name}.png')

if __name__ == '__main__':
    args = sys.argv[1:]
    out = 'assets/cutouts'
    if '--out' in args:
        i = args.index('--out'); out = args[i + 1]; del args[i:i + 2]
    for p in args:
        cutout(p, out)
