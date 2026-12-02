---
name: drink-motion
description: Make a "cut-out cup" motion graphic (Reel/Story, ~7.5 s) for ONE Sip Munch drink: the real cup cut out of its photo, its own colour world, layer callouts, zoom-through and liquid-wipe transitions, end card. Use for "motion graphic for <drink>", "drink Reel", "Top 10 drink video", "like the reference Shorts", or any single-drink animated post. One drink per video, never several at once.
---

# Drink motion (cut-out cup style)

Built from Han's 7 reference Shorts (2026-11-29): cut-out product, a colour world per drink, fast cuts
(0.5–2 s beats), kinetic type, whip / zoom-through / liquid transitions, small drawn details. Free and
local: no Higgsfield, no AI video, no credits. Real drink photos only.

## 1. Cut out the cup (once per photo)
```
python3 tools/cutout.py assets/top10/v2/<drink>.jpg --out assets/cutouts
```
- Uses the free ISNet model in `tools/models/` (download line is in the script header if missing).
- Prints the size; ratio = width / height goes into the spec (`ratio`), used to place the callout lines.
- ALWAYS open `<drink>_check.jpg` (cut-out on magenta) at full size: check white foam, clear cups, ice,
  toppings and the bottom edge. No shadow or grey halo may remain. If it fails, say so; don't ship it.
- All 10 Top 10 cut-outs exist in `assets/cutouts/` (Matcha Coco Cloud uses the v3 photo).

## 2. Spec (`posters/week/<monday>/<day>-pop-<slug>.json`)
```json
{ "id": "wk1207-mon-matchaube", "template": "styles/pop", "formats": ["story"], "animSeconds": 7.6,
  "pop": { "drink": "matcha-ube", "ratio": 0.695, "short": "Matcha Ube",
    "eyebrow": "Top 10 drinks", "hook": "Purple on top.\nGreen underneath.",
    "layersTitle": "What's inside",
    "layers": [ {"label": "Ube cream foam", "at": 0.1}, {"label": "Shizuoka matcha", "at": 0.45}, {"label": "Milk", "at": 0.8} ],
    "name": "Matcha Latte + Ube Foam", "nameLines": "Matcha latte\n+ Ube foam",
    "line": "Shizuoka matcha latte, topped with ube cream.",
    "endTitle": "One of our Top 10", "cta": "Sip Munch · North Austin" } }
```
- `drink` picks the colour world + particle shape from `DRINKS` in `templates/styles/pop.mjs`
  (all 10 Top 10 drinks are there). New drink → add a preset (bg1 light pair, bg2 deep, ink, parts, shape:
  dot | leaf | bean | pearl | flake). `palette` in the spec overrides single colours.
- Names and ingredients come from the menu (`posters/top10/top10-final.json`) — never invent ingredients.
  `at` = where that layer sits on the cup (0 top … 1 bottom); look at the cut-out to place them.
- Layer labels and the name-scene line use craving words ("Earthy Shizuoka matcha", "Jammy strawberry purée"), see weekly-content 3a.
- Hook: 2 short lines, ≤ 18 characters each. `nameLines` breaks the name into ≤ 2 lines.
- Copy rules: no prices, English only, no "best/#1" claims (the #1 reveal post is the only exception, and
  only as "our #1 most ordered" if Han confirms), no health promises.

## 3. Render and check
```
node render.mjs posters/week/.../<file>.json --anim
```
- Output: `out/<id>/<id>_story_1080x1920_motion.mp4` + still (scene `still`, default 1 = layers).
- Any `⚠` line (overlap / runs off canvas / shrunk) is a hard stop. Fix copy or layout first.
- Pull frames at 0.4, 1.4, 2.6, 3.9, 4.8, 6.8, 7.4 s and look at them at full size (hook landed, all
  callouts readable, name on ≤ 2 lines and clear of the cup, end card complete, nothing in the bottom
  400 px reply zone that matters).
- Timeline: hook 0–1.55 s (cup drops + burst) → whip → layers 1.55–3.8 s → zoom-through → name
  3.8–5.7 s → liquid wipe → end 5.7–7.6 s. Cover frame for Metricool `videoCoverMilliseconds`: 3300.

## 4. Ship
Goes through the normal flow: review page → Han's yes → Drive upload → `social-publish`.
Music is added from Instagram's library; the video has no audio.

## Better than animation (ask Han for it)
Real process clips win (the 42M-view reference was a drink being made). When Han sends 10–15 s phone
clips (whisking, foam pour, layering), cut them in with speed ramps and end on this template's end card.
For reference videos: Han screen-records on the Mac and drops the file in Drive › Sip Munch › Briefs;
pull frames every 0.25 s with ffmpeg and read them to copy timing and moves.
