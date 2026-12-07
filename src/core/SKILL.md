---
name: youtube-history-pipeline
description: Router for the history-channel video pipeline. Use for /report /ideas /pick /script /revise /approve /audio /storyboard /video /publish /status, and the upstream advisory commands (/audit /strategy /calendar /monetize /analyze /competitor /ideate /hook /seo /metadata /thumbnail /shorts /repurpose /youtube). Each command runs one stage, then stops at its approval gate.
---

# Pipeline router

Read this file, then ONLY the feature SKILL.md for the command you were given. Do not read other features.

| Command | Feature skill | Code it runs first |
|---|---|---|
| `/report` | `src/research/SKILL.md` | `python pp.py report` |
| `/ideas [theme]` | `src/ideas/SKILL.md` | none (uses the latest report) |
| `/pick <n or title>` | `src/ideas/SKILL.md` | `python pp.py pick "<title>"` |
| `/script` | `src/script/SKILL.md` | `python pp.py status`, then `stats` after each draft |
| `/revise <notes>` | `src/script/SKILL.md` (revise section) | `python pp.py stats` |
| `/approve` | this file (below) | `python pp.py approve` |
| `/audio` | `src/audio/SKILL.md` | `python pp.py audio` |
| `/storyboard` | `src/storyboard/SKILL.md` | `python pp.py beats`, `render <slug> stills` |
| `/video [preview]` | `src/video/SKILL.md` | `python pp.py render <slug> ...` |
| `/publish` | `src/publish/SKILL.md` | `python pp.py publish` (dry run first) |
| `/status` | this file | `python pp.py status` |
| `/auto long\|short` | `src/auto/SKILL.md` | `python pp.py auto titles`, `auto build <slug>` |
| `/compare-video` `/compare-channel` `/compare-channel-strats` | `src/compare/SKILL.md` | `python pp.py compare ...` |

### Advisory commands (from upstream claude-youtube; no gate, no stage change)
They write one file and stop. Each reads `src/core/references/upstream-map.md` for paths and context.

| Command | Feature skill |
|---|---|
| `/audit` `/strategy` `/calendar` `/monetize` | `src/growth/SKILL.md` |
| `/analyze` `/competitor` | `src/research/SKILL.md` |
| `/ideate` | `src/ideas/SKILL.md` (ends at gate 1) |
| `/hook` | `src/script/SKILL.md` |
| `/seo` `/metadata` `/thumbnail` | `src/publish/SKILL.md` (standalone section) |
| `/shorts` `/repurpose` | `src/shorts/SKILL.md` |
| `/youtube <sub-skill>` | upstream alias for any of the above (and `script`) |

If a message is not one of these commands, ask which command is meant instead of improvising.

## Channel
The active channel is `src/channels/$PP_CHANNEL/` (default `past-pages`). Its `channel.toml` holds
competitors, voice, lengths and defaults. Its markdown files hold the voice (`style_guide.md`),
art (`art/ART_STYLE.md`), titles (`title_patterns.md`) and motion rules (`video_rules.md`).
Those files win over any generic reference in this repo.

## Gates (home of the GATE rules)
- **[GATE-00]** Never skip a gate unless the owner says "skip it". Each gate ends in a `*_review` stage
  and only `/approve` moves past it.

| ID | Gate | Waits at | Owner's answer |
|---|---|---|---|
| **[GATE-01]** | Report and title ideas | after `/report` or `/ideas` | picks a title (`/pick`) |
| **[GATE-02]** | Length and pace menu | `picked` | picks, or says "defaults" |
| **[GATE-03]** | Script + scorecard + sources | `script_review` | `/approve` or `/revise <notes>` |
| **[GATE-04]** | Voice-over kit (Puck, chunks, cues) | `voice_needed` | sends the MP3/WAV, then `/audio` masters and times it. No gate only for edge or worker TTS. |
| **[GATE-05]** | Storyboard: cast sheet, beat table, contact sheet | `storyboard_review` | `/approve` |
| **[GATE-06]** | 1-minute preview | `preview_review` | `/approve` |
| **[GATE-07]** | Full render + QA | `video_review` | `/approve`, then uploads it or runs `/publish` (private only, [SAFE-01]) |

`/approve` = run `python pp.py approve`, report the new stage and the next command in one line. Stop.
`/status` = run `python pp.py status` and relay it. Stop.

## Cost rules (home of the COST rules; the first video cost ~57M tokens in one thread)
- **[COST-01]** One command per session. Start every session from `scripts/<slug>/HANDOFF.md` and
  `state.json` (both written automatically). Never ask for or replay an old thread.
- **[COST-02]** Code does mechanical work. Counting words, timings, beat lists, renders, QA checks and
  uploads are `pp.py` subcommands with 1-3 lines of output. Never do them by hand or by reading big files.
- **[COST-03]** Claude does judgment only: picking ideas, writing, reviewing, filling the beat table,
  judging one contact sheet.
- **[COST-04]** Cheap mode is the default: one researcher pass, one combined reviewer, at most one
  revision round. Use the three separate reviewers only when the owner asks for "full review".
- **[COST-05]** Don't paste drafts or tables into chat. Write files; send the path and a 3-line summary.
- **[COST-06]** View an image only when it decides something (one contact sheet per stage).
- **[COST-07]** Use `grep`/`sed -n` for the lines you need from big files (factsheet, beat table, engine sets).

Secrets: see [SAFE-02] in `CLAUDE.md`.
