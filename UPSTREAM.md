# Upstream: AgriciDaniel/claude-youtube

This repo is a restructured fork of [AgriciDaniel/claude-youtube](https://github.com/AgriciDaniel/claude-youtube)
(MIT, Copyright (c) 2025 Daniel Agrici; see [LICENSE](LICENSE)). Checked against upstream commit
`84c3fa6` on 2 Dec 2026: every file under `skills/claude-youtube/` is present here. Markdown files are
byte-for-byte copies; the Python scripts only have their import paths and usage lines changed.
`src/core/references/upstream-map.md` resolves upstream paths inside those files.

## Sub-skills (14) -> commands
| Upstream | File here | Command | How |
|---|---|---|---|
| audit | `src/growth/references/audit.md` | `/audit` | added (was in `src/_unused/`) |
| strategy | `src/growth/references/strategy.md` | `/strategy` | added (was in `src/_unused/`) |
| calendar | `src/growth/references/calendar.md` | `/calendar` | added (was in `src/_unused/`); slots still go through `/pick` |
| monetize | `src/growth/references/monetize.md` | `/monetize` | added (was in `src/_unused/`) |
| analyze | `src/research/references/analyze.md` | `/analyze` | command added |
| competitor | `src/research/references/competitor.md` | `/competitor` | command added; peers from `channel.toml` |
| ideate | `src/ideas/references/ideate.md` | `/ideate` | command added; ends at the `/pick` gate |
| script | `src/script/references/script.md` | `/script` | **merged** into the roles (see `src/script/references/upstream-merge.md`); one-off mode for non-episode scripts |
| hook | `src/script/references/hook.md` | `/hook` | command added; the picked variant feeds the writer |
| seo | `src/publish/references/seo.md` | `/seo` | standalone command added (was only inside `/publish`) |
| metadata | `src/publish/references/metadata.md` | `/metadata` | standalone command added |
| thumbnail | `src/publish/references/thumbnail.md` | `/thumbnail` | standalone command added, in the channel art style |
| shorts | `src/shorts/references/shorts.md` | `/shorts` | command added |
| repurpose | `src/shorts/references/repurpose.md` | `/repurpose` | added (was in `src/_unused/`) |

Upstream's `/youtube <sub-skill>` form works too (`.claude/commands/youtube.md`).

## References (9), templates (9), scripts (6)
- `algorithm-guide`, `analytics-guide`, `dataforseo-integration` -> `src/research/references/`
- `seo-playbook`, `thumbnail-ctr-guide` -> `src/publish/references/`
- `retention-scripting-guide` -> `src/script/references/`
- `shorts-playbook`, `repurposing-guide` -> `src/shorts/references/`
- `monetization-guide` -> `src/growth/references/`
- 9 channel-type templates -> `src/channels/_templates/` (Past Pages uses `education`, set in `channel.toml [growth]`)
- `execution/*.py` -> `src/research/youtube_data/`, `execution/utils/*.py` -> `src/core/youtube/`; all run via `python pp.py yt ...`
- Router `SKILL.md` -> `src/core/references/upstream-router.md` (reference only; `src/core/SKILL.md` routes)

## Changed on purpose
- **Context questions** (niche, size tier, goal, channel type) are read from `channel.toml` instead of asked.
- **Cheap mode:** the 4-agent parallel runs in audit and competitor are inline by default; "full" turns them on.
- **Script:** the channel style guide wins over upstream's script template: the subscribe line sits at ~60%
  (not 25%), no micro-summaries, and our markup replaces upstream's production tags. New in our roles:
  the 60% re-hook, a retention risk map, and hook variants.
- **Gates:** advisory commands never change a video's stage or upload; `/ideate` and `/calendar` ideas still go through `/pick`.

## Skipped
- `install.sh`, `install.ps1`, `uninstall.*` (kept in `src/_unused/upstream/`): we run as a repo with
  `.claude/commands/`, not as a skill copied into `~/.claude/skills/`.
- Repo meta (`.github/`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`) was already adopted earlier.
