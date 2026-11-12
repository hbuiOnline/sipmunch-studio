---
name: poster-styles
description: Sip Munch poster style library: turns approved drink photos into designed posters (text overlay, layout, colour) for TVs and social in a consistent batch. Use when asked to "add text to the posters", "design the posters", "use this Pinterest reference", "make it look like this", "new style", "make a batch/series", or after photos are approved and aligned. Also use to add a new style from reference images.
---

# Poster Styles

One **series file** = one batch. Every poster in a batch uses the same style per placement
(same fonts, layout, sizes); each drink brings only its own name, copy and flavour colour.
That is what makes a batch look like a set. Variety comes **between** batches, by choosing
different styles, never within one.

## The library (`templates/styles/`)

| Style | Idea (from Pinterest refs, rebuilt in our brand, not copied) | Best placement |
|---|---|---|
| `bold` | Huge condensed name (Anton), ingredients top-left, taste notes top-right, ✦ divider, angled flavour-colour slab behind the cup | Order-corner portrait TVs (reads across the room), stories |
| `echo` | Name repeated in big serif rows (Fraunces); full name readable on top, repeat slides **behind** the cup; script eyebrow (Allura) | Feed 4:5, square, Pinterest |
| `colorblock` | Flavour colour on top, matcha green below, cup floats across the seam; one colour in `blocks` = mono version | Stories, Reels/TikTok covers |
| `editorial` | Oversized thin type (Be Vietnam Pro 200), (parenthesis) mood tags, airy. Landscape: text column left, cup right | Landscape side TVs, calm feed posts |
| `stack` | 3-word hook ("BANANA / OVER / MATCHA", top layer first) fills the poster as big tinted condensed type; cup overlaps only the lower part of the last word; name solid below; price box on TV | Launch posts, stories, side TVs (landscape) |
| `marquee` | Movie poster: ingredient "credits" on top, "THE ISLAND" over the cup, big "SHIZUOKA" in front of the cup, italic tagline, "Now showing at Sip Munch", "Rated S · Sip approved" badge, "Part I/II/III" laurel. Tall TVs get 2-line title; feed/story switch to a 1-line title automatically | **Trilogies on P1–P3** (chosen for the Shizuoka launch), feed + stories |

English only. No second language unless Han asks.
No fake reviews or star ratings ("Critics say ★★★★★"): write taglines in our own voice.
Use the brand icon only (`assets/brand/logo-icon.png`, from Drive Brand/Logo_Green_Logo_only.png), never the wordmark, so posters stay quiet.

Shizuoka Series names: Island Shizuoka · **Genmai Shizuoka** (was Amber Green, renamed 2026-11-12) · Nana Shizuoka.

## Where photos live (Google Drive)
`Sip Munch/Products/<Series>/` with names `<series>_<drink>_<stage>_v<N>.jpg`, where stage is
`raw` (Gemini download) → `approved` (Claude colour-fixed, Han signed off) → `hero` (flat paper backdrop,
no props: the source for every text-behind-cup style) / `duo` (two-tone backdrop for colorblock).
Never overwrite; bump the version. Full guide + Gemini prompts: `docs/drive-readme.md` (copy in Drive:
"READ ME — naming + Gemini prompts" in the Products folder).

**Cutout rule (learned 2026-11-10):** never cut a clear cup out of a busy studio photo and drop it on a
different colour. The old backdrop shows through the plastic and it looks pasted. Use `hero`/`duo` shots
whose backdrop already matches the poster, and match the poster colour to the measured backdrop.

