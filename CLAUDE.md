# claude-youtube-history

A gated pipeline that turns a title into a finished long-form history video, built to be cheap in
Claude credits. Start with `src/core/SKILL.md` (the router). Read only the feature folder the current
command needs.

## Layout (screaming architecture: one folder per feature, all under `src/`)

Configs stay at the repo root (`.claude/`, `.claude-plugin/`, `.github/`, `.env.example`, `.gitignore`,
`requirements.txt`, `pp.py`, the docs). Every feature folder lives in `src/`.

| Folder | Feature | Code | Claude's part |
|---|---|---|---|
| `src/core/` | router skill, gates, episode state, config, script markup, YouTube auth + quota | `config.py`, `episode.py`, `markup.py`, `youtube/` | routing |
| `src/channels/` | swappable channel profile (voice, art, competitors, titles, motion rules); `_templates/` = upstream channel-type templates | `channel.toml` | none |
| `src/research/` | daily snapshot of channel + competitors | `daily_snapshot.py`, `youtube_data/` | write the report |
| `src/ideas/` | title ideas, pick, length/pace menu | (`pp.py pick`) | choose ideas |
| `src/script/` | researcher, outliner, writer, reviewers | `script_stats.py` | write + review |
| `src/audio/` | TTS (edge, Gemini, manual), sentence alignment, mouth envelope | `tts.py`, `align.py`, `envelope.py`, `gemini_chunks.py` | none |
| `src/storyboard/` | beats, beat table, episode builder | `beats.py`, `beatkit.py` | fill the table once |
| `src/video/` | Remotion engine, chunked render, mix, QA, range fixes | `render.sh`, `mix.sh`, `rerender_range.sh`, `engine/` | judge one contact sheet |
| `src/publish/` | metadata, thumbnail brief, private upload | `upload.py`, `get_token.py` | write metadata |
| `src/compare/` | /compare-video, /compare-channel, /compare-channel-strats | `compare.py` | judge one summary, write the report |
| `src/growth/` | /audit, /strategy, /calendar, /monetize (upstream advisory skills) | (`pp.py yt`) | run one guide, write the file |
| `src/shorts/` | /shorts, /repurpose (secondary format) | | plan cut-downs |
| `src/_unused/` | upstream install scripts only (we ship as a repo, not a ~/.claude install) | | |

`pp.py` is the single entry point for all code. `UPSTREAM.md` lists where every upstream claude-youtube file lives here. `.claude/commands/` holds the slash commands.
How it fits together: `ARCHITECTURE.md`. How to write code here: `CODING_PRACTICES.md`.

## Rules
- Each command runs in its own short session and starts from `scripts/<slug>/HANDOFF.md`.
- Mechanical work goes in code with quiet output. Claude does judgment only.
- Never skip an approval gate unless the owner says so. Never publish publicly; uploads are private.
- No secrets in the repo. Keys come from env vars (`.env`, see `.env.example`).
- Channel-specific content goes in `src/channels/<name>/`, never in feature folders.
- Python: 3.11+, standard library where possible, a docstring with usage at the top of every script.
- Keep each SKILL.md short: steps, inputs, outputs, the gate. Put long knowledge in `references/`.
