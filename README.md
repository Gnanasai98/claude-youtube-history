# claude-youtube-history

A low-cost, semi-to-fully automated pipeline for **long-form history YouTube videos**, run from
Claude Code. It goes from a daily channel report to a rendered MP4 (and optionally a **private**
upload), stopping for your approval after every stage.

Built for the *Past Pages* channel (2.5D cartoon worlds, 8-12 minute weird-and-dark history videos) but
reusable for any channel by swapping one folder: `src/channels/<name>/`.

Forked from [AgriciDaniel/claude-youtube](https://github.com/AgriciDaniel/claude-youtube) (MIT). All 14 of its
sub-skills, 9 references, 9 channel templates and its YouTube API scripts live in the feature folders
below and run as slash commands (see *Advisory commands*). [UPSTREAM.md](UPSTREAM.md) maps every file.
Thanks to the original author.

---

## Why it is built this way

The first video made with this workflow cost about **57M tokens**, because one long thread did
everything and re-sent its whole history on every step. This repo fixes that by design:

1. **One command = one short session.** Each stage writes `HANDOFF.md` + `state.json`; the next
   session reads those (a few hundred tokens), never the old thread. ([COST-01])
2. **Code does the mechanical work.** Crawling stats, counting words, Script DNA checks, voicing,
   timings, beat lists, rendering, QA, uploading: all are `pp.py` subcommands that print 1-3 lines. ([COST-02])
3. **Claude only does judgment:** picking ideas, writing, reviewing, filling the beat table, and
   looking at one contact sheet per stage. ([COST-03])
4. **Cheap mode by default:** one researcher, one combined reviewer, one revision round. ([COST-04])

## The flow

```
/report ──> you pick ──> /pick ──> length & pace ──> /script ──> you /approve
   │                                                    (research, write, review)
   ▼
/audio ──> you send MP3/WAV ──> /audio ──> /storyboard ──> you /approve ──> /video preview ──> you /approve
                                                                              │
                              you upload it yourself  <── you /approve <── /video (full + QA)
                              or /publish (private only, later scope)
```

| Gate | You get | You reply |
|---|---|---|
| 1 | Daily report with 5 timely + 5 evergreen titles | `/pick 3` or `/pick My Own Title` |
| 2 | Length (8/10/12 min, Short) and pace (fast/standard/calm) menu | a choice, or "defaults" |
| 3 | `script.md`, scorecard, sources, open issues | `/approve` or `/revise <notes>` |
| 4 | Narration + timings (no gate) | |
| 5 | Beat table + storyboard contact sheet | `/approve` |
| 6 | 1-minute preview | `/approve` |
| 7 | Full MP4 + QA notes | `/approve`, then upload yourself or `/publish` |

## Commands

Type these in Claude Code inside this repo (they live in `.claude/commands/`):

| Command | What it does |
|---|---|
| `/report` | Show today's report and title ideas; runs the crawl if missing |
| `/ideas [theme]` | Fresh title ideas, optionally on a theme |
| `/pick <n or title>` | Lock a title, then the length and pace menu |
| `/script` | Research, write and review the script |
| `/revise <notes>` | Revise the script with your notes and re-review |
| `/approve` | Approve whatever is waiting on you |
| `/audio [--provider ...]` | Voice the approved script (manual voice gate with Puck by default, or worker, edge, gemini) |
| `/storyboard` | Beat table, cast, storyboard contact sheet |
| `/video [preview]` | 1-minute preview, or full render + QA |
| `/publish` | Metadata + thumbnail brief, then a **private** upload after you confirm |
| `/status` | Where each video is and what is waiting on you |

### Advisory commands (from upstream claude-youtube)

These never pass a gate or upload anything. Each writes one file and stops. Upstream's
`/youtube <sub-skill>` form also works.

| Command | What it does |
|---|---|
| `/audit` | Channel audit with a prioritised fix list |
| `/strategy` | Positioning, content pillars, growth plan |
| `/calendar` | Content calendar of title slots (each still goes through `/pick`) |
| `/monetize` | YPP progress, revenue streams, sponsorship readiness |
| `/analyze` | Interpret channel or video analytics |
| `/competitor [channel]` | Top videos, keyword, format and audience gaps |
| `/ideate [topic]` | Deeper, demand-scored idea list (ends at the `/pick` gate) |
| `/hook` | 5 cold-open variants for the picked title; `/script` uses the one you choose |
| `/seo`, `/metadata`, `/thumbnail` | Packaging for a video at any stage; `/publish` reuses them |
| `/shorts`, `/repurpose` | Shorts and clip plans cut from an approved video |

The code behind them is runnable on its own:

```bash
python pp.py report                       # daily data (no API key)
python pp.py pick "Why Medieval Europeans Put Animals on Trial" --min 10 --pace fast
python pp.py status
python pp.py stats                        # word count + Script DNA flags for the latest draft
python pp.py approve
python pp.py audio --provider edge        # narration.wav, timings.json, env.json
python pp.py chunks                       # Gemini chunks for voicing by hand in AI Studio
python pp.py beats                        # beats.json, beat_table.md, build_episode.py
python pp.py render <slug> bundle|stills|preview|chunks|join|mix|qa|small|range a b
python pp.py publish --confirm            # private upload, only after the final /approve
python pp.py quota                        # YouTube API units used today
python pp.py yt channel @handle --videos 20   # upstream API scripts: channel|analytics|search|transcript|auth
```

## Folder structure (configs at the root, one folder per feature under `src/`)

```
.claude/commands/  slash commands (Claude Code only looks here)
.claude-plugin/    plugin manifest
.github/           workflows, issue and PR templates
pp.py              single entry point for all code
CLAUDE.md  README.md  UPSTREAM.md  CHANGELOG.md
docs/              architecture/, rules/, checklists/ (CLAUDE.md is the index)
.env.example  .gitignore  requirements.txt
src/
  core/          router SKILL.md, gates + episode state, config, script markup, YouTube auth + quota
  channels/      channel profiles; past-pages/ = voice, art style, competitors, titles, motion rules;
                 _templates/ = upstream's 9 channel-type templates
  research/      daily snapshot crawler, upstream YouTube API scripts, analytics references
  ideas/         title ideas, /pick, length and pace menu
  script/        researcher / outliner / writer / reviewer roles, script_stats.py, retention guides
  audio/         TTS (edge, Gemini API, manual), sentence alignment, loudness envelope
  storyboard/    beats + beat table generator, beat builder kit, full example builder
  video/         Remotion 4 engine, chunked render, mix, QA checklist, range re-render
  publish/       metadata, SEO and thumbnail guides, private uploader, OAuth token helper
  growth/        /audit, /strategy, /calendar, /monetize (upstream channel-growth skills)
  shorts/        /shorts, /repurpose (secondary format)
  compare/       /compare-video, /compare-channel, /compare-channel-strats
  _unused/       upstream install scripts only
```

See [CLAUDE.md](CLAUDE.md) for the index of every doc and rule, starting with
[docs/architecture/overview.md](docs/architecture/overview.md).

Each feature folder holds its own `SKILL.md` (what Claude does), its code, and its references.

## Setup

Requirements: Python 3.11+, ffmpeg, Node 18+.

```bash
pip install -r requirements.txt
cp .env.example .env               # fill in only what you use; never commit .env
python pp.py setup                 # npm install for the engine, copy channel art and sfx
```

- **Workspace:** reports, episodes and videos go to `PP_WORKSPACE` (default `./workspace/`, git-ignored).
  For Past Pages in the Claude project, use `PP_WORKSPACE=/mnt/project-files/automation`, which already
  has this layout (`reports/`, `scripts/<slug>/`, `videos/`, `state/`).
- **Sound:** the music bed and sfx are not in git (licence). Point `PP_ASSETS` at a folder with `sfx/`.
- **Voice:** default is the manual voice gate (you voice `narration_chunks.md` in AI Studio with Puck and
  send back the file). edge works with no key; worker needs `TTS_API_KEY` and Cloudflare credits. Gemini needs `GEMINI_API_KEY`. For Gemini audio, `pip install
  faster-whisper` gives exact sentence timings; without it, timings are approximate.
- **YouTube upload (later scope):** run `python src/publish/get_token.py client_secret.json` once on your own
  computer and put `YT_CLIENT_ID`, `YT_CLIENT_SECRET`, `YT_REFRESH_TOKEN` in `.env`.
- **Daily report:** schedule a fresh Claude session at 9 AM (channel time zone) that runs just `/report`.

## Using it for another channel

Copy `src/channels/past-pages/` to `src/channels/<new>/`, edit it, and set `PP_CHANNEL=<new>`. See
`src/channels/README.md`. Everything up to the storyboard is channel-agnostic; the Remotion engine is drawn
in the Past Pages style (`art/ART_STYLE.md`), so a different look needs its own rig and sets.

## Status

| Stage | State |
|---|---|
| Report, ideas, pick, status, approve | working |
| Script pipeline + `script_stats.py` | working (checked on the siege-food script) |
| Audio: manual voice gate, edge | working (gate checked end to end with mp3 input) |
| Audio: worker (Gemini TTS, Puck) | written; live call blocked on Cloudflare AI Gateway credits |
| Storyboard beats + builder kit | working; the beat table is still filled by Claude |
| Video render, mix, QA, range fixes | working from the new location (bundle, stills, preview checked) |
| Publish (private upload) | written, dry-run only; needs OAuth env vars |

## License

MIT. See [LICENSE](LICENSE). Original skill by AgriciDaniel.
