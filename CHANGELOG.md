# Changelog

One dated line per change to rules, skills, docs or structure. Newest first. Name the rule IDs touched.

- 2026-12-09: The Else thumbnails: every upload (long and Short) ships a rendered Four Inks thumbnail, 80% video art and 20% twist, with layout, size, feed-size check and upload rules (`ART_STYLE.md` §6, example and `sample/thumb_short.py`); Short title pattern with hashtags (§7); `/publish` step 2 renders where §6 says so and sets title and tags before upload; `upload.py` converts thumbnails over 2 MB to JPEG.
- 2026-12-09: The Else house art style "Four Inks" added (`src/channels/the-else/art/ART_STYLE.md`, frames and reference sample code): the ink follows the narration tag (price, math, scale, drama) with a 3D camera, for long videos and Shorts (§7); follows [STRUCT-04].
- 2026-12-05: House art style replaced by the 2.5D World style of the hanged-bodies video with the owner's Georgian character sheet (`art/ART_STYLE.md`, `character-sheet-georgian.pdf`); thumbnails get their own dark style (§6). Video, storyboard, publish skills, `video_rules.md` and the QA checklist point to `WorldEpisode`/`SheetRig`; papercraft book, page-turn and wax-seal rules removed.
- 2026-12-02: Docs split into one-topic files under `docs/`; `CLAUDE.md` is now an index. Rule IDs added (SAFE, GATE, COST, STRUCT, CODE, DOCS). Edit protocol [DOCS-01] to [DOCS-06]. `pp.py docs` checker and the docs-check workflow added.
- 2026-12-02: Feature folders moved under `src/`; configs stay at the root (PR #6).