**Copy rules (learned 2026-11-10 from Han's review):**
- The drink NAME must appear on every poster, whatever the big headline words are.
- "X over Y" headlines describe the drink top-down: the top layer (foam) first. Nana Shizuoka = "BANANA OVER MATCHA", never "MATCHA OVER BANANA".
- Gemini prompt kit lives in `docs/gemini-poster-kit.md` (Drive: Products / "Gemini Poster Kit v3"). Keep both in sync and bump the version in the title.

## Drive layout for finished work (approved 2026-11-12)
```
Sip Munch/
  Ready to Post/<YYYY-MM Campaign>/
    01 Feed 4x5 · 02 Story 9x16 · 03 Square 1x1 · 04 Pinterest 2x3 · 05 Google Business 4x3 · 06 Landscape 16x9
    READ ME (where each file goes + captions + alt text)
  TV/<YYYY-MM Campaign>/
    P1 / P2 / P3 (order corner, portrait) · S1-S2 (side, landscape) · HOW TO SWAP
  Products/<Series>/   (photos: raw → approved → hero)
```
File names: `<series>_<drink>_<format>_v<N>.jpg`. Export JPG q92 (TV 4K files stay < 1 MB).
After uploading, write `posters/series/<batch>.drive.json` with every folder + file ID, so scheduling
reads IDs instead of searching. Full-bleed photos: set `"source": "bleed"` in the series file and run
`tools/extend.py` after `cutout.py`.

## Pipeline (run in order; each step re-runnable)

1. **Photos approved.** Colour fixes are saved per photo as recipes (`assets/*-recolor-final.json`, `tools/recolor.py`, `tools/match_foam.py`). Re-apply them when a full-size version of the same photo arrives.
2. **Align:** `python3 -I tools/align.py assets/align.json` gives every cup the same rim width, centre and table line. Measure `rim_l`, `rim_r`, `base_y` on the original photo; check with `--guides`.
3. **Cut out:** `python3 -I tools/cutout.py assets/cup-shape.json` uses one traced cup outline for the whole series (aligned photos share it). It writes `<name>_cup.png` plus `<name>.json` (bbox, background colour). Check every cutout on a magenta background: no background slivers, no props.
4. **Series file:** `posters/series/<batch>.json`. `shared` holds the copy that is the same for all; `placements` pairs each style with its formats; `items` holds the per-drink data (`name` as 2 words, `desc`, `ingredients`, `tags`, `ink`, `accent`, `blocks`, `topInk`, `price`).
5. **Render:** `node tools/series.mjs posters/series/<batch>.json [--only echo] [--item amber]`.
6. **Look at every output** (montage per style; read the image). Fix collisions in the template, not with one-off hacks, so every future batch benefits. Typical checks:
   - text vs cup, text vs props, logo vs header,
   - the same layout across all items (the cup must sit at the same spot in every poster),
   - nothing outside the safe zones (the QA line must be ✓).
7. **Review gate:** send Han one contact sheet per style. Nothing is scheduled or exported to TVs before he approves.

## Colour rules per drink
- `ink`: deep flavour colour used for type (must read on warm paper; aim for ≥3:1 contrast).
- `accent`: lighter flavour colour for slabs. `blocks`: [flavour, matcha green `#6F9A3A`].
- Matcha foam colour is locked to the approved Shizuoka look; never recolour foam per style.
- Prices only on TV/print formats (the renderer enforces this). Fill `price` in items for TVs.

## Adding a new style from references
1. Name the transferable idea in one line (layout + type + colour move). Never reuse the reference's photo, logo, words or exact composition.
2. Copy the closest style file, keep the `placeCup()` + `cutout()` layering (photo → text → cup → copy), and use only brand fonts (Fraunces, Plus Jakarta Sans, Anton, Be Vietnam Pro, Allura) or add one in `render.mjs` `FONTS`.
3. Render all items of the current series in it, review, then add a row to the table above with "Best placement".

## Known limits
- The photos are ~1200 px wide after alignment; TV renders flag "low-res". Get full-size downloads from Gemini or upscale 4× (Upscayl) before final TV export.
- Cutouts assume the standard Sip Munch clear cup at the aligned scale. New cup sizes need a re-traced `cup-shape.json`.
