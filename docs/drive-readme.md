# READ ME: Sip Munch product photos

## Folder layout
Sip Munch / Products / <Series> / ← one folder per series (e.g. "Shizuoka Series")

## File naming
`<series>_<drink>_<stage>_v<N>.jpg`, all lowercase with hyphens inside names and underscores between parts.

| Part | Examples |
|---|---|
| series | `shizuoka`, `fruit-tea`, `coffee`, `single` (drink not in a series) |
| drink | `island-shizuoka`, `amber-green`, `nana-shizuoka` |
| stage | `raw` = straight out of Gemini (download button) · `approved` = colour-fixed and signed off by Han · `hero` = clean shot on flat paper backdrop (Shot A) · `duo` = two-tone backdrop (Shot B) |
| v | `v1`, `v2`… (never overwrite; add a new version) |

Examples: `shizuoka_amber-green_raw_v2.jpg` → (colour fix) → `shizuoka_amber-green_approved_v2.jpg` · `shizuoka_nana-shizuoka_hero_v1.jpg`

Rule: save what Gemini makes as **raw** here; Claude turns raw into **approved** and never edits a file in place.

## Gemini prompt: Shot A, clean hero (attach the drink's *approved* photo as image 1)
Image 1 is our approved product photo. Recreate the exact same drink as a clean, isolated hero shot.
KEEP EXACTLY: the cup shape, the white "Sip Munch – Coffee Tea & More" logo (same size and position), the foam colour and texture, the drink layers and colours, the ice, the condensation, and the camera angle (slightly above the rim, looking a little down).
CHANGE:
- Background: one completely flat, seamless warm paper-beige colour (#EFE7DA) for both the wall and the floor. No horizon line, no table edge, no gradient, no texture, no window light or plant shadows.
- Remove ALL props: no leaves, fruit, powder, grains or crumbs. Only the cup.
- Cup centred, full cup visible, taking up about 40% of the frame width, with plenty of empty space above and around it.
- Lighting: soft and even from the upper-left. One soft, natural contact shadow under the cup, falling slightly lower-right. No other shadows.
Portrait 4:5. Highest resolution possible. No text other than the cup logo. No people. Photorealistic premium product photography.

## Gemini prompt: Shot B, two-tone (optional, for colorblock stories)
Same as Shot A, but replace the Background line with:
- Background: a seamless two-tone studio backdrop. The upper half is a flat pastel <FLAVOUR COLOUR>, the lower half is a flat matcha green (#6F9A3A), with a clean straight horizontal line between them at the height of the middle of the cup. The cup stands in front of the line. The light and the cup's transparency naturally pick up both colours.
Flavour colours: Island = pastel lychee pink (#F2B6C3) · Amber Green = warm roasted-rice tan (#DDB27A) · Nana = soft banana yellow (#F3D27A)

## Notes
- Always use Gemini's download button (full size), not copy/paste. TVs need at least 2000 px wide.
- The approved v1 files of Amber Green and Nana are only 665 px wide, so they're fine for social but soft on TVs.
