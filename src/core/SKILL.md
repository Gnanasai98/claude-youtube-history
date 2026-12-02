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

## Gates (never skip one unless the owner says "skip it")
1. Report and title ideas -> owner picks a title.
2. Length and pace menu -> owner picks, or says "defaults".
3. Script + scorecard + sources -> owner approves (`/approve`) or sends `/revise <notes>`.
4. Voice -> `/audio` delivers the voice-over kit (Puck, chunks, cues); the owner sends back the MP3/WAV;
   `/audio` again masters and times it. (Automatic, no gate, only if the provider is edge or worker.)
5. Storyboard: cast sheet, beat table, contact sheet -> approve.
6. 1-minute preview -> approve.
7. Full render + QA -> owner approves, then uploads it themselves or runs `/publish` (private only).

`/approve` = run `python pp.py approve`, report the new stage and the next command in one line. Stop.
`/status` = run `python pp.py status` and relay it. Stop.

## Cost rules (why this repo exists: the first video cost ~57M tokens in one thread)
- **One command per session.** Start every session from `scripts/<slug>/HANDOFF.md` and `state.json`
  (both written automatically). Never ask for or replay an old thread.
- **Code does mechanical work.** Counting words, timings, beat lists, renders, QA checks, uploads are
  all `pp.py` subcommands with 1-3 lines of output. Never do them by hand or by reading big files.
- **Claude does judgment only:** picking ideas, writing, reviewing, filling the beat table, judging one
  contact sheet.
- Cheap mode is the default: one researcher pass, one combined reviewer, at most one revision round.
  Use the three separate reviewers only when the owner asks for "full review".
- Don't paste drafts or tables into chat. Write files; send the path and a 3-line summary.
- View an image only when it decides something (one contact sheet per stage).
- Use `grep`/`sed -n` for the lines you need from big files (factsheet, beat table, engine sets).
- Never print secrets; keys only come from env vars (`.env`, see `.env.example`).
