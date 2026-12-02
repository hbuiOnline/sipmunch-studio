# BRIEF — Sip Munch content autopilot + motion style arsenal      v1.0 · 2026-12-01 · owner: Han

## CONTEXT
Sip Munch Cafe is a matcha, boba and Vietnamese coffee cafe in North Austin, owned by Han. Social media runs through
Metricool (brand 7913129, America/Chicago) to Instagram, Facebook and Google Business Profile. Content is built in
the poster studio (`poster-studio/`: Node + Playwright `render.mjs`, templates in `templates/styles/`, skills in
`.claude/skills/`: weekly-content, drink-motion, poster-studio, social-publish). Files go to Drive › Sip Munch ›
Ready to Post › Week of <date>.

Existing motion and still styles (the "arsenal"):
- `styles/pop`: cut-out cup drink motion. Han loves it.
- `styles/reel`: multi-scene hook → message → end card.
- `styles/card`: funny, quote, review, poll and notice cards.
- `styles/spotlight`: photo plus band.
- `styles/slide`: carousels.
- `styles/giftcard`.

Real cut-outs of all Top 10 drinks are in `assets/cutouts/` (free, local ISNet model: `tools/cutout.py`).

What the numbers say (Instagram, Sep–Dec 2026, small sample):
- Real footage won by far. The wedding boba bar Reel reached 488 people, got 23 interactions and kept 32% of
  viewers past 3 seconds.
- Animated Reels reached 82–192 people with 0–1 interactions, and 82–95% of viewers swiped away in the first
  3 seconds.
- In the feed, launches and personality posts won (Genmai Shizuoka: 324 reach, 11 shares; the staff Halloween
  post: 385 reach). Plain offer posters were weakest (gift card: 108 reach, 2 interactions).

Until now Han approved every week in chat. He now wants the system to run itself, add variety bit by bit, learn
which formats work, and only ask him to review.

## GOAL
Every week, publish a varied, on-brand mix of Sip Munch posts that grows reach and shares in North Austin. The
system builds itself from a rotating style arsenal and real shop clips, and learns which formats work, with Han
only reviewing.

## WHY
- Han wants the page to feel active, funny and never boring, while staying recognizably Sip Munch.
- Reach and shares (new locals finding the cafe) matter more than likes.
- The first second decides everything: most viewers leave our animated Reels within 3 seconds. Every video must
  open on movement or something real.
- When trade-offs appear:
  - Brand and accuracy beat volume.
  - Real footage beats animation.
  - Measured results beat taste. Keep what the scorecard proves; drop what it doesn't.
  - Free tools first: Han has not approved any new spending.
- Variety comes from rotating styles, never from breaking the brand system (logo letters, greens/cream/gold, real
  drink photos, Fraunces/Anton/Jakarta type).

## INPUTS & TOOLS
- ✅ **Metricool MCP:** schedule (`createScheduledPost`, autoPublish true), read the calendar
  (`getScheduledPosts`) and analytics (`getAnalyticsDataByMetrics`).
  - IG Reels fields: IGRE02, 03, 11, 23, 09, 21, 12, 28, 30, 24.
  - IG feed fields: IGPO02, 07, 03, 14, 12, 27, 15, 08.
- ✅ **Google Drive:** finals go to Ready to Post › Week of <date>; Brand assets; Products › Top 10 photos.
  - Shop clips arrive in Drive › Sip Munch › Clips (create it if missing).
  - Media links use `uc?export=download`. They need link sharing, via the already-shared folder workaround in
    social-publish.
- ✅ **Poster studio:** `render.mjs --anim`, `tools/cutout.py`, `tools/carousel.mjs`, ffmpeg, Playwright.
- ✅ **Claude scheduled task:** runs Sundays and sends a push alert to Han's phone.
- ⚠️ **GitHub:** the studio is a local git repo with no remote. A scheduled run starts in a fresh container and
  can only use the studio if it is pushed to a private GitHub repo (see ACCESS NEEDED).
- ⚠️ **ISNet model** (178 MB): too big for GitHub. The run downloads it at start (the URL is in the
  `tools/cutout.py` header).
- Inputs:
  - Last week's analytics.
  - New clips in Drive › Clips (staff film about 2 a week: whisking, pours, reactions).
  - Menu facts in `posters/top10/top10-final.json` and the menu.
  - The holiday/local calendar, and what is already scheduled.

## PROCESS
**Stage 0: one-time setup (now, in chat with Han)**
1. Build one sample of each new style. Han keeps, tweaks or drops each one.
   - **This-or-That face-off:** two cut-out cups, VS, a short timer, "Comment 1 or 2 👇".
   - **Build-a-drink stack:** the drink assembles layer by layer.
   - **POV / meme text:** big kinetic captions over a real clip or color background.
   - **Color-switch lineup:** cups flip with per-drink colors; for recaps and teasers, not Top 10 features.
2. Push the studio to a private GitHub repo, create the Drive › Clips folder, and create the Sunday scheduled task.

**Stage 1: weekly build (scheduled, every Sunday ~2:40 PM Austin)**
1. `TZ=America/Chicago date`.
2. Read next week's existing calendar.
3. Pull last week's analytics and write the scorecard: per style, reach, 3-second skip rate (IGRE30), shares and
   saves.
4. Plan Mon–Sun with the weekly-content mix at the same volume as now: about 4 feed posts/Reels, 5–6 Stories and
   1–2 Google updates. Rotation rules:
   - No style twice in a row on the feed.
   - At least 1 real-clip Reel when clips exist.
   - At least 1 dare or this-or-that.
   - 1 drink per drink post.
   - 2 newly approved styles join the rotation each week until all are in.
   - From week 4, the style with the worst skip rate and shares for 2 weeks running gets fixed or rested, and
     the best gets an extra slot.
