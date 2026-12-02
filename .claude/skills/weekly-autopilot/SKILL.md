---
name: weekly-autopilot
description: The automatic Sunday run for Sip Munch social. Builds, renders, uploads and schedules next week (Mon–Sun) from the rotating style arsenal, writes the scorecard from last week's analytics, publishes the review page and alerts Han. Use when a scheduled task says "weekly autopilot", or Han asks to "run the autopilot" / "build next week automatically".
---

# Weekly autopilot (runs every Sunday ~2:40 PM Austin)

The full reasoning is in `docs/briefs/content-autopilot-brief.md`: read it once per run. This file is the checklist.
Han's standing decision (2026-12-01): **everything posts unless he says stop**. You schedule with autoPublish,
then tell him. Exceptions are held as Metricool drafts (step 6).

## 0. Setup (fresh container)
- `TZ=America/Chicago date`. Say the Austin date/time. Target week = the coming Mon–Sun.
- `npm ci` in the repo, then download the cut-out model if missing (it is too big for git):
  `mkdir -p tools/models && curl -sSL --retry 4 --retry-delay 5 -o tools/models/isnet-general-use.onnx https://github.com/danielgatis/rembg/releases/download/v0.0.0/isnet-general-use.onnx`
- Load the skills: weekly-content, social-publish, drink-motion, poster-studio. Their rules all apply.

## 1. Read the state
- `getScheduledPosts` for the target week (brand 7913129, America/Chicago). Plan around what is there.
- `docs/scorecard.json`: style registry (`status`: active | trial | pending-sample | resting | dropped) + past weeks.
- Drive › Sip Munch › Clips (folder 13wGdGAsIV1JkgCeaBonIItd86toLP8XC): new phone clips since last run.
  Pull frames to see what each clip shows.
- Holidays and local events in the target week. If the shop's hours could change, hold that post and ask.

## 2. Scorecard (last week)
- Instagram Reels: `getAnalyticsDataByMetrics` with IGRE02, 03, 11, 23, 09, 21, 12, 28, 30, 24.
  Feed: IGPO02, 07, 03, 14, 12, 27, 15, 08. Range: last Mon 00:00 → Sun 23:59 Austin.
- Match each post to its style through `docs/scorecard.json` › `posts` (caption start → style). Record per style:
  reach, 3-second skip rate (IGRE30, Reels only), shares, saves, comments.
- From the 4th scored week on, for any style that is in the bottom 2 for both skip rate and shares two weeks
  running, set `status: resting` and say why. Give the best style an extra slot. Never rest `pop` or
  real-clip Reels without asking Han; push-alert him instead.

## 3. Plan the week (same volume as now)
- About 4 feed posts/Reels, 5–6 Stories, 1–2 Google updates. Times follow social-publish. The store opens at
  10 AM: no launch posts before noon.
- Rotation rules:
  - No feed style twice in a row.
  - At least 1 dare / this-or-that (Story or Reel).
  - At least 1 real-clip Reel when new clips exist.
  - One drink per drink post.
  - Up to 2 styles move from `trial` to `active` per week, in the order listed in `docs/scorecard.json`
    › `rollout`.
- Voice: funny and daring, playful dares only, never roasting a customer. No prices on social, English only,
  no "best/#1", no health promises, ingredients only from the menu files.
- Every video opens on motion within 0.3 s (that is where we lose 80–95% of viewers).

## 4. Build
- One folder per week: `posters/week/<monday>/`, one spec per post (ids `wk<MMDD>-<day>-<slug>`).
- Render with `--anim`. Look at frames at full size (see drink-motion step 3). Any ⚠ line is a hard stop:
  fix it, or hold the post.
- Real clips: trim 6–12 s, speed-ramp, add the hook text and end card. Faces: only staff Han has cleared
  (`docs/scorecard.json` › `clearedFaces`). Otherwise hold the post.

## 5. Ship
- Upload finals to Drive › Ready to Post › Week of <Mon date> (create it). Links via the shared-folder trick
  in social-publish. Schedule with `createScheduledPost`: autoPublish true, isAiGenerated false, alt text,
  separate IG and FB captions, Stories with no text.
- Verify with `getScheduledPosts`. Every post must be listed with status PENDING.
- Afterwards, move the files into the week folder.

## 6. Hold instead of publish (draft, flagged on the review page) when
- a ⚠ QA line remains;
- the post states a fact not in the menu files (new drink, hours, offer, closure, holiday);
- a clip shows a face that isn't cleared, or a customer;
- Metricool or Drive fails (also push-alert Han immediately).

## 7. Tell Han
- Publish/update the review page Artifact: scorecard table at the top, "what changed and why", held posts
  first, then every post (media, time, network, IG + FB caption, alt text).
- Commit the week's specs plus `docs/scorecard.json` and push to `main`.
- The run's final message is the alert: "Next week is scheduled (N posts, M held). Review: <link>.
  Reply 'stop <day>' or 'change <day>: …'". Keep it to 3 lines.
