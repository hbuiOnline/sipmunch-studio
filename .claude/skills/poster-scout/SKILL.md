---
name: poster-scout
description: Scout design references for a Sip Munch poster (Pinterest, Behance, Dribbble, competitor cafés, award sites) and build a moodboard with the 6–10 best picks and what to borrow from each. Use when the user says "find references", "scout ideas", "moodboard", "what are other cafés doing", or before designing a new poster/campaign.
---

# Poster Scout

Goal: before a poster is designed, find what good looks like for this brief and turn it into
concrete layout decisions for Poster Studio. **References inform; never copy.** Never use a
scouted image inside a poster — only our own photos go in posters.

## Inputs (ask only if missing)
- Brief: item / promo, occasion, format focus (social, TV, both).
- Mood words if the user has them (otherwise derive from the BACKGROUND SYSTEM in
  `sip-munch-visual-studio`: e.g. fruit tea → tropical golden hour, matcha → white studio).

## Search (all free tools — run the queries in parallel)
Use `mcp__Parallel_Search__web_search` or `mcp__Firecrawl__firecrawl_search` (keyless tier).
Run 4–6 queries across these sources:

| Source | Query pattern |
|---|---|
| Pinterest | `site:pinterest.com boba tea poster design <mood>` · `site:pinterest.com matcha menu board design` |
| Behance | `site:behance.net bubble tea branding poster` · `site:behance.net cafe digital menu board` |
| Dribbble | `site:dribbble.com coffee shop instagram post` |
| Real cafés | `<item> instagram post <competitor or "boba shop">` — e.g. Gong Cha, Yi Fang, Tiger Sugar, Kung Fu Tea, local Austin shops |
| Menu boards | `digital menu board design portrait cafe 4k` |

Pinterest blocks scraping of boards, so use search results (titles, image URLs, pin pages),
then `firecrawl_scrape` with `formats:["screenshot"]` only for the 3–4 most promising pages.
Don't use logged-in profiles or try to get around Pinterest's protections.

## Pick the best
Score each candidate 1–5 on: fits the brand palette (greens / warm paper / honey gold),
type hierarchy (one dominant headline), product as hero, works at the target ratio,
readable at a distance (TV). Keep the top 6–10.

## Output
Write `refs/<slug>/moodboard.html`: a grid of cards (thumbnail via the image URL, source
link, score, and a one-line **"borrow this"** note, e.g. "oversized serif name breaking behind
the cup", "price in a gold pill, bottom right"). Then end with a **Design decisions** block that
maps directly to Poster Studio options:

```
template: hero | split | menu-board
theme: light | dark
headline length: ≤ 3 words
photoTop / focus suggestions
CTA wording
```

Show the moodboard to the user (SendUserFile, display: render) and wait for their picks
before moving to `poster-studio`.