5. Render everything and check every frame at full size. Collision QA is a hard stop.
6. Upload to Drive, schedule in Metricool with autoPublish, and verify with `getScheduledPosts`.
7. Publish the review page (Artifact) with:
   - The scorecard at the top.
   - Every post's media, time, network, captions and alt text.
   - A "what changed and why" line.
8. Send a push alert: "Next week is scheduled, tap to review. Reply 'stop <day>' or 'change <day>: …'".

**Stage 2: Han reviews (any time before each post)**
- Default: everything posts as scheduled. Han chose "Everything posts" as an explicit waiver of the
  per-post approval gate.
- When Han replies with a change, the run (or the session he replies in) updates or deletes only the posts
  involved.

**Stage 3: learning (inside Stage 1 each week)**
- Keep `docs/scorecard.json` (style → weekly metrics) and promote or demote styles by its numbers.
- Write the decision into the review page so Han sees why the mix changed.

## GUARDRAILS
- Brand and copy (from weekly-content, social-publish, drink-motion):
  - No prices on social. The only exception is the approved gift card tier amounts on Google posts.
  - English only.
  - No "best/#1" claims (the #1 reveal post only with Han's confirmation).
  - No health promises.
  - Real reviews only: word for word, with first name and initial.
  - Real drink photos and cut-outs only; ingredients only from the menu files.
  - AI label off for real photos.
  - White SIPMUNCH logo letters on dark backgrounds, green on light.
- Voice: funny and daring, but playful dares only, no roasting. Tease the situation, never the customer.
  Examples: "Bet you can't pick just one", "Tag the friend who orders the same thing every time".
- Money: free only. No Higgsfield, AI video, paid Metricool upgrade or ads unless Han says yes in chat. Show the
  cost first.
- Publishing: autoPublish by default (Han's waiver). A post is instead **held as a Metricool draft** and flagged on
  the review page when any of these apply:
  - A QA ⚠ line.
  - New facts not in the menu files (new drink, new hours, new offer).
  - A customer or staff face in a clip that Han hasn't cleared.
  - Anything about holidays, closures or hours.
- Never:
  - Post passwords or secrets anywhere.
  - Share Han's email externally.
  - Repost customer content without permission.
  - Move existing posts unless they conflict.
- Stop and ask Han (push alert) instead of guessing when:
  - Metricool or Drive is disconnected.
  - A post failed.
  - Holiday hours are unknown.
  - No clips arrived for 2 weeks (ask once, then continue with motion only).
  - The scorecard says a core rule (like a style Han loves) should be dropped.

## DONE MEANS
- [ ] 4 new style samples were shown to Han. Each one is marked kept, tweaked or dropped in the drink-motion /
      weekly-content skills.
- [ ] The studio is in a private GitHub repo. A fresh session can clone it, download the model, and render
      `posters/pop/sample-matcha-ube.json --anim` with no ⚠.
- [ ] Drive › Sip Munch › Clips exists.
- [ ] The scheduled task exists (Sundays ~2:40 PM Austin) with Metricool + Drive connectors and push alerts on.
      One test run (fire once) produced a full week with no help from Han.
- [ ] Each weekly run:
  - Schedules about 4 feed posts/Reels, 5–6 Stories and 1–2 Google posts, verified in `getScheduledPosts`.
  - Never repeats a feed style back to back, includes at least 1 dare/this-or-that, and uses at least 1
    real-clip Reel when clips exist.
  - Opens every video on motion within 0.3 s.
- [ ] The review page shows the scorecard (reach, skip rate, shares, saves per style) and a "what changed" line.
- [ ] After 4 weeks, there is a written verdict on which styles to keep, fix or drop, backed by the numbers.

## OUTPUT
- Weekly:
  - MP4 9:16 1080×1920 Reels/Stories and 4:5 feed images, in Drive › Ready to Post › Week of <Mon date>.
  - Metricool posts, auto-publishing, with separate IG and FB captions.
  - Review page Artifact link plus a push alert to Han.
  - `docs/scorecard.json` updated.
- One-time: 4 sample videos (sent in chat), updated skills (`drink-motion` + new style skills, `weekly-content`
  rotation rules), and this brief in Drive › Sip Munch › Briefs.

## ACCESS NEEDED
- **A private GitHub repo for the studio** (free). Han creates an empty private repo, e.g.
  `hbuiOnline/sipmunch-studio`, at github.com/new: no README, private. Claude attaches it with push access and
  pushes the studio. The GitHub token in this container is not valid, so Claude can't create the repo itself.
- Connectors on the scheduled task: Metricool and Google Drive (already connected on Han's account).
- Optional: the Metricool team/approval feature needs a higher plan. Not needed with the chosen flow.

## ASSUMPTIONS & OPEN QUESTIONS
- "Claude Duet": unknown product name. We used the Claude app's push alert plus the review page instead. Han can
  name the app he meant.
- "Everything posts" was read as: schedule right away with autoPublish, and Han's replies stop or change
  posts. Held posts (see guardrails) are the exception, because those carry new facts.
- 2 new styles per week means all 4 are in rotation within 2 weeks of approval. Learning restarts each time the
  mix changes, so the first verdicts come about week 4.
- Clips from staff may show faces. Assumed OK for staff who agree; customers only with permission.
- Posting volume stays as now (Han: "same volume, rotate").
