# /report: daily channel + competitor report

**Goal:** a short morning report with 10 title ideas, at about 2-4k tokens of Claude work.

1. If `$PP_WORKSPACE/reports/<today>.md` exists, show it and stop.
2. Run `python pp.py report`. It crawls public RSS/pages (no API key, no quota) for the channel and the
   competitors in `channel.toml`, saves a snapshot, and prints a compact JSON summary with deltas and
   competitor outliers. Read only that JSON.
3. If `run_vidiq_today` is true and vidIQ tools are available, run one outlier scan (credits are limited).
4. Write `reports/<today>.md` with:
   - **Your channel:** subscribers and change; long videos table (views, gained); 2-3 bullets on what it says.
   - **Competitors:** peers (what breaks out, formats repeating) and leaders, 2-4 bullets each.
   - **Title ideas:** follow `ideas/SKILL.md` (A. 5 timely, B. 5+ evergreen) and the channel's `title_patterns.md`.
     Timely ideas need a web check of the anniversary or news date, with the link.
   - Your pick, and "reply `/pick <number>` or your own title".
5. Deliver the report path and the 10 titles. Stop (gate 1).

Scheduling: run it daily at 9 AM in `channel.audience_timezone` as a fresh session with just "/report".

## Other tools here
- `research/youtube_data/` (upstream, needs `YOUTUBE_API_KEY`): `fetch_channel_data.py`,
  `fetch_video_analytics.py` (OAuth), `search_competitor_videos.py` (100 units/search, avoid),
  `fetch_transcript.py`. All track quota via `core/youtube/quota_tracker.py`.
- `references/`: algorithm, analytics, competitor and analyze guides from upstream, for deeper
  one-off analysis only. Not needed for the daily report.
