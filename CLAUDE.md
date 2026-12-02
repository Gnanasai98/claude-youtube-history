# claude-youtube-history

A gated pipeline that turns a title into a finished long-form history video, built to be cheap in
Claude credits. Start with `core/SKILL.md` (the router). Read only the feature folder the current
command needs.

## Layout (screaming architecture: one top-level folder per feature)

| Folder | Feature | Code | Claude's part |
|---|---|---|---|
| `core/` | router skill, gates, episode state, config, script markup, YouTube auth + quota | `config.py`, `episode.py`, `markup.py`, `youtube/` | routing |
| `channels/` | swappable channel profile (voice, art, competitors, titles, motion rules); `_templates/` = upstream channel-type templates | `channel.toml` | none |
| `research/` | daily snapshot of channel + competitors | `daily_snapshot.py`, `youtube_data/` | write the report |
| `ideas/` | title ideas, pick, length/pace menu | (`pp.py pick`) | choose ideas |
| `script/` | researcher, outliner, writer, reviewers | `script_stats.py` | write + review |
| `audio/` | TTS (edge, Gemini, manual), sentence alignment, mouth envelope | `tts.py`, `align.py`, `envelope.py`, `gemini_chunks.py` | none |
| `storyboard/` | beats, beat table, episode builder | `beats.py`, `beatkit.py` | fill the table once |
| `video/` | Remotion engine, chunked render, mix, QA, range fixes | `render.sh`, `mix.sh`, `rerender_range.sh`, `engine/` | judge one contact sheet |
| `publish/` | metadata, thumbnail brief, private upload | `upload.py`, `get_token.py` | write metadata |
| `compare/` | /compare-video, /compare-channel, /compare-channel-strats | `compare.py` | judge one summary, write the report |
| `growth/` | /audit, /strategy, /calendar, /monetize (upstream advisory skills) | (`pp.py yt`) | run one guide, write the file |
| `shorts/` | /shorts, /repurpose (secondary format) | | plan cut-downs |
| `_unused/` | upstream install scripts only (we ship as a repo, not a ~/.claude install) | | |

`pp.py` is the single entry point for all code. `UPSTREAM.md` lists where every upstream claude-youtube file lives here. `.claude/commands/` holds the slash commands.

## Rules
- Each command runs in its own short session and starts from `scripts/<slug>/HANDOFF.md`.
- Mechanical work goes in code with quiet output. Claude does judgment only.
- Never skip an approval gate unless the owner says so. Never publish publicly; uploads are private.
- No secrets in the repo. Keys come from env vars (`.env`, see `.env.example`).
- Channel-specific content goes in `channels/<name>/`, never in feature folders.
- Python: 3.11+, standard library where possible, a docstring with usage at the top of every script.
- Keep each SKILL.md short: steps, inputs, outputs, the gate. Put long knowledge in `references/`.
