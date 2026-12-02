# /audio: narration and timings

No approval gate; runs right after the script is approved. Pure code, almost no Claude tokens.

- **Worker (default, Gemini TTS, voice Puck):** set `TTS_API_KEY` in `.env`, then `python pp.py audio <slug>`.
  Calls `[voice].worker_url` + `/tts` with chunks under 9,000 characters (the worker refuses over 10,000),
  joins them with short gaps, then aligns sentences with `audio/align.py`.
  Quick check: `curl -X POST <worker_url>/tts -H "Authorization: Bearer $TTS_API_KEY" -H "Content-Type: application/json" -d '{"text":"Hello from Past Pages.","voice":"Puck"}' -o test.wav`
- **Edge (free, exact word timings):** `python pp.py audio <slug> --provider edge`.
- **Gemini via API:** set `GEMINI_API_KEY`, then `python pp.py audio <slug> --provider gemini`
  (voice, model and style line come from `channel.toml [voice]`). Sentence timings come from
  `audio/align.py`: exact if `faster-whisper` is installed, otherwise approximate.
- **Gemini by hand (AI Studio):** `python pp.py chunks <slug>` writes `narration_chunks.md`. The owner voices
  each chunk, saves `audio/chunks_raw/1.wav, 2.wav ...`, then `python pp.py audio <slug> --provider manual`.

Outputs in the episode folder: `narration.txt`, `narration.wav` (-16 LUFS), `timings.json`
(sentences, and words for edge), `env.json` (per-frame loudness for mouths). Stage becomes `audio_done`.
Reply with duration vs. target and "next: /storyboard". If the duration is more than 10% off the
target length, say so.
