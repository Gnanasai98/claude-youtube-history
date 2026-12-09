# Changelog

One dated line per change to rules, skills, docs or structure. Newest first. Name the rule IDs touched.

- 2026-12-09: `auto pics` falls back to Commons search pages + Special:FilePath when the API is rate-limited (429) or returns nothing; `money(0)` shows "$0".
- 2026-12-08: The Else long-video signature style (owner-approved, now standard in `src/auto/SKILL.md` step 11): Ledger money tracker, Flow money diagram, Line chart, spoken-word `cue`s, auto punch-ins every 4.5 s, numbered chapter cards, `auto build --only A-B` previews.
- 2026-12-08: `src/channels/the-else/topic_queue.md`: owner-picked topics by date; `/auto` step 1.3 reads it first. Long videos move to odd days (first: Nvidia, 9 Dec).
- 2026-12-08: `src/auto/SKILL.md` maps every `/auto` step to the YouTube skills (/ideate, /seo, /hook, /script, yt-script, /thumbnail, /metadata, /publish) at the owner's request.
- 2026-12-08: Owner approved the new Short style; made standard in `src/auto/SKILL.md`. `auto chart` (animated candle charts from Binance or a CSV), whoosh on every Reel cut in Shorts, clip vetting rule.
- 2026-12-08: `auto broll` falls back to Wikimedia Commons videos when no stock-video key is set.
- 2026-12-08: `auto broll` uses Pixabay (`PIXABAY_API_KEY`) first, since Pexels paused new API keys; only renditions sharp enough after cropping are used.
- 2026-12-08: `/auto` visuals rebuilt around real footage: `auto broll` (Pexels stock clips, `PEXELS_API_KEY`), cover-cropped clips in `Reel`, word-by-word `Captions` (on by default for Shorts), ding on every number, whoosh on every Short cut; Shorts now 35-45 s (110 words).
- 2026-12-08: Sharper `/auto` videos: background-only camera zoom (text stays pixel-sharp), bicubic resampling, static grain, CRF 16 scene renders, 1440p upload master, `auto pics` (Commons images >= 1600 px) and an upscale warning. Reviews can no longer be skipped for time.
- 2026-12-08: `/auto` runs use full quality mode at the owner's request (demand-scored topics, full research and review, premium visual rules, rendered thumbnail via `auto build --thumb`); [COST-04] lifted for `/auto` only. Upload no longer fails when a thumbnail cannot be set.
- 2026-12-07: The Else `[schedule] skip_gates = true`: the owner chose to skip reviews on scheduled runs ([GATE-00]).
- 2026-12-07: New feature `src/auto/` (unattended long/Short runs for The Else: Edge TTS + PIL motion engine ported from the GTA 6 video, `pp.py auto`, `/auto`). Runs follow [GATE-00] and [SAFE-01].
- 2026-12-07: Second channel profile `src/channels/the-else/` (The Else: business and money thrillers, Edge TTS, long every 2 days + daily Short in `[schedule]`). Follows [STRUCT-04].
- 2026-12-05: House art style replaced by the 2.5D World style of the hanged-bodies video with the owner's Georgian character sheet (`art/ART_STYLE.md`, `character-sheet-georgian.pdf`); thumbnails get their own dark style (§6). Video, storyboard, publish skills, `video_rules.md` and the QA checklist point to `WorldEpisode`/`SheetRig`; papercraft book, page-turn and wax-seal rules removed.
- 2026-12-02: Docs split into one-topic files under `docs/`; `CLAUDE.md` is now an index. Rule IDs added (SAFE, GATE, COST, STRUCT, CODE, DOCS). Edit protocol [DOCS-01] to [DOCS-06]. `pp.py docs` checker and the docs-check workflow added.
- 2026-12-02: Feature folders moved under `src/`; configs stay at the root (PR #6).
