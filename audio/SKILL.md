# /audio: narration and timings

No approval gate; runs right after the script is approved. Pure code, almost no Claude tokens.

- **Edge (default, free, exact word timings):** `python pp.py audio <slug>`.
- **Gemini via API:** set `GEMINI_API_KEY`, then `python pp.py audio <slug> --provider gemini`
  (voice, model and style line come from `channel.toml [voice]`). Sentence timings come from
  `audio/align.py`: exact if `faster-whisper` is installed, otherwise approximate.
- **Gemini by hand (AI Studio):** `python pp.py chunks <slug>` writes `narration_chunks.md`. The owner voices
  each chunk, saves `audio/chunks_raw/1.wav, 2.wav ...`, then `python pp.py audio <slug> --provider manual`.

Outputs in the episode folder: `narration.txt`, `narration.wav` (-16 LUFS), `timings.json`
(sentences, and words for edge), `env.json` (per-frame loudness for mouths). Stage becomes `audio_done`.
Reply with duration vs. target and "next: /storyboard". If the duration is more than 10% off the
target length, say so.
