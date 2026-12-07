#!/usr/bin/env python3
"""Real-footage clip -> branded 9:16 Story/Reel (free, local, ffmpeg + Pillow).

    python3 tools/clipedit.py spec.json            # spec fields below

{ "in": "clip.mov", "out": "out/clips/x.mp4",
  "start": 0, "end": 9.5,                 # trim (seconds)
  "band": 0.31,                            # top band height (share of 1920) — covers old IG sticker text
  "hook": "WATCH THE UBE DROP", "sub": "MATCHA LATTE + UBE FOAM · TOP 10",
  "mascot": "white-attractive", "mascotPos": "br",   # assets/mascot/<name>.png, br | bl | none
  "end": {"title": "Sip Munch Cafe", "line": "North Austin · open 10 AM", "mascot": "white-hospitality", "secs": 1.6},
  "color": "#0A3D22",
  "center": false }                        # true: centre text in a band made tall to hide a big sticker
Text sits below y=250 so it clears the Story profile bar. The old Instagram stickers in archived clips can't be
removed from the pixels, so the band covers them; pick start/end so no sticker shows below the band.
"""
import json, os, subprocess, sys, glob, tempfile
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H = 1080, 1920

def font(size):
    ttf = os.path.join(tempfile.gettempdir(), 'anton.ttf')
    if not os.path.exists(ttf):
        from fontTools.ttLib import TTFont
        t = TTFont(glob.glob(os.path.join(ROOT, 'node_modules/@fontsource/anton/files/*latin-400-normal.woff'))[0])
        t.flavor = None; t.save(ttf)
    return ImageFont.truetype(ttf, size)

def fit(d, text, want, width):
    s = want
    while s > 40 and d.textlength(text, font=font(s)) > width: s -= 4
    return font(s)

def hexrgb(h): h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))

def overlay(sp, path):
    img = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    logo = Image.open(os.path.join(ROOT, 'assets/brand/logo-letters-v3-crop.png')).convert('RGBA'); logo.thumbnail((300, 80))
    lines = sp['hook'].split('\n'); y0 = 255 + logo.height + 24
    fonts = [fit(d, ln, 118, W - 120) for ln in lines]
    sf = fit(d, sp['sub'], 44, W - 140) if sp.get('sub') else None
    text_bottom = y0 + sum(f.size + 6 for f in fonts) + (sf.size + 10 if sf else 0)
    bh = max(int(H * sp.get('band', .31)), text_bottom + 34)  # band always clears the text
    if sp.get('center'):  # tall band (big sticker to hide): centre the logo+text block in the space below the profile bar
        dy = (bh - 10 - text_bottom - 34) // 2
        y0 += dy; text_bottom += dy
    d.rectangle([0, 0, W, bh], fill=hexrgb(sp.get('color', '#0A3D22')) + (255,))
    d.rectangle([0, bh - 10, W, bh], fill=(251, 184, 97, 255))
    img.alpha_composite(logo, ((W - logo.width) // 2, y0 - logo.height - 24))
    y = y0
    for ln, f in zip(lines, fonts):
        d.text((W // 2, y), ln, font=f, fill=(252, 248, 240), anchor='mt'); y += f.size + 6
    if sf:
        d.text((W // 2, y + 10), sp['sub'], font=sf, fill=(251, 184, 97), anchor='mt')
    m = sp.get('mascot')
    if m and sp.get('mascotPos', 'br') != 'none':
        mi = Image.open(os.path.join(ROOT, f'assets/mascot/{m}.png')).convert('RGBA').resize((300, 300))
        x = W - 330 if sp.get('mascotPos', 'br') == 'br' else 30
        img.alpha_composite(mi, (x, H - 760))
    img.save(path)

def endcard(sp, path):
    e = sp.get('endcard', {})
    img = Image.new('RGB', (W, H), hexrgb(sp.get('color', '#0A3D22'))); d = ImageDraw.Draw(img)
    m = Image.open(os.path.join(ROOT, f"assets/mascot/{e.get('mascot', 'white-hospitality')}.png")).convert('RGBA').resize((560, 560))
    img.paste(m, ((W - 560) // 2, 330), m)
    logo = Image.open(os.path.join(ROOT, 'assets/brand/logo-letters-v3-crop.png')).convert('RGBA'); logo.thumbnail((560, 160))
    img.paste(logo, ((W - logo.width) // 2, 930), logo)
    f = fit(d, e.get('title', 'SEE YOU AT SIP MUNCH'), 96, W - 140)
    d.text((W // 2, 1130), e.get('title', 'SEE YOU AT SIP MUNCH'), font=f, fill=(252, 248, 240), anchor='mt')
    f2 = fit(d, e.get('line', 'NORTH AUSTIN'), 50, W - 160)
    d.text((W // 2, 1130 + f.size + 30), e.get('line', 'NORTH AUSTIN'), font=f2, fill=(251, 184, 97), anchor='mt')
    img.save(path)

def main(spec_path):
    sp = json.load(open(spec_path)); base = os.path.dirname(os.path.abspath(spec_path))
    src = sp['in'] if os.path.isabs(sp['in']) else os.path.join(base, sp['in'])
    out = sp['out'] if os.path.isabs(sp['out']) else os.path.join(ROOT, sp['out'])
    os.makedirs(os.path.dirname(out), exist_ok=True)
    tmp = tempfile.mkdtemp()
    ov, ec = os.path.join(tmp, 'ov.png'), os.path.join(tmp, 'end.png')
    overlay(sp, ov); endcard(sp, ec)
    s, e = sp.get('start', 0), sp.get('end')
    dur = (e - s) if e else float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', src])) - s
    es = sp.get('endcard', {}).get('secs', 1.6)
    # clip: fill 9:16, quick 1.08 -> 1.0 punch-in at the start so frame 1 already moves
    fc = (f"[0:v]trim=start={s}:duration={dur},setpts=PTS-STARTPTS,scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},"
          f"zoompan=z='if(lt(on,12),1.08-0.08*on/12,1)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s={W}x{H}:fps=30,setsar=1[c];"
          f"[c][1:v]overlay=0:0[v1];"
          f"[2:v]loop=loop=-1:size=1:start=0,trim=duration={es},fps=30,setsar=1,format=yuv420p[v2];"
          f"[v1]format=yuv420p[v1f];[v1f][v2]xfade=transition=slideleft:duration=0.35:offset={dur - 0.35:.2f},format=yuv420p[v]")
    subprocess.check_call(['ffmpeg', '-loglevel', 'error', '-y', '-i', src, '-i', ov, '-loop', '1', '-i', ec,
                           '-filter_complex', fc, '-map', '[v]', '-an', '-c:v', 'libx264', '-preset', 'veryfast',
                           '-b:v', '2300k', '-maxrate', '2600k', '-bufsize', '4000k', '-movflags', '+faststart', out])
    print(out, f'{os.path.getsize(out) / 1e6:.1f} MB')

if __name__ == '__main__':
    for p in sys.argv[1:]: main(p)
