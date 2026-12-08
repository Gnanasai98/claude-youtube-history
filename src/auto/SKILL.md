---
name: auto-episode
description: Scheduled, unattended run for The Else. Makes one long video or one Short end to end with Edge TTS and the motion engine, then uploads it PRIVATE. Use only for /auto long|short or a scheduled task that names this file.
---

# Automated episode (The Else)

The owner asked for one long video every 2 days and one Short every day, uploaded private for them to
publish ([SAFE-01]). Run unattended only while `[schedule] skip_gates = true` in `channel.toml`, which records
the owner's "skip it" for these runs ([GATE-00]); the private upload is then their review. If it is false,
stop at each gate as usual.

**Quality bar (owner's standing order, 2026-12-08):** best output, proper research, premium visuals, built
for views and subscribers. So these runs use the full YouTube skills below, not cheap mode ([COST-04] is
lifted for `/auto`; the other COST rules still hold). Never use vidIQ.

**Skills map (owner's order, 2026-12-08: use the YouTube skills on every run).** Each step below runs the
named skill's own steps, unattended:

| Step | Skill |
|---|---|
| 1.3 topic | `/ideate` (`src/ideas/SKILL.md`) |
| 1.4 title, 4.14 metadata | `/seo`, `/metadata` (`src/publish/SKILL.md`) |
| 2.6 hook, 2.7 script | `/hook` + `/script` full mode (`src/script/SKILL.md`); if the `yt-script` skill is installed, also run it on the topic and keep whichever hook scores best |
| 4.13 thumbnail | `/thumbnail` (`src/publish/SKILL.md`), rendered with `auto build --thumb` |
| 4.15 upload | `/publish` (private, [SAFE-01]) |
| voice, scenes, render | `/audio`, `/storyboard`, `/video` are replaced by `auto build`: they drive the Past Pages animation engine, not this channel's footage-and-captions style |

Always: `export PP_CHANNEL=the-else PP_WORKSPACE=$HOME/else-ws` and `pip install -q -r requirements.txt`.
Episode folder `DIR` = `$PP_WORKSPACE/scripts/<slug>/`. Channel files = `src/channels/the-else/`.

## 1. Topic with proven demand
1. If `YT_CLIENT_ID`, `YT_CLIENT_SECRET` or `YT_REFRESH_TOKEN` is empty, stop and report it.
2. `python pp.py auto titles` (avoid repeats). `invalid_grant` = weekly token expired: stop and report
   "re-run get_token.py on your PC and update YT_REFRESH_TOKEN".
3. **Queued topic first:** if `src/channels/the-else/topic_queue.md` has a row for today's date (IST) and
   this format, use its title and notes and skip the search below (notes starting with SKIP: stop the run
   and report "made by hand today"). Otherwise, demand: `python pp.py yt search` on the competitors in `channel.toml` (last 30 days) and web search for
   this week's business news (if `yt search` says the API key is missing, use web search
   and the competitors' channel pages instead). Score 5 candidates with `src/ideas/references/ideate.md` (demand, outlier
   evidence, timeliness, fit with `style_guide.md`) and take the best one not already on the channel.
4. Title: 3 options from `title_patterns.md` scored with `src/publish/references/seo-playbook.md`; keep the best.
   `python pp.py pick "<title>" --min 10` (long) or `--min 1` (short).

## 2. Research and script (`src/script/SKILL.md` roles, full mode)
5. **Research:** a sub-agent runs `src/script/roles/researcher.md` -> `DIR/factsheet.md`. Long: 20+ facts;
   Short: 8+. Every number needs a primary or two independent sources (filings, earnings calls, court
   records, major outlets); mark estimates as estimates.
6. **Hook:** `src/script/references/hook.md` -> 5 variants in `DIR/hooks.md`; use the lowest drop-off risk.
7. **Outline and write:** `roles/outliner.md`, then `roles/writer.md` with
   `src/script/references/retention-scripting-guide.md` and `style_refs/`. Run `python pp.py stats`; fix flags.
8. **Review:** long: `fact_checker.md`, `retention_editor.md`, `style_editor.md` in parallel; short:
   `combined_reviewer.md`. Revise once, re-run stats. Never skip this to save time.
9. **Narration:** the final draft as plain text in `DIR/narration.txt`, paragraphs split by blank lines;
   each paragraph is one scene, so keep them 1 to 4 sentences (long: 40 to 60; short: 5 to 8). Words to
   budget in `state.json`. Spell numbers the way they should be heard ("$3.79 billion").

## 3. Premium visuals
10. **Scenes:** `DIR/scenes.py` with `from engine import *` and `SCENES = [...]`, one `Scene` per paragraph,
    from `video_rules.md` and `references/elements.md`. Real footage is the backbone (as on MagnatesMedia
    and ColdFusion); graphics sit on top of it. So every scene has a moving background: a `Reel` of stock
    clips (step 11), or a `Photo` with slow zoom when no clip fits. Every number is a `Counter` or `Bars`,
    every named person a `Person` card with a real photo. Long: chapter scenes get `chapter=n` +
    `ChapterCard`; one `Subscribe` near 60%.
    **Shorts** (1080x1920): the hook lands in the first second with picture, on-screen number and voice
    together; `Reel(..., beat=1.5)` so the picture changes every 1 to 2 s; one big number or word per scene
    in the top third (y about 450), elements within 1000 px wide; word-by-word captions are added
    automatically in the lower third, so leave that area clear. End on the payoff so it loops.
11. **Footage and images.** Clips: `python pp.py auto broll <slug> "<search words>" --n 4` (Pixabay or Pexels
    with a key, else Wikimedia Commons with none; free licences; portrait first for Shorts) -> `DIR/clips/`. Search concrete things the line
    talks about ("stock trader screens", "warehouse store aisle", "bitcoin chart"). Photos:
    `python pp.py auto pics <slug> "<search words>"` (Wikimedia Commons) -> `DIR/pics/`; official press kits
    are fine too. Both write `DIR/credits.txt`. Long videos need images at least 1600 px wide; Short
    backgrounds need portrait images or at least 2560 px wide. If the build prints "upscaled ... will look
    soft", swap that image. No news-broadcast clips (copyright claims). Watch one frame of every clip and
    drop any that is off topic (people talking to camera, logos, travel vlogs). When the story is about a
    price move, add a real candle chart: `python pp.py auto chart <slug> BTCUSDT "<UTC start>" --count 60`
    (crypto, from Binance) or `auto chart <slug> prices.csv` (any market) -> a clip for a `Reel`. If photo
    search is rate-limited, use clips and charts for every background instead.
    **Owner-approved Short style (2026-12-08, the Bitcoin $2.3B Short):** 35 to 45 s; the headline number
    counts up in the first second as it is spoken; a moving background in every scene (clips and real
    candle charts, cut every 1.5 s, a whoosh on each cut); word-by-word captions; ding on every number.
    Every daily Short follows this.
    **Owner-approved long-video signature style (2026-12-08, the Costco preview):** every long video uses
    all of these (elements in `references/elements.md`): `LEDGER` money tracker in scenes.py, with a `tally`
    on every scene where money moves in or out of the story; at least 3 `Flow` money diagrams (wherever money
    passes between parties); every spoken number is a `Counter`, `Bars` or `Line` with `cue=` on the word;
    a new picture or element at least every 4.5 s (Reels, cues; punch-ins fill the rest); top-right corner
    kept clear for the Ledger. Before the full render, `auto build <slug> --only A-B` on one chapter and
    check a few frames.
12. `python pp.py auto build <slug> --stills` and look at `stills.jpg` once ([COST-06]): fix overlaps, empty
    frames, cut-off text. Then `python pp.py auto build <slug>`: it renders 1080p 30 fps and writes a
    1440p upload master (2560x1440, Short 1440x2560) so YouTube serves its sharper codec.

## 4. Packaging and upload
13. **Thumbnail** (long only): follow `src/publish/references/thumbnail-ctr-guide.md` and `art/ART_STYLE.md`.
    Write `DIR/thumb.py` defining `THUMB = Scene([...])` (one face or object photo, one huge number, at most
    4 words), then `python pp.py auto build <slug> --thumb` -> `DIR/thumbnail.png`.
14. **Metadata:** `src/publish/references/seo.md` and `metadata.md` -> `DIR/metadata.json`: `title`,
    `description` (hook line, 2-line summary, sources and image credits, the comment question), `tags`
    (10 to 15), `hashtags` (3; Shorts include "shorts"), long: `chapters` = `chapters.txt`,
    `thumbnail` = the PNG path.
15. **Upload private:** `python pp.py stage <slug> video_approved --note "auto run (owner's schedule)"`, then
    `python pp.py publish <slug> --confirm`. Report the title and the Studio link in one short message.

If a step fails twice, stop and report the step and the one-line error. Never retry an upload.
