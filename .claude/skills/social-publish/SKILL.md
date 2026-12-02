---
name: social-publish
description: Write platform-optimized captions, alt text and Google Business posts for Sip Munch, then schedule them in Metricool from Drive files. Use when asked to "schedule", "post this", "write captions", "set up Metricool", "optimize for SEO", or after a poster batch is approved and exported to Drive.
---

# Social Publish — captions, local SEO, Metricool

Rules verified 2026-11-12 (Instagram Help Center, Google Business Profile guidelines, Metricool Help Center).
Platforms change: re-check the **Platform rules** table every ~6 months or when a post is rejected.

## Date and time: check before every scheduling decision (Han's rule, 2026-11-14)
- Sip Munch runs on **Austin time (America/Chicago)**. The session clock is UTC and can already be "tomorrow".
- Before reading any "today / tomorrow / this morning / tonight", or before creating or moving a post, run
  `TZ=America/Chicago date '+%A %Y-%m-%d %H:%M %Z'` and state the Austin day + time in the reply
  (e.g. "It's Fri 11/13, 11:20 pm in Austin, so tomorrow = Sat 11/14").
- Store hours: opens **10:00 am**. New drinks are ready by about **12:00 pm** on launch day: no launch post
  (any network) before 12:00 pm on the day a drink first goes on sale.
- When moving posts, move only what conflicts; leave the rest as scheduled. Show the before/after table.
- After any change, re-read Metricool (getScheduledPosts) and confirm the final times in Austin time.

## Platform rules

| Platform | Do | Don't |
|---|---|---|
| **Instagram feed** | Hook + keywords in the first ~125 characters (the part shown before "more"). Keywords people search: drink name, "matcha", "boba", "North Austin". A clear CTA (save / tag a friend / which one first?). `📍 Sip Munch Cafe, North Austin` line. **Max 5 hashtags** (Instagram hard limit), specific + local. Alt text on every image. | More than 5 hashtags (post fails or gets limited). Prices (brand rule). Links (not clickable). |
| **Instagram / Facebook Story** | Image only. No caption (Metricool can't publish story text; when every network is a Story, send no text). | Text in the `text` field. Important info in the top 13% / bottom 21% of the image. |
| **Facebook post** | Conversational, keyword-rich natural sentences, local mention, CTA, 1–2 hashtags. Mention what's coming next (series teasers). | Hashtag blocks. Prices. |
| **Google Business Profile** | Use `gmbData.type: "publication"` (an update post with text + image) for local SEO, not a bare `photo`. 80–100 words; keywords + main message first; business name + neighborhood; what it is + why visit. Plain, factual tone. | Phone numbers, emails, URLs or hashtags in the text (posts get rejected). Unprovable claims ("best", "#1", "top-rated"). Prices are fine on GBP but we keep them off unless Han asks. |
| **TikTok** | Realistic AI-generated video must carry TikTok's AI label. | n/a for still posters. |

**AI label:** off by default for still images on Instagram/Facebook (not required by Meta for photos; Han's
decision 2026-11-12). Always confirm the real drink matches the poster before posting.

## Brand context to get right
- **Shizuoka Series** started April 2026 (Double Shizuoka, Coco Cloud, Osmanthus; "Shizuoka Matcha 2.0").
  Island, Genmai and Nana Shizuoka (Nov 2026) are **new flavors joining it**, not a new series.
- "Shizuoka" = the matcha's origin (Shizuoka, Japan), Han's **credibility point**: say "matcha from Shizuoka, Japan"
  in every matcha post and Google update. Never invent other sourcing claims (grade, farm, "ceremonial") unless Han confirms.
- Before writing captions, check past posts for running series, hashtags and names so new posts continue the story.

## Caption formulas (Sip Munch voice: warm, playful, local, no prices)

**Instagram**
```
<Hook with keyword + drink name, ≤125 chars> 🎬
<1–2 sentences: what's in it, sensory words>
<Series / next drop teaser if any>
<CTA question or "save this">
📍 Sip Munch Cafe, North Austin
#<3–5 hashtags: 1 brand + 1 drink/category + 1–2 local + 1 niche>
```
**Facebook**: 2–4 short sentences, same facts, local + CTA + 1–2 hashtags.
**Google Business**: 80–100 words, starts with "New <category> at Sip Munch Cafe in North Austin: <Drink>.", no hashtags/phone/links.
**Alt text**: what is literally visible: drink, layers, colours, cup with Sip Munch logo, props. Natural keywords, ≤ 2 sentences.

Hashtag bank: brand `#sipmunchcafe` (used since April 2026, keep consistent) · origin `#shizuokamatcha` · local `#austinboba #northaustin #austinfood #austincoffee #atxeats` ·
category `#matcha #matchalatte #bubbletea #vietnamesecoffee` · series `#shizuokaseries`.

## Metricool mechanics (Starter plan since 2026-11-19: unlimited posts)
- No monthly post cap any more. Google Drive is linked in Metricool, but the MCP still rejected `/file/d/…/view` links (2026-11-20).
- Always use a public direct link: share the single file
  "anyone with the link → viewer" (Drive `share_file`, `permissionId: anyoneWithLink`), then pass
  `https://drive.google.com/uc?export=download&id=<FILE_ID>` in `media`. Metricool copies it to its own storage
  (verified 2026-11-12). Share only the files being posted.
- File IDs live in `posters/series/<batch>.drive.json`. The schedule lives in `posters/series/<batch>.schedule.json`.
- Brand: blogId `7913129`, timezone `America/Chicago`. Use `getBestTimeToPostByNetwork` per network per week;
  post each network at its own peak (Han's data 2026-11: Instagram ~7 pm, Facebook ~10 am / noon Wed).
- One Metricool post per network when times differ. Stories: `instagramData.type: "STORY"`, `facebookData.type: "STORY"`, empty text.
- **Approval gate:** show Han the full schedule (date, time, network, file, caption) and get an explicit yes before `createScheduledPost`. Report every `plannerUrl` after.

## Quota strategy (decided 2026-11-13)
- November 2026: keep as scheduled (20/20: separate IG + FB posts at each network's best time).
- **From December 2026: Instagram only via Metricool, auto-shared to Facebook** (Han turns on Accounts Center →
  Sharing across profiles for posts + stories) + Google Business via Metricool. ≈2 Metricool posts per drop.
  Before the first December schedule, confirm Han has enabled auto-sharing; otherwise FB gets nothing.
- Posts made manually in the IG/FB apps or Meta Business Suite do not count toward Metricool's 20.

## Checklist before scheduling (all must pass)
- [ ] Post count fits the month's remaining Free quota (or Han approved going over).
- [ ] Instagram: ≤5 hashtags, keyword hook in first line, CTA, location line, alt text.
- [ ] Facebook: ≤2 hashtags, natural keywords, CTA.
- [ ] Google Business: publication type, 80–100 words, no phone/email/URL/hashtag/"best".
- [ ] Stories: no text.
- [ ] No prices on social. Drink names spelled as approved.
- [ ] Media links open publicly (curl the uc link → `200 image/jpeg`).
