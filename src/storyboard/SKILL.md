# /storyboard: cast sheet, beat table, contact sheet

Read the channel's `video_rules.md` (shot vocabulary, on-screen text, rhythm, camera) and
`art/ART_STYLE.md` sections you need. Engine assets to reuse are listed in `src/video/SKILL.md`.

1. `python pp.py beats <slug>` -> `beats.json` (one beat per sentence, with chapter, times, scene and
   stamp hints), `beat_table.md` (empty columns), `build_episode.py` (template).
2. **Cast:** list recurring characters, extras and the hero object. Add any missing look as one line in
   `src/video/engine/src/Paper/sheetCast.ts`, from the owner's character sheet. Render the cast sheet only if
   looks were added (`npx remotion still ... RigSheet`).
3. **Fill the beat table in ONE pass** (shot, set, cast, prop, text, build, effect, camera, transition),
   following `video_rules.md`. Reuse existing sets by name; draw a new set only when none fits (<15 lines).
4. **Write `build_episode.py` in ONE edit** from the table: one `bt()` / `card()` / `chap()` / `skit()` line
   per beat (see `beatkit.py`, and `examples/siege_food_builder.py` for a full example). Run it:
   it writes `episode.json` and lists overlaps and beats without a line.
5. `python pp.py render <slug> bundle` then `python pp.py render <slug> stills 30` -> `storyboard.png`.
   Look at that ONE sheet; fix obvious problems in the builder; re-run once at most.
6. `python pp.py stage <slug> storyboard_review`. Deliver `beat_table.md` and `storyboard.png`. Stop (gate 5).

`examples/short-episode.json` (the older "Short/Long" scene format) are for reference.
