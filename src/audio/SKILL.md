# /audio: narration and timings

Runs right after the script is approved. Pure code, almost no Claude tokens.

## Voice gate (default: `provider = "manual"`, voice Puck)
The owner voices the script in Google AI Studio for now. `/audio` has two passes:

1. **No voice file yet:** `python pp.py audio <slug>` writes `narration_chunks.md` (voice Puck, the Style
   line, chunks under 9,000 characters / ~550 words split at paragraph then sentence breaks, short
   bracketed delivery cues) and sets the stage to `voice_needed`. Deliver `narration_chunks.md` and
   **ask the owner to send back the MP3 or WAV**. Stop here. This is a gate: wait for the file.
2. **File received:** save it as `scripts/<slug>/audio/voice.mp3` (or `.wav`/`.m4a`), or several files as
   `audio/chunks_raw/1.mp3, 2.mp3 ...` in chunk order. Run `python pp.py audio <slug>` again: it joins,
   masters to -16 LUFS, aligns sentences and writes the envelope. Stage becomes `audio_done`.

## Other providers (config options, `--provider` or `channel.toml [voice].provider`)
- **Worker (Gemini TTS, voice Puck):** set `TTS_API_KEY` in `.env`, then `--provider worker`.
  Calls `[voice].worker_url` + `/tts` with chunks under 9,000 characters (the worker refuses over 10,000).
  Needs Cloudflare AI Gateway credits. Live check: Actions → "TTS smoke test" → Run workflow.
- **Edge (free, exact word timings):** `--provider edge` (voice `[voice].edge_voice`).
- **Gemini via API:** set `GEMINI_API_KEY`, then `--provider gemini`.

Sentence timings for non-edge audio come from `src/audio/align.py`: exact if `faster-whisper` is installed,
otherwise approximate.

Outputs in the episode folder: `narration.txt`, `narration.wav` (-16 LUFS), `timings.json`
(sentences, and words for edge), `env.json` (per-frame loudness for mouths).
Reply with duration vs. target and "next: /storyboard". If the duration is more than 10% off the
target length, say so.
