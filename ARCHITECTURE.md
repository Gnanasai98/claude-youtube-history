# Architecture

**Summary:** a gated pipeline that turns a picked title into a long-form history video. One slash
command = one stage = one short session. Code does the mechanical work through `pp.py`; Claude does
judgment only; the owner approves at every gate. Rules for changing code: [CODING_PRACTICES.md](CODING_PRACTICES.md).

**Run it (from the repo root):**

```bash
cp .env.example .env            # fill only the keys you use
pip install -r requirements.txt
python pp.py setup              # once per machine: engine deps, channel art and sfx
python pp.py status             # where every episode is and what is waiting
python pp.py --help             # every subcommand
```

**Read these first, in order (and nothing else until the task needs it):**

1. `CLAUDE.md`: rules for every session.
2. `src/core/SKILL.md`: the router, cost rules and gates.
3. `src/<feature>/SKILL.md`: only the feature your command names.
4. `src/core/config.py`: every path. `src/core/episode.py`: stages and gates.
5. `pp.py`: the subcommand that runs the code for that feature.

## The idea in one paragraph

A title goes in, a finished long-form history video comes out. The work is split into **stages**, and
each stage stops at an **approval gate** for the owner. Each stage runs as **one slash command in its
own short Claude session**. That session starts from a small handoff file instead of an old thread,
because the first video, made in one long thread, cost about 57M tokens. **Code does every mechanical
step** (crawling, counting, voicing, timing, rendering, QA, uploading) and prints 1 to 3 lines. **Claude
does judgment only** (picking, writing, reviewing, filling the beat table, judging one contact sheet).

## Repository layout

