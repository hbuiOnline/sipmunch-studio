---
name: poster-studio
description: End-to-end Sip Munch poster pipeline — brief → references → photo → one spec → every size (IG/FB feed 4:5, square, story 9:16, Pinterest, Google Business, 16:9, in-store TV 21x37 portrait/landscape, printed 21x37) → QA → Google Drive → Metricool schedule. Use for "make a poster", "promo for <item>", "TV menu board", "post this to Instagram/TikTok/Facebook", "resize for all platforms".
---

# Poster Studio

Free stack only: the user has **no Higgsfield** and **Canva Free** (Canva's resize, brand
templates and bulk autofill are paid → Poster Studio replaces them). Never spend money or
credits without asking first.

## 1. Brief
Collect: item/promo, headline (≤ 3–4 words), sub line, CTA, price (TV/print only), dates,
which formats (`social`, `tv`, `print`, or specific keys from `formats.json`), post date/time.
Item names + prices come from the menu in `sip-munch-visual-studio`.

## 2. References (optional, recommended for new campaigns)
Run the `poster-scout` skill. Carry its Design decisions into the spec.

## 3. Photo
- Best: real product photo from the shop (Drive `/Sip Munch/Raw/`), ≥ 2400px wide for TV.
- Clean-up/background swap: run `sip-munch-visual-studio` for the prompt, then a **free**
  editor (Google Gemini / ChatGPT free image edit, Adobe Express free background remover,
  Photoroom free tier). No text in the photo — text is added here.
- Save into `assets/`. The renderer warns if a photo is too low-res for a format.

## 3b. Designed posters (styles)
For launches and batches, use the `poster-styles` skill (series file → `tools/series.mjs`). The single-spec flow below stays for quick one-offs.

## 4. Spec → `posters/<id>.json`
```json
{
  "id": "dragon-twist-nov",            // file-safe, used for output names
  "template": "hero",                  // hero | split | menu-board
  "theme": "light",                    // hero: light (paper scrim) | dark (green scrim, white type)
  "image": "../assets/dragon-twist.jpg",
  "eyebrow": "Fruity Green Tea",
  "headline": "Dragon\nTwist",         // \n forces a line break
  "sub": "Mango & dragon fruit green tea.",
  "cta": "Order at the counter",
  "price": "6.29",                     // shown ONLY on tv/print formats (brand rule)
  "formats": ["social", "tv"],
  "photoTop": "30%",                   // push photo down in portrait if shot has no open space on top
  "focus": { "portrait": "50% 70%", "landscape": "50% 60%" },
  "overrides": { "story": { "sub": "shorter line for stories" } },
  "items": [ { "name": "", "price": "", "desc": "", "tag": "New" } ],   // menu-board only
  "caption": "post caption for Metricool"
}
```

## 5. Render + QA
```
node render.mjs posters/<id>.json                 # formats from the spec
node render.mjs posters/<id>.json --formats story,ig-feed --motion   # + 6s MP4s for Reels/TikTok
node render.mjs posters/<id>.json --debug         # draws the safe zones
```
Read every QA line. Layout blocks marked `[data-box]` are collision-checked: any "overlap" or "runs off the canvas" note is a hard stop.
Then inspect every social size at FULL size (not just thumbnails), especially the bottom third (CTA, logo, small print) — the 2026-11-23 gift card post shipped with an overlapping CTA because only a thumbnail was checked. `⚠` notes (overflow, safe-zone, low-res photo, shrunk headline) must be
fixed with a per-format `overrides` entry or shorter copy, not ignored. Then **look** at the
PNGs (montage them and Read the image) before showing the user. Send the contact sheet
`out/<id>/index.html` or the PNGs with SendUserFile.

## 6. Deliver
- **TV:** `out/<id>/*_tv-*.png` → USB stick / the TV's signage app. Portrait = rotate the
  TV 90° and play the 2160x3840 file; most 42" TVs accept 4K PNG/JPG or use the MP4.
- **Print:** `*_print-21x37.pdf` (21x37in, 150dpi) → print shop.
- **Social:** upload the JPGs (and MP4s) to Google Drive `/Sip Munch/Ready to Post/<YYYY-Www>/`
  with `mcp__Google_Drive__create_file` (file reference: `sha256:<hash>:<abs path>`,
  `disableConversionToGoogleType: true`). Ask once before the first upload.

## 7. Schedule in Metricool (brand "Sip Munch Cafe", blogId 7913129, tz America/Chicago)
Connected: Instagram, Facebook, TikTok, Google Business Profile.
- Use `out/<id>/manifest.json` → `networks` to choose which file goes where:
  `ig-feed` → instagram POST + facebook POST · `story` → instagram STORY + facebook STORY ·
  `story` MP4 → instagram REEL / tiktok · `gbp` → gmb photo.
- `media` = the Drive file URL (Metricool pulls Drive files if Drive is linked in Metricool;
  otherwise any public URL).
- No time given → `getBestTimeToPostByNetwork`.
- **Always show the full post plan (network, type, file, caption, date) and get an explicit
  yes before `createScheduledPost`.** Use `draft: true` if the user wants to review in Metricool.
- Prices never appear in social captions or images. AI label: off by default for still images (Han's choice, not required by Meta for photos); confirm the real drink matches the poster.
