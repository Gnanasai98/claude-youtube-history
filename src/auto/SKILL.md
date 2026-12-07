---
name: auto-episode
description: Scheduled, unattended run for The Else. Makes one long video or one Short end to end with Edge TTS and the motion engine, then uploads it PRIVATE. Use only for /auto long|short or a scheduled task that names this file.
---

# Automated episode (The Else)

The owner asked for one long video every 2 days and one Short every day, uploaded private for them to
publish ([SAFE-01]). Run unattended only while `[schedule] skip_gates = true` in `channel.toml`, which records
the owner's "skip it" for these runs ([GATE-00]); the private upload is then their review. If it is false,
stop at each gate as usual. Cadence and voice: `src/channels/the-else/channel.toml`.

Always: `export PP_CHANNEL=the-else PP_WORKSPACE=$HOME/else-ws` and `pip install -q -r requirements.txt`.
Never use vidIQ. Cost rules [COST-01] to [COST-07] still hold: one researcher pass, no reviewer subagents.

## Steps (`long` or `short`)
1. **Check keys.** If `YT_CLIENT_ID`, `YT_CLIENT_SECRET` or `YT_REFRESH_TOKEN` is empty, stop and report it.
2. **Avoid repeats.** `python pp.py auto titles`. If it fails with `invalid_grant`, the weekly token has
   expired: stop and report "re-run get_token.py on your PC and update YT_REFRESH_TOKEN".
3. **Pick a topic** (judgment). A business or money story with one big number, a named company or person,
   and a twist, in the lane of `src/channels/the-else/style_guide.md`. Prefer this week's news (web search),
   otherwise evergreen. Not in the titles from step 2. Title from `title_patterns.md`.
4. `python pp.py pick "<title>" --min 10` (long) or `--min 1` (short).
5. **Research** with web search: 6 to 12 facts, each with its source, into `factsheet.md` in the episode folder.
6. **Write `narration.txt`** to the word budget in `state.json` (long 1,500 to 1,700; short 120 to 150),
   following the style guide. Paragraphs split by blank lines; each paragraph becomes one scene, so keep
   them 1 to 4 sentences (long: 35 to 60 paragraphs; short: 5 to 8). Plain spoken text only, no markup.
   Check it once against the factsheet and the banned list; fix in place.
7. **Write `scenes.py`**: `from engine import *`, then `SCENES = [...]`, one `Scene` per paragraph, using the
   shot vocabulary in `src/channels/the-else/video_rules.md` and the element list in
   `references/elements.md`. Long: each chapter's first scene has `chapter=n` and a `ChapterCard`.
   Short: no chapters; `W`, `H` are 1080x1920, so keep elements inside 1000 px wide.
   Images: only freely licensed ones (Wikimedia Commons, press kits), saved under `pics/` in the episode folder.
8. `python pp.py auto build <slug> --stills`, look at `stills.jpg` once ([COST-06]); fix overlaps or empty
   frames, then `python pp.py auto build <slug>` (voice + render + mix; writes `chapters.txt`).
9. **Metadata** (judgment): write `metadata.json` in the episode folder: `title`, `description` (hook line,
   2-line summary, sources list, the comment question), `tags` (10 to 15), `hashtags` (3; Shorts include
   "shorts"), and for long videos `chapters` = the contents of `chapters.txt`.
10. **Upload private**: `python pp.py stage <slug> video_approved --note "auto run (owner's schedule)"`, then
    `python pp.py publish <slug> --confirm`. Report the title and the Studio link in one short message.

If any step fails twice, stop and report the step and the one-line error. Do not retry uploads.