Configs live at the root. Every feature lives in its own folder under `src/` ("screaming
architecture": the folder names say what the system does, not which framework it uses).

```
.claude/commands/   slash commands. Thin: each one says "read src/core/SKILL.md, then src/<feature>/SKILL.md"
.claude-plugin/     plugin manifest (points at .claude/commands)
.github/            workflows (TTS smoke test), issue and PR templates
pp.py               the single entry point for all code; puts src/ on the import path
.env.example        every env var the code reads (copy to .env, never commit .env)
requirements.txt    Python deps; Node deps live in src/video/engine/package.json
workspace/          runtime data, git-ignored (or wherever PP_WORKSPACE points)
src/
  core/        router SKILL.md, config, episode state + gates, script markup, YouTube auth + quota
  channels/    swappable channel profiles (past-pages/ is ours) + upstream channel templates
  research/    daily snapshot, YouTube Data API scripts, analytics references
  ideas/       title ideas, /pick, length and pace menu
  script/      researcher / outliner / writer / reviewer roles, script_stats.py
  audio/       TTS providers, sentence alignment, loudness envelope
  storyboard/  beats, beat table, beat builder kit
  video/       Remotion engine, render.sh, mix, QA, range re-render
  publish/     metadata, thumbnail brief, PRIVATE uploader, OAuth helper
  compare/     /compare-video, /compare-channel, /compare-channel-strats
  growth/      advisory commands: /audit /strategy /calendar /monetize
  shorts/      /shorts, /repurpose
  _unused/     upstream install scripts, kept for reference only
```

Each feature folder has the same shape:

```
src/<feature>/
  SKILL.md       what Claude does for this command: steps, inputs, outputs, the gate. Short.
  *.py / *.sh    the mechanical code, called through pp.py
  references/    long knowledge Claude reads only when SKILL.md points to it
```

## Paths: root vs src

`src/core/config.py` owns every path. Nothing else should guess where things live.

| Name | Points at | Used for |
|---|---|---|
| `ROOT` | repo root | `.env`, default `workspace/` |
| `SRC` | `src/` | `channels/`, `video/engine/`, templates |
| `workspace()` | `$PP_WORKSPACE` or `ROOT/workspace` | reports, episodes, state, renders |
| `episode_dir(slug)` | `workspace()/scripts/<slug>/` | one folder per video |
| `channel()` | `SRC/channels/$PP_CHANNEL/` | the active channel profile |
| `engine_dir()` | `SRC/video/engine/` | the Remotion project |

`src/video/render.sh` mirrors this in shell (`SRC`, `ROOT`, `ENG`, `WS`).

## How a command runs

```
/script  (.claude/commands/script.md)
   │  read src/core/SKILL.md          router: cost rules, gates, which feature to read
   │  read src/script/SKILL.md        only this feature
   ▼
python pp.py status                   code: where is the episode, what is next
   ▼
Claude writes / reviews               judgment, output goes to files in the episode folder
   ▼
python pp.py stats                    code: word count, Script DNA checks
   ▼
python pp.py stage <slug> script_review   + HANDOFF.md written
   ▼
STOP at the gate                      owner replies /approve or /revise <notes>
```

## Episode state and gates

`src/core/episode.py` keeps `workspace/scripts/<slug>/state.json` and writes `HANDOFF.md`.
Stages run in this order. **Every `*_review` stage is an approval gate: stop there, and only the
owner's `/approve` (`python pp.py approve`) moves past it.** Never skip one unless the owner says so.

| # | Gate | Stage that waits | Owner's answer |
|---|---|---|---|
| 1 | 🛑 Title | after `/report` or `/ideas` | picks a title (`/pick`) |
| 2 | 🛑 Length and pace | `picked` | picks from the menu, or "defaults" |
| 3 | 🛑 Script | `script_review` | `/approve` or `/revise <notes>` |
| 4 | 🛑 Voice | `voice_needed` | sends the MP3/WAV (skipped only for edge/worker TTS) |
| 5 | 🛑 Storyboard | `storyboard_review` | `/approve` |
| 6 | 🛑 Preview | `preview_review` | `/approve` |
| 7 | 🛑 Final video | `video_review` | `/approve`, then uploads it or runs `/publish` (PRIVATE only) |

```
picked → script_review → script_approved → voice_needed → audio_done
       → storyboard_review → storyboard_approved → preview_review → preview_approved
       → video_review → video_approved → published (PRIVATE only)
```

## Data flow through the features

```
research ── report + ideas ──► ideas ── title, length, pace ──► script
script ── script.md ──► audio ── narration.wav, timings.json ──► storyboard
storyboard ── beats.json, episode.json ──► video ── final.mp4 + QA ──► publish (private)
```

Everything an episode produces lands in its own `workspace/scripts/<slug>/` folder, and final renders
in `workspace/videos/<slug>/`. Nothing generated is committed.

## The channel profile

The active channel is `src/channels/$PP_CHANNEL/` (default `past-pages`). `channel.toml` holds
competitors, voice, lengths and defaults; the markdown files hold voice (`style_guide.md`), art
(`art/ART_STYLE.md`), titles (`title_patterns.md`) and motion rules (`video_rules.md`). These win over
any generic reference. Swapping channels means copying this folder and setting `PP_CHANNEL`; feature
code never contains channel-specific content.

## The render engine

`src/video/engine/` is a Remotion 4 (React + TypeScript) project. `render.sh` bundles it once, then
renders stills, a preview, chunks, joins and mixes, each as one quiet step, so a failed chunk can be
re-rendered alone and a bad range spliced with `rerender_range.sh` instead of a full re-render.

## External services

| Service | Used by | Credential |
|---|---|---|
| YouTube Data API | research, compare, publish | `YOUTUBE_API_KEY`, quota tracked in `src/core/youtube/quota_tracker.py` |
| YouTube OAuth | publish (private upload), analytics | `YT_CLIENT_ID`, `YT_CLIENT_SECRET`, `YT_REFRESH_TOKEN` |
| Cloudflare Worker TTS | audio (worker provider) | `TTS_API_KEY` |
| Gemini TTS | audio (gemini provider) | `GEMINI_API_KEY` |
| edge-tts | audio (default free provider) | none |

All keys come from env vars (`.env`). None are ever in the repo.
