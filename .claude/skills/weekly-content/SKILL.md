---
name: weekly-content
description: Plan, build and stage one week of Sip Munch social content (feed posts, carousels, Reels/motion, Stories, polls, funny cards, real reviews, Google updates) for Han to approve, then hand off to social-publish for scheduling. Use for "plan next week", "Monday batch", "content for the week", "test run", or any request for a mix of posts across several days.
---

# Weekly content (Monday batch)

Han's goal: post **consistently**, keep it **light and fun**, keep **reminding people Sip Munch exists**, with
**variety**. Han reviews everything; nothing is scheduled without an explicit yes.

## 0. Always first
- `TZ=America/Chicago date` and say the Austin date/time. Week = Mon–Sun, Austin time.
- `getScheduledPosts` for the week (brand 7913129). Plan **around** what is already scheduled; never move
  existing posts unless they conflict.
- Check the calendar for holidays/local moments (Thanksgiving, Black Friday, Small Business Saturday, school
  breaks, ACL, SXSW, UT games). Ask Han for holiday hours; never guess them.

## 1. The weekly mix (target)
| Slot | Template | Per week |
|---|---|---|
| Drink spotlight (approved photo) | `styles/spotlight` (still feed + `--anim` Reel) | 1–2 |
| Carousel (education: matcha science, guides, review roundups, behind the bar) | `tools/carousel.mjs` + `styles/slide` | 1 |
| News / countdown / offers | existing poster styles, `styles/card` kind `notice` | as needed |
| Funny / relatable (mostly Stories, motion) | `styles/card` kind `funny` | 2 |
| Real customer review | `styles/card` kind `review` | 1 |
| Interactive Story (poll, this-or-that) | `styles/card` kind `poll` | 2 |
| Google update | spotlight `gbp` format | 1 |
Roughly 3–4 feed posts/Reels, 5–6 Stories, 1 Google update. Funny/quote cards go to Stories first: on
@caphe.inaustin they were the lowest-performing feed posts. News, countdowns and drinks carry the feed.

## 2. Build
- One folder per week: `posters/week/<monday YYYY-MM-DD>/`, one JSON per post, ids `wk<MMDD>-<day>-<slug>`.
- Render: `node render.mjs <spec> --anim` (stills + `_motion.mp4`). Carousels: `node tools/carousel.mjs <file> --anim`.
- Single-drink Reels (Top 10, spotlights): use the **drink-motion** skill (`styles/pop`, cut-out cup + colour world). One drink per video.
- Reels/Stories with a message: use `styles/reel` (multi-scene: 1–2 s HOOK → 1–3 message beats: list/photo/giftcard/notice → END card with logo + CTA; boba-pearl background, wipe transitions, punch-in text, check ticks, confetti). Single-line jokes can stay on `styles/card`.
- Motion is free: CSS keyframes in `_social.mjs` stepped frame by frame → ffmpeg. 6–7 s, no audio
  (music is chosen from Instagram's licensed library when scheduling).
- Look at every render (montage + Read). Fix any `⚠` line before showing Han.
- Photos: real shop photos first. Gemini menu images (`assets/menu-gemini/`, review in
  `docs/content/gemini-image-review.md`) only when verdict is "ready"; crop the Gemini sparkle watermark
  (`cropBottom`); Han must confirm the photo matches the real drink.

## 3. Copy rules (on top of social-publish)
- No prices on social; English only; no "best/#1"; no health promises (say "calm, steady energy", never "no crash").
- Reviews: real, word for word, first name + initial, with source (Google/Yelp). Customer reposts only with permission.
- Matcha numbers only from the lab sheet in Drive › Sip Munch › Brand.
- ALL Stories auto-publish (Han, 2026-11-23: manual reminders are too inconvenient; the Metricool notification did not arrive). Polls become "Reply with your pick 👇" cards instead of sticker polls.

## 3a. Craving copy (Han, 2026-12-01)
Never list ingredients flat. Every ingredient or layer gets a sensory word, in captions, Google text,
alt text AND on-video labels: texture (velvety, silky, fluffy, thick, airy, chewy), flavor (earthy, floral,
toasty, nutty, jammy, sweet-and-salty, bold), temperature (cold, chilled, crisp), color (golden, ruby).
Add a sip journey where it is true ("fruity, then creamy, then smooth matcha"). Stay factual: adjectives
describe real ingredients from the menu files, no health claims, no "best".
Examples: "velvety Shizuoka matcha over silky cold milk and jammy strawberry purée";
"floral jasmine tea, toasty roasted rice and creamy milk"; "silky pandan cream on bold iced coffee".

## 3a-2. No invented store facts (Han, 2026-12-09)
Never state how the cafe operates unless Han confirmed it in writing: ordering options, customizations,
prep steps ("torched in front of you"), ice, sizes, toppings, sweetness levels, services, policies.
A menu-board phrase is not enough to build a how-to post on: the "Order like a regular / choose your ice"
card (Dec 9) was wrong because Sip Munch has one kind of ice. If a post needs an operational fact, ask Han
first or leave it out. Only describe what the photo or clip visibly shows, plus confirmed menu ingredients.

## 3b. References (weekly, 10 min)
Pull 3–5 winning examples before building: Meta Ad Library (facebook.com/ads/library: search cafes/boba brands,
long-running ads = winners), TikTok Creative Center (Top Ads, trending songs/hashtags), Instagram saved collection
"SM refs" (Han saves while scrolling), competitor accounts (@caphe.inaustin, @ti.cafe, @centralchurchcoffee:
read captions + engagement). Borrow structure and pacing, never copy designs, text or music.

## 4. Review page → approval → schedule
- Publish one review page (Artifact) with every post: media, time, network, captions (IG + FB), alt text,
  status "Ready" / "Needs your input", plus a "Needs from you" list at the top.
- After Han approves: upload finals to Drive › Sip Munch › Ready to Post › Week of <date>, share only the
  files being posted, then schedule with the **social-publish** skill and verify with `getScheduledPosts`.
