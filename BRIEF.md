# BRIEF — Sip Munch Weekly Poster System            v1.0 · 2026-11-10 · owner: Han

## CONTEXT
Sip Munch Cafe is a Vietnamese-owned boba tea and coffee shop in North Austin, TX. You are running its
poster workflow for social media and the in-store TVs.

What already exists:
- **Poster Studio** (this repo): `render.mjs` turns one JSON spec into every size (social, TV, print),
  auto-fits copy, checks safe zones, and adds MP4s with `--motion`. Templates: `hero`, `split`, `menu-board`.
  Brand colours, fonts and the price rule are built in. Skills: `poster-studio` (pipeline) and `poster-scout` (references).
- **Brand + menu + photo rules:** `sip-munch-visual-studio` skill (colours, Fraunces / Plus Jakarta Sans,
  background system per drink category, full menu with prices).
- **Captions/scheduling:** `sip-munch-instagram-director`. Video work: `sip-munch-reel-studio`.
- **Metricool** brand "Sip Munch Cafe" (blogId 7913129, America/Chicago): Instagram, Facebook, TikTok,
  Google Business Profile.
- Han **cancelled Higgsfield** and uses **Canva Free**, so the workflow is free-only.
- POS is **Chowbus** (no API). Square is used only for staff scheduling/payroll. Sales data is **out of scope for v1**.

