# Upstream: AgriciDaniel/claude-youtube

This repo is a restructured fork of [AgriciDaniel/claude-youtube](https://github.com/AgriciDaniel/claude-youtube)
(MIT, Copyright (c) 2025 Daniel Agrici; see [LICENSE](LICENSE)). Checked against upstream commit
`84c3fa6` on 2 Dec 2026: every file under `skills/claude-youtube/` is present here. Markdown files are
byte-for-byte copies; the Python scripts only have their import paths and usage lines changed.
`core/references/upstream-map.md` resolves upstream paths inside those files.

## Sub-skills (14) -> commands
| Upstream | File here | Command | How |
|---|---|---|---|
| audit | `growth/references/audit.md` | `/audit` | added (was in `_unused/`) |
| strategy | `growth/references/strategy.md` | `/strategy` | added (was in `_unused/`) |
| calendar | `growth/references/calendar.md` | `/calendar` | added (was in `_unused/`); slots still go through `/pick` |
| monetize | `growth/references/monetize.md` | `/monetize` | added (was in `_unused/`) |
| analyze | `research/references/analyze.md` | `/analyze` | command added |
| competitor | `research/references/competitor.md` | `/competitor` | command added; peers from `channel.toml` |
| ideate | `ideas/references/ideate.md` | `/ideate` | command added; ends at the `/pick` gate |
| script | `script/references/script.md` | `/script` | **merged** into the roles (see `script/references/upstream-merge.md`); one-off mode for non-episode scripts |
| hook | `script/references/hook.md` | `/hook` | command added; the picked variant feeds the writer |
| seo | `publish/references/seo.md` | `/seo` | standalone command added (was only inside `/publish`) |
| metadata | `publish/references/metadata.md` | `/metadata` | standalone command added |
| thumbnail | `publish/references/thumbnail.md` | `/thumbnail` | standalone command added, in the channel art style |
| shorts | `shorts/references/shorts.md` | `/shorts` | command added |
| repurpose | `shorts/references/repurpose.md` | `/repurpose` | added (was in `_unused/`) |

Upstream's `/youtube <sub-skill>` form works too (`.claude/commands/youtube.md`).

## References (9), templates (9), scripts (6)
- `algorithm-guide`, `analytics-guide`, `dataforseo-integration` -> `research/references/`
- `seo-playbook`, `thumbnail-ctr-guide` -> `publish/references/`
- `retention-scripting-guide` -> `script/references/`
- `shorts-playbook`, `repurposing-guide` -> `shorts/references/`
- `monetization-guide` -> `growth/references/`
- 9 channel-type templates -> `channels/_templates/` (Past Pages uses `education`, set in `channel.toml [growth]`)
- `execution/*.py` -> `research/youtube_data/`, `execution/utils/*.py` -> `core/youtube/`; all run via `python pp.py yt ...`
- Router `SKILL.md` -> `core/references/upstream-router.md` (reference only; `core/SKILL.md` routes)

## Changed on purpose
- **Context questions** (niche, size tier, goal, channel type) are read from `channel.toml` instead of asked.
- **Cheap mode:** the 4-agent parallel runs in audit and competitor are inline by default; "full" turns them on.
- **Script:** the channel style guide wins over upstream's script template: the subscribe line sits at ~60%
  (not 25%), no micro-summaries, and our markup replaces upstream's production tags. New in our roles:
  the 60% re-hook, a retention risk map, and hook variants.
- **Gates:** advisory commands never change a video's stage or upload; `/ideate` and `/calendar` ideas still go through `/pick`.

## Skipped
- `install.sh`, `install.ps1`, `uninstall.*` (kept in `_unused/upstream/`): we run as a repo with
  `.claude/commands/`, not as a skill copied into `~/.claude/skills/`.
- Repo meta (`.github/`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`) was already adopted earlier.
