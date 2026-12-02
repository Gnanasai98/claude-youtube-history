# Upstream map (AgriciDaniel/claude-youtube, MIT)

Every file from upstream `skills/claude-youtube/` lives in this repo, mostly byte-for-byte, so its
text still uses upstream paths. Resolve them with this table. Upstream router: `upstream-router.md`.

## Paths
| Upstream path | Here |
|---|---|
| `references/algorithm-guide.md`, `analytics-guide.md`, `dataforseo-integration.md` | `research/references/` |
| `references/seo-playbook.md`, `thumbnail-ctr-guide.md` | `publish/references/` |
| `references/retention-scripting-guide.md` | `script/references/` |
| `references/shorts-playbook.md`, `repurposing-guide.md` | `shorts/references/` |
| `references/monetization-guide.md` | `growth/references/` |
| `sub-skills/analyze.md`, `competitor.md` | `research/references/` |
| `sub-skills/ideate.md` | `ideas/references/` |
| `sub-skills/script.md`, `hook.md` | `script/references/` |
| `sub-skills/seo.md`, `metadata.md`, `thumbnail.md` | `publish/references/` |
| `sub-skills/shorts.md`, `repurpose.md` | `shorts/references/` |
| `sub-skills/audit.md`, `strategy.md`, `calendar.md`, `monetize.md` | `growth/references/` |
| `templates/*-channel.md` | `channels/_templates/` |
| `execution/fetch_channel_data.py` | `python pp.py yt channel <id or @handle> [--videos N]` |
| `execution/fetch_video_analytics.py` | `python pp.py yt analytics <video ids> [--days 28]` (OAuth) |
| `execution/search_competitor_videos.py` | `python pp.py yt search "<query>" [...]` (100 units, avoid) |
| `execution/fetch_transcript.py` | `python pp.py yt transcript <video>` (no quota) |
| `execution/utils/youtube_auth.py`, `quota_tracker.py` | `core/youtube/`; `python pp.py yt auth`, `python pp.py quota` |

## Context-gathering protocol (upstream asks; we read it instead)
Upstream asks for niche, size tier, goal and channel type before any sub-skill. Do not ask the owner.
Read `[channel]` and `[growth]` in `channels/$PP_CHANNEL/channel.toml`: `niche`, `size_tier`,
`primary_goal`, `channel_type` (the template in `channels/_templates/`), `youtube_id`. Subscriber
numbers come from the latest `reports/*.md`. Ask only if a field is missing.

## House rules that win over upstream text
- The channel folder (`style_guide.md`, `title_patterns.md`, `ART_STYLE.md`, `video_rules.md`) wins
  over any generic upstream advice.
- Cheap mode: upstream's "spawn 4 parallel agents" (audit, competitor) runs inline as one pass.
  Use parallel agents only when the owner asks for a "full" run.
- Data: prefer the daily snapshot and RSS (`python pp.py report`, free). DataForSEO and
  `pp.py yt search` cost money or quota: use them only when the owner asks.
- Nothing here publishes, uploads or changes a video's pipeline stage. Advisory commands write one
  file under `$PP_WORKSPACE/growth/` (or the episode folder) and stop.
