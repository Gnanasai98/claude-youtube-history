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

Always: `export PP_CHANNEL=the-else PP_WORKSPACE=$HOME/else-ws` and `pip install -q -r requirements.txt`.
Episode folder `DIR` = `$PP_WORKSPACE/scripts/<slug>/`. Channel files = `src/channels/the-else/`.

## 1. Topic with proven demand
1. If `YT_CLIENT_ID`, `YT_CLIENT_SECRET` or `YT_REFRESH_TOKEN` is empty, stop and report it.
2. `python pp.py auto titles` (avoid repeats). `invalid_grant` = weekly token expired: stop and report
   "re-run get_token.py on your PC and update YT_REFRESH_TOKEN".
3. Demand: `python pp.py yt search` on the competitors in `channel.toml` (last 30 days) and web search for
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
    from `video_rules.md` and `references/elements.md`. Premium means: something moves on screen every
    2 to 4 s (stagger `at` values), every number is a `Counter` or `Bars`, every named person gets a `Person`
    card with a real photo, and at least one in three long-video scenes uses a real image (`Photo` or
    `Reel`). Long: chapter scenes get `chapter=n` + `ChapterCard`; one `Subscribe` near 60%. Short:
    1080x1920, keep elements within 1000 px wide, the number on screen in the first second.
11. **Images:** `python pp.py auto pics <slug> "<search words>"` (Wikimedia Commons, free licences, saves to
    `DIR/pics/` and writes `DIR/credits.txt`); official press kits are fine too. Sharpness: long videos need
    images at least 1600 px wide; Short backgrounds need portrait images or at least 2560 px wide. If the
    build prints "upscaled ... will look soft", swap that image.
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