In-store screens (all 42" 16:9 panels; 21x37in portrait = 2160x3840, 37x21in landscape = 3840x2160):

| ID | Where | Orientation | Today | New content |
|---|---|---|---|---|
| P1 | Order corner, left | Portrait | "New Ceremonial Matcha" (whisk) | **Weekly feature slot** (matches that week's social) |
| P2 | Order corner, middle | Portrait | "Matcha 2.0 / Shizuoka Series" (3 cups) | Redesigned once, then fixed until retired |
| P3 | Order corner, right | Portrait | "Avocado Cloud" (avocado + coconut milk) | Redesigned once, then fixed until retired |
| L1 | Order corner | Landscape | 6 combos | **Top 10 drinks** menu board with prices |
| S1, S2 | Side of counter, seating | Landscape | YouTube Asia scenery (keeps switching away) | Looping slides: this week's promo · add-on upsell · follow us + QR · brand story |
| B1 | Back of store, larger | Portrait | Rotating drink video | MP4 loop of 8–12 drink slides incl. new drinks |

Delivery to the TVs is by **USB stick**.

## GOAL
Every week, produce and get approval for one on-brand batch (3 feed posts, 3 stories, plus the in-store TV
refresh), then schedule the social posts in Metricool and hand Han a ready-to-copy USB pack.

## WHY
Han wants **consistency** first: posting every week without a last-minute scramble. Next come **engagement
growth** and **in-store upsell** (add-ons, new drinks). When trade-offs come up:
- Brand consistency beats volume. Three great posts are better than five rushed ones.
- Free tools come first. Never spend money or credits without asking.
- In-store and social should tell the same story each week, so a customer who saw the post sees it on the TV.
- The TVs must be set-and-forget. The YouTube setup failed because staff had to babysit it.

## INPUTS & TOOLS
Inputs:
- Weekly photos: Google Drive `/Sip Munch/Raw/<YYYY-Www>/`, dropped by Han or staff by Sunday night.
- Menu, prices and descriptions: `sip-munch-visual-studio` menu table.
- Logo: `assets/logo.png` (⚠️ Han to provide). The SM monogram is used until then.

Tools:
- ✅ Poster Studio (`render.mjs`, Playwright + ffmpeg) does layout, every size, QA and MP4 loops.
- ✅ `sip-munch-visual-studio` writes photo-edit prompts; Han runs them in a **free** editor (Gemini, ChatGPT free, Adobe Express, Photoroom free).
- ✅ Parallel Search / Firecrawl (keyless) power `poster-scout` reference scouting.
- ✅ Google Drive stores Raw photos, Ready to Post, TV packs and Briefs.
- ✅ Metricool does scheduling and best-time lookup, and provides engagement metrics for the weekly review.
- ✅ Gmail is available if Chowbus ever emails reports (future).
- ❌ (paid) Higgsfield: cancelled, do not use. ❌ (paid) Canva Pro features (resize, brand templates, bulk autofill): not available. Canva Free is OK for manual touch-ups only.
- ⚠️ GitHub: a private repo holds this project.

## PROCESS
Each stage can be re-run on its own.

1. **Plan (Monday morning).**
   - Input: Raw photos, last week's Metricool engagement, menu.
   - Output: a one-page plan with 3 feature topics. One of them is the **feature of the week**, shown on social and on P1/S1/S2/B1. Each topic gets a headline, sub-line, CTA, caption, a post time (Metricool best time) and the photo chosen.
   - Mix: about 1 new/featured drink, 1 classic/best-known drink, and 1 add-on or brand-story post.
   - Gate: **Han approves the plan** (one message).
2. **Photos.** For each chosen photo, output the free-editor prompt from `sip-munch-visual-studio`. Han edits it and saves the result back to Raw. Skip this stage if the photo is already clean.
3. **Render.**
   - One spec per topic. Use `--formats ig-feed,story --motion` for social.
   - TV: P1 is the feature (portrait). S1/S2 is a landscape slide loop. B1 is a portrait loop. Re-render L1/P2/P3 only when items or prices change.
   - Fix every QA ⚠ before showing. Look at the PNGs yourself.
4. **Batch review.**
   - Send Han one contact sheet: 3 posts, 3 stories, the TV slides, the captions and the schedule.
   - Gate: **Han approves the batch.** Make any edits, then re-show only what changed.
5. **Publish.**
   - Upload to Drive `/Sip Munch/Ready to Post/<YYYY-Www>/`.
   - Schedule in Metricool: feed → instagram POST + facebook POST; story still → instagram STORY + facebook STORY; story MP4 → TikTok (and an IG Reel if Han wants it).
   - Report each `plannerUrl`.
6. **USB pack.**
   - Drive `/Sip Munch/TV/<YYYY-Www>/` gets one folder per TV ID (P1…B1), each holding a single file named so the TV plays it on loop.
   - Include a 5-line "how to swap" note.

## GUARDRAILS
- Brand rules live in `sip-munch-visual-studio`: colours, fonts, background by drink category, product integrity, and no text inside photos.
- **Prices appear on TV/print only, never on social posts, stories or captions.** The renderer enforces this; don't override it.
- Money is free-only. If any step would need a paid tool, credits or a paid plan, stop, show the free option next to the paid one with its cost, and ask.
- Irreversible actions:
  - Scheduling in Metricool needs **batch approval** (stage 4).
  - Uploading to Han's own Drive is allowed without asking each time.
  - Never publish immediately, never boost or pay for ads, never delete existing Metricool posts.
- AI label: not required for still images on Instagram/Facebook; Han's choice (2026-11-12) is to leave it off. TikTok video that is realistic AI content does need its AI label. Always make sure posters match the real drink.
- Never use scouted reference images inside posters. References are for inspiration only.
- Never put Chowbus, Square or other passwords in chat, code or Drive.
- Stop and ask instead of guessing when:
  - a photo is missing or too low-res for TV (the renderer warns below about 0.75x),
  - an item or price is not in the menu,
  - a QA warning can't be fixed by shortening copy,
  - Metricool returns an error.

## DONE MEANS
- [ ] 3 feed posts at 1080x1350 JPG (≤8 MB each) and 3 stories at 1080x1920 (JPG + 6s MP4), all with zero QA warnings.
- [ ] Each social post has a caption in brand voice with no price.
- [ ] TV files for this week:
  - P1 feature at 2160x3840 PNG.
  - S1/S2 at 3840x2160 MP4 loop: 4 slides of 8s each (promo, add-on upsell, follow + QR, brand story).
  - B1 at 2160x3840 MP4 loop: 8–12 slides of 6s each.
  - L1/P2/P3 re-rendered only if menu or prices changed.
- [ ] Han approved the batch in this session before anything was scheduled.
- [ ] All files are in Drive `Ready to Post/<week>` and `TV/<week>/<TV-ID>/`.
- [ ] 6 posts are scheduled in Metricool (America/Chicago) at best-time slots across the week, and their planner links are reported.
- [ ] A short weekly note covers what was posted, last week's top post by saves/reach from Metricool, and one suggestion for next week.

## OUTPUT
- Drive `/Sip Munch/Ready to Post/<YYYY-Www>/`: `<id>_ig-feed_1080x1350.jpg`, `<id>_story_1080x1920.jpg|mp4`, `captions.md`.
- Drive `/Sip Munch/TV/<YYYY-Www>/P1|S1|S2|B1|L1|P2|P3/`: one PNG or MP4 per folder, plus `HOW-TO-SWAP.txt`.
- Metricool: 6 scheduled posts with planner links listed in chat.
- GitHub repo: `posters/<YYYY-Www>-*.json` specs committed, so any week can be re-rendered.

## ACCESS NEEDED
- **Logo file** (PNG with transparent background): Han, free.
- **Google Drive linked inside Metricool** so Metricool can pull Drive media: free, in Metricool settings.
- **QR targets**: Instagram/TikTok handles (known: @sipmunchcafe), Google review link, Wi-Fi name if shown. Han confirms.
- **TV settings (one time per TV)**, which fixes the "screen switches to something else" problem:
  - turn off HDMI-CEC (Anynet+/Simplink/Bravia Sync) and auto input switching,
  - set the power-on input to USB,
  - turn on USB media autoplay with repeat,
  - turn off eco/auto-off timers.
  - Free. Model-specific steps follow once Han shares the TV brand.
- **Chowbus sales (future)** has three free-to-cheap paths, in order of preference:
  1. Ask the Chowbus CSM for a scheduled emailed sales report, which Gmail can read. Possible fee.
  2. A weekly manual CSV export (about 2 minutes) into Drive `/Sip Munch/Sales/`.
  3. A Playwright script that runs **on Han's own computer** with a saved login session (not in the cloud). It needs Chowbus's terms checked first and breaks when their site changes.
  - Firecrawl/cloud scrapers are not recommended, because they'd hold the POS login.

## ASSUMPTIONS & OPEN QUESTIONS
- **Top 10 drinks (draft, Han to edit):** Strawberry Matcha $6.99 · Tiger Boba Matcha $7.49 · Matcha Latte $6.95 · Salted Coffee $6.39 · Pandan Coffee $6.39 · Tiger Boba $6.59 · Salted Oolong $6.39 · Dragon Twist $6.29 · Crimson Lychee $6.29 · Kumquat Sugarcane $7.59. Picked as a spread across matcha, coffee, milk tea, fruit tea and sugarcane; no sales data was used.
- **Avocado Cloud** isn't in the menu table. Assumed to be Special Blend (Avocado), $8.49+, until Han confirms the name and price.
- **Shizuoka Series** drinks (Coco Cloud, Double Shizuoka, Osmanthus) are missing prices in the menu table. Han to confirm.
- **Side TVs:** Han said a static image is fine; an MP4 loop of 4 slides was chosen because it covers all 4 content types Han picked. Fallback: two static PNGs, S1 = promo + upsell, S2 = QR + brand story.
- **Back TV (B1)** is assumed to be a 4K 16:9 panel in portrait (2160x3840). If it's 1080p, the MP4 is downscaled automatically.
- **Weekly run** happens Monday morning (Central). Posts are spread Tue–Sun at Metricool best times unless Han names days.
- **Feature of the week** goes on P1, S1/S2 and B1, so in-store matches social.
- **Reels** from story MP4s are off by default; Han turns them on per week.
