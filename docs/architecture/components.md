# Components

## The channel profile

The active channel is chosen by `PP_CHANNEL` (default `past-pages`). What each file in a profile holds
and how to add a channel: `src/channels/README.md`. Rule: [STRUCT-04].

## The render engine

`src/video/engine/` is a Remotion 4 (React + TypeScript) project. `render.sh` bundles it once, then
renders stills, a preview, chunks, joins and mixes, each as one quiet step, so a failed chunk can be
re-rendered alone and a bad range spliced with `rerender_range.sh` instead of a full re-render.

`src/video/engine/src/Cine/` is a three.js prototype (via `@remotion/three`), not yet used by episodes:
seeded procedural textures, cave, props and scatter, `SheetRig` characters as lit, shadow-casting cards,
and post-processing. Its benchmark composition `GoldMine` renders without a GPU with
`npx remotion render GoldMine out/goldmine.mp4 --gl=swangle` (about 3.5 s a frame on 4 CPU cores).
`PainterlyCave` is the painterly direction under test: one continuous smoothed cave mesh (`cavern.ts`), the
painterly material (`painterly.ts`: brush-stroke atlas, triplanar, strata, warm painted shadows), a Kuwahara
paint filter in `post.tsx`, and flat illustrated `FlatCard` characters drawn after that filter so line art stays clean.
`IllustratedMine` is revision 2: layered strata cave (`geology.ts`: ledges, joints, cracks, continuous gold vein,
story props), the painted rock atlas (`rockpaint.ts`, no blur), and `Paper/ExplorerRig.tsx`, an optional explorer
variant (big head, thin limbs); the house character sheet and `SheetRig` are unchanged.

## External services

| Service | Used by | Credential |
|---|---|---|
| YouTube Data API | research, compare, publish | `YOUTUBE_API_KEY`, quota tracked in `src/core/youtube/quota_tracker.py` |
| YouTube OAuth | publish (private upload), analytics | `YT_CLIENT_ID`, `YT_CLIENT_SECRET`, `YT_REFRESH_TOKEN` |
| Cloudflare Worker TTS | audio (worker provider) | `TTS_API_KEY` |
| Gemini TTS | audio (gemini provider) | `GEMINI_API_KEY` |
| edge-tts | audio (default free provider) | none |

Keys: [SAFE-02]. Quota and paid calls: [SAFE-03].
