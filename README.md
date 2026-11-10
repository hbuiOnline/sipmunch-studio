# Sip Munch Poster Studio

One poster spec in, every size out: Instagram/Facebook feed, stories, TikTok, Pinterest,
Google Business, 16:9, the in-store 21"x37" TVs (portrait and landscape) and a printable 21"x37" PDF.
It works like Remotion does for video, but for still posters: HTML/CSS templates rendered with Playwright, plus ffmpeg for motion versions.

## The stack (all free)

| Step | Tool | Video-world equivalent |
|---|---|---|
| Reference scouting | `poster-scout` skill + Parallel Search / Firecrawl (Pinterest, Behance, Dribbble, other cafés) | — |
| Photo prompts | `sip-munch-visual-studio` skill → free editor (Gemini/ChatGPT free, Adobe Express, Photoroom free) | Higgsfield |
| Layout + every size | **`render.mjs`** (Playwright + brand templates) | Remotion |
| Motion versions (Reels/TikTok/TV loop) | ffmpeg slow push-in (`--motion`) | ffmpeg |
| QA | built in: text auto-fit, safe-zone check, low-res photo warning, price rule | — |
| Storage | Google Drive `/Sip Munch/Ready to Post/<week>/` | — |
| Scheduling | Metricool MCP (IG, FB, TikTok, Google Business) | — |
| Optional polish | Canva Free: open a PNG and tweak by hand | — |

## Use

```bash
npm install                                         # fonts (Fraunces, Plus Jakarta Sans)
node render.mjs posters/matcha-launch.json          # sizes listed in the spec
node render.mjs posters/matcha-launch.json --formats story,ig-feed --motion
node render.mjs posters/tv-matcha-board.json --debug   # draws safe zones
```

Output goes to `out/<id>/`: PNG for every format, JPG for social, PDF for print, MP4 with `--motion`,
plus `manifest.json` (which file goes to which network) and `index.html` (contact sheet).

## Files

- `formats.json`: every size, safe zone (story bars, TikTok side rail, TV overscan, IG grid crop) and whether prices show.
- `templates/base.css`: brand tokens (Munch Green, Jewel Green, Honey Gold, Warm Paper, fonts).
- `templates/hero.mjs`: full-bleed product shot with the headline in the open space.
- `templates/split.mjs`: photo plus a green text panel (promos, announcements).
- `templates/menu-board.mjs`: TV/print menu with prices and leader dots; on social it turns into a "lineup" post with no prices.
- `posters/*.json`: one file per poster. See `.claude/skills/poster-studio/SKILL.md` for every field.

## About the 21"x37" TV

21"x37" is a **42-inch 16:9 screen**. 4K portrait is 2160x3840 px, which is exactly the panel's pixel grid,
so nothing gets scaled. A 5% margin keeps text clear of overscan. For a printed poster,
`print-21x37` is 3150x5550 px (150 dpi) plus a 21x37in PDF.

## Brand rules enforced

- Prices only appear on `tv` and `print` formats, never on social.
- No text baked into photos; all copy comes from the spec.
- Instagram feed defaults to 4:5. Side margins survive the 3:4 profile-grid crop.
