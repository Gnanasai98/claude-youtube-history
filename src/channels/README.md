# Channel profiles

Everything that makes a channel *that* channel lives in one folder here. The rest of the repo is generic.

```
src/channels/<name>/
  channel.toml        id, competitors, lengths, defaults, voice, report and publish settings
  style_guide.md      the narration voice, Script DNA, honesty rules, banned phrases
  style_refs/         2-3 transcripts of the channel's best videos (the writer matches their rhythm)
  title_patterns.md   title formulas and rules
  video_rules.md      pace menu, shot vocabulary, on-screen text, rhythm, camera rules
  art/                ART_STYLE.md + character sheet
```

## Reusing the pipeline for another channel
1. `cp -r src/channels/past-pages src/channels/<new>`, then edit every file (start with `channel.toml`).
2. Set `PP_CHANNEL=<new>` and a separate `PP_WORKSPACE` in `.env`.
3. The Remotion engine (`src/video/engine/`) is drawn in the Past Pages papercraft style. A channel with a
   different look needs its own rig, sets and `src/video/engine/src/Paper/style.ts` tokens; everything before the
   storyboard stage works unchanged.
