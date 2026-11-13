#!/usr/bin/env python3
"""Make a flat, pasted-looking cup print sit IN the photo: relight it from the scene.

The print keeps its exact letter shapes (no redrawing). We only change how it is shaded:
  1. find print pixels (bright, low-saturation) inside a box on the cup
  2. reconstruct the drink behind the print (inpaint) -> 'behind'
  3. lighting map = blurred brightness of 'behind', normalised -> the print gets brighter where
     the cup is lit (rim light) and darker in the shadowed centre / lower body
  4. cylinder falloff: ink thins and darkens toward the cup's left/right edges (it wraps around)
  5. ink tint picks up a little of the drink colour behind it (white ink on a clear cup isn't pure white)
  6. the photo's fine texture (condensation, noise) from 'behind' is laid back over the ink
Usage: python3 -I tools/relight_print.py in.jpg out.jpg x0 y0 x1 y1 cup_left cup_right
"""
import sys
import cv2
import numpy as np

src, dst = sys.argv[1], sys.argv[2]
x0, y0, x1, y1, cl, cr = map(int, sys.argv[3:9])
im = cv2.imread(src).astype(np.float32)
H, W = im.shape[:2]
hsv = cv2.cvtColor(im.astype(np.uint8), cv2.COLOR_BGR2HSV)

hard = np.zeros((H, W), np.uint8)
sel = (hsv[..., 2] > 160) & (hsv[..., 1] < 100)
hard[y0:y1, x0:x1] = sel[y0:y1, x0:x1].astype(np.uint8) * 255
hard = cv2.morphologyEx(hard, cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))
# anti-aliased alpha from the original edge brightness (keeps letter edges as Gemini drew them)
v = hsv[..., 2].astype(np.float32)
soft = cv2.GaussianBlur((cv2.dilate(hard, np.ones((3, 3), np.uint8)) > 0).astype(np.float32), (0, 0), 0.7)

big = cv2.dilate(hard, np.ones((13, 13), np.uint8))
behind = cv2.inpaint(im.astype(np.uint8), big, 15, cv2.INPAINT_TELEA).astype(np.float32)
# smooth the reconstructed area so no letter-shaped seams remain
sm = cv2.GaussianBlur(behind, (0, 0), 6)
k = cv2.GaussianBlur((big > 0).astype(np.float32), (0, 0), 3)[..., None]
behind = behind * (1 - k) + sm * k
# the print sits on top of the original pixels outside the letters
im_keep = im.copy()

lum = cv2.cvtColor(behind.astype(np.uint8), cv2.COLOR_BGR2GRAY).astype(np.float32)
light = cv2.GaussianBlur(lum, (0, 0), 25)
ref = np.median(light[y0:y1, x0:x1])
light = np.clip(light / max(ref, 1), 0.8, 1.22)

xs = np.arange(W, dtype=np.float32)
cx, half = (cl + cr) / 2, (cr - cl) / 2
t = np.clip((xs - cx) / half, -1, 1)
cyl = np.sqrt(np.clip(1 - t ** 2, 0, 1))[None, :]          # 1 at centre, 0 at the edges
edge_fade = 0.55 + 0.45 * cyl ** 0.6                       # ink opacity toward edges

ink = np.array([226, 234, 240], np.float32)                 # warm off-white (BGR)
tinted = ink * 0.76 + behind * 0.24                          # picks up drink colour
shade = 0.80 + 0.20 * cyl                                    # wrap-around shading
lit = tinted * 1.0 * light[..., None] * shade[..., None]

detail = behind - cv2.GaussianBlur(behind, (0, 0), 3)       # condensation / grain
lit = lit + detail * 0.9

a = (soft * 0.88 * edge_fade)[..., None]
base = np.where((big > 0)[..., None], behind, im_keep)
out = base * (1 - a) + lit * a
cv2.imwrite(dst, np.clip(out, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 95])
print('print px', int((hard > 0).sum()), '->', dst)
