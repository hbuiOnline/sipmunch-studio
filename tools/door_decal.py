"""Front-door store-hours decal for single-colour cut vinyl.

Everything is real vector outlines (no live text, no raster): the white logo
letters are traced with potrace, the words come from the brand fonts' glyph
outlines. Output, in docs/campaigns/<name>/:
  <name>_cut.svg / .pdf          artwork in black on a 15x23 in artboard (cut colour: white vinyl)
  <name>_cut-MIRRORED.svg / .pdf same, mirrored, for applying from inside the glass
  <name>_preview.png             white-on-glass mock-up for review
Usage: python3 tools/door_decal.py
"""
import json, subprocess, pathlib
import numpy as np
from PIL import Image
import potrace
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

ROOT = pathlib.Path(__file__).resolve().parent.parent
FS = ROOT / 'node_modules/@fontsource'
NAME = 'DoorDecal_Hours'
OUT = ROOT / 'docs/campaigns/winter-hours'
BOARD_W, BOARD_H = 15 * 72, 23 * 72          # points
BOX_W, BOX_H = 13.5 * 72, 21.5 * 72          # artwork is fitted inside this

ROWS = [('MON – THU', '10 AM – 9 PM'), ('FRI – SUN', '10 AM – 10 PM')]
HEADER = 'HOURS'

JAKARTA = TTFont(FS / 'plus-jakarta-sans/files/plus-jakarta-sans-latin-800-normal.woff')
FRAUNCES = TTFont(FS / 'fraunces/files/fraunces-latin-900-normal.woff')


def text_path(font, s, size, tracking=0.0):
    """Return (svg path d, width, cap_top, baseline=0) with the baseline at y=0, y down."""
    gs, cmap = font.getGlyphSet(), font.getBestCmap()
    upm = font['head'].unitsPerEm
    k = size / upm
    pen = SVGPathPen(gs)
    x = 0.0
    for ch in s:
        if ch == ' ':
            x += font['hmtx'][cmap[32]][0] * k + tracking * size
            continue
        g = cmap.get(ord(ch))
        if g is None:
            raise SystemExit(f'glyph missing for {ch!r} in {font}')
        gs[g].draw(TransformPen(pen, (k, 0, 0, -k, x, 0)))
        x += font['hmtx'][g][0] * k + tracking * size
    width = x - tracking * size
    bp = BoundsPen(gs)
    gs[cmap[ord('H')]].draw(bp)
    cap = bp.bounds[3] * k
    return pen.getCommands(), width, cap


def trace_logo():
    im = Image.open(ROOT / 'assets/brand/logo-letters-v3-crop.png').convert('RGBA')
    im = im.resize((im.width // 2, im.height // 2), Image.LANCZOS)
    mask = np.array(im)[:, :, 3] > 128
    # the PNG has a faint stray line near its bottom edge: keep only the logo block above the first empty gap
    rows = mask.any(1)
    first_gap = int(np.argmax(~rows[np.argmax(rows):])) + int(np.argmax(rows))
    mask = mask[:first_gap]
    im = im.crop((0, 0, im.width, first_gap))
    plist = potrace.Bitmap(~mask).trace(turdsize=20, alphamax=1.0, opticurve=True, opttolerance=0.2)
    parts = []
    for curve in plist:
        s = curve.start_point
        d = [f'M{s.x:.2f},{s.y:.2f}']
        for seg in curve.segments:
            if seg.is_corner:
                d.append(f'L{seg.c.x:.2f},{seg.c.y:.2f}L{seg.end_point.x:.2f},{seg.end_point.y:.2f}')
            else:
                d.append(f'C{seg.c1.x:.2f},{seg.c1.y:.2f} {seg.c2.x:.2f},{seg.c2.y:.2f} {seg.end_point.x:.2f},{seg.end_point.y:.2f}')
        parts.append(''.join(d) + 'Z')
    return ''.join(parts), im.width, im.height


def build():
    logo_d, lw, lh = trace_logo()
    W = 700.0                       # working width in pt before the final fit
    els, y = [], 0.0

    # logo
    s = W / lw
    els.append(f'<path transform="translate(0,{y}) scale({s})" d="{logo_d}"/>')
    y += lh * s + 70

    # HOURS with rules either side
    d, w, cap = text_path(JAKARTA, HEADER, 70, tracking=0.28)
    y += cap
    x0 = (W - w) / 2
    els.append(f'<path transform="translate({x0},{y})" d="{d}"/>')
    rule_t, gap = 8, 30
    ry = y - cap / 2 - rule_t / 2
    els.append(f'<rect x="0" y="{ry}" width="{x0 - gap}" height="{rule_t}"/>')
    els.append(f'<rect x="{x0 + w + gap}" y="{ry}" width="{W - x0 - w - gap}" height="{rule_t}"/>')
    y += 95

    # rows: day label then time; time size fitted so the widest time fills W
    widest = max(text_path(FRAUNCES, t, 100)[1] for _, t in ROWS)
    tsize = min(112, 100 * W / widest)
    for i, (days, time) in enumerate(ROWS):
        d, w, cap = text_path(JAKARTA, days, 50, tracking=0.16)
        y += cap
        els.append(f'<path transform="translate({(W - w) / 2},{y})" d="{d}"/>')
        y += 30
        d, w, cap = text_path(FRAUNCES, time, tsize)
        y += cap
        els.append(f'<path transform="translate({(W - w) / 2},{y})" d="{d}"/>')
        y += 22
        if i < len(ROWS) - 1:
            y += 85
    H = y

    # fit into the box, centre on the 15x23 artboard
    f = min(BOX_W / W, BOX_H / H)
    tx, ty = (BOARD_W - W * f) / 2, (BOARD_H - H * f) / 2
    body = ''.join(els)
    art_in = (W * f / 72, H * f / 72)
    return body, (tx, ty, f), art_in


def svg(body, fit, fill, mirror=False, bg=None):
    tx, ty, f = fit
    g = f'translate({tx},{ty}) scale({f})'
    if mirror:
        g = f'translate({BOARD_W},0) scale(-1,1) ' + g
    back = f'<rect width="100%" height="100%" fill="{bg}"/>' if bg else ''
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="15in" height="23in" '
            f'viewBox="0 0 {BOARD_W} {BOARD_H}">{back}<g fill="{fill}" transform="{g}">{body}</g></svg>')


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    body, fit, art_in = build()
    files = {
        f'{NAME}_cut.svg': svg(body, fit, '#000'),
        f'{NAME}_cut-MIRRORED.svg': svg(body, fit, '#000', mirror=True),
        f'{NAME}_preview.svg': svg(body, fit, '#fff', bg='#33413a'),
    }
    for n, t in files.items():
        (OUT / n).write_text(t)
    (OUT / f'{NAME}.meta.json').write_text(json.dumps(
        {'artboard_in': [15, 23], 'artwork_in': [round(art_in[0], 2), round(art_in[1], 2)], 'rows': ROWS}, indent=1))
    print('artwork size (in):', [round(v, 2) for v in art_in])
    subprocess.run(['node', str(ROOT / 'tools/svg_export.mjs'), str(OUT), NAME], check=True)
