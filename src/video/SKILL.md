# /video: preview, full render, QA

The engine is Remotion 4 in `src/video/engine/` (one-time `python pp.py setup`; set `PP_ASSETS` to a folder
holding `sfx/` because the music and sfx are not in git). Each step prints 1-3 lines.

## Reuse, don't rebuild
- House style (`art/ART_STYLE.md`): composition `WorldEpisode` in `src/video/engine/src/Paper/World.tsx`
  (30 fps) plays `world_episode.json` shots: scene palette, camera move, actors (walk, arms, turn, expression,
  talk, lie), props, crowd, bubble, title. Rig: `SheetRig.tsx`. Cast looks: `sheetCast.ts` (one line per look).
  Example builder: `src/storyboard/examples/hanged_bodies_world_builder.py`.
- Older papercraft player (not the house style): `SiegeEpisode.tsx` with `Peasant.tsx`, `siegeCast.ts` and
  about 60 sets in `SiegeSets*.tsx`. Composition id via `PP_COMPOSITION`.

## /video preview (gate 6)
`pp.py render <slug> bundle` (if episode.json changed) -> `pp.py render <slug> preview 60` -> look at
`preview.mp4` once via a 1-frame-per-4-s sheet if needed -> fix by beat -> `pp.py stage <slug> preview_review`.

## /video (full, gate 7)
1. `pp.py render <slug> chunks` (renders missing chunks of ~87 s each; safe to re-run after a timeout),
   then `join`, `mix`, `qa`, `small`.
2. `qa` prints duration diff, black/frozen stretches, loudness, and writes `qa.png`. View that ONE sheet and
   check `src/video/qa_checklist.md`. Look closer only at flagged frames.
3. Fix with `pp.py render <slug> range <a> <b>` (re-renders seconds a..b into the master), then `mix`,
   `small` again. Never re-render the whole video for a local note.
4. `pp.py stage <slug> video_review`. Deliver `videos/<slug>/<slug>-upload.mp4` (masters over ~500 MB
   can't be attached) and state honestly what still falls short. Stop. The owner uploads it.
