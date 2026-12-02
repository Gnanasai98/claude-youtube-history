# Components

## The channel profile

The active channel is chosen by `PP_CHANNEL` (default `past-pages`). What each file in a profile holds
and how to add a channel: `src/channels/README.md`. Rule: [STRUCT-04].

## The render engine

`src/video/engine/` is a Remotion 4 (React + TypeScript) project. `render.sh` bundles it once, then
renders stills, a preview, chunks, joins and mixes, each as one quiet step, so a failed chunk can be
re-rendered alone and a bad range spliced with `rerender_range.sh` instead of a full re-render.

## External services

| Service | Used by | Credential |
|---|---|---|
| YouTube Data API | research, compare, publish | `YOUTUBE_API_KEY`, quota tracked in `src/core/youtube/quota_tracker.py` |
| YouTube OAuth | publish (private upload), analytics | `YT_CLIENT_ID`, `YT_CLIENT_SECRET`, `YT_REFRESH_TOKEN` |
| Cloudflare Worker TTS | audio (worker provider) | `TTS_API_KEY` |
| Gemini TTS | audio (gemini provider) | `GEMINI_API_KEY` |
| edge-tts | audio (default free provider) | none |

Keys: [SAFE-02]. Quota and paid calls: [SAFE-03].
