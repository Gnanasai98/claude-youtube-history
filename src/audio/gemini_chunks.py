"""Voice-over kit for the manual voice gate: the approved script split into chunks you paste
into Google AI Studio (Gemini TTS, voice from channel.toml [voice].gemini_voice, Puck).

  python pp.py chunks [slug]
  (also written automatically by `pp.py audio` when provider = manual and no voice file exists)

Writes scripts/<slug>/narration_chunks.md:
  - the voice name and one Style line (channel profile + pronunciations from script.md's header)
  - each chunk as a ready-to-paste block, under [voice].worker_max_chars characters and about
    [voice].chunk_words words, split at paragraph then sentence boundaries
  - short bracketed delivery cues on the lines that need them (hook, deadpan cards, skit lines,
    one-line punches). Gemini TTS treats bracketed tags as directions. If a take reads one aloud,
    delete the cues from that chunk and re-generate.
Then the owner sends back the audio: one file as audio/voice.wav|mp3, or one per chunk as
audio/chunks_raw/1.wav|mp3, 2... and runs `pp.py audio` again.
"""
from __future__ import annotations

import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from audio.tts import chunk_chars  # noqa: E402
from core.config import channel, episode_dir  # noqa: E402
from core.markup import blocks  # noqa: E402


def cued_lines(md: str) -> list[str]:
    """Spoken lines (same order as core.markup.spoken_text) with a delivery cue where it helps."""
    out, first = [], True
    for b in blocks(md):
        if b.kind not in ("para", "skit") or not b.text:
            continue
        t = b.text
        if first:
            cue = "[hooked, slightly slower, pulling the listener in]"
            first = False
        elif b.kind == "skit":
            cue = "[quick comic aside, a bit playful]"
        elif "CARD" in b.tags:
            cue = "[flat deadpan, short beat before it]"
        elif len(t.split()) <= 6:
            cue = "[punchy, deadpan]"
        elif "QUOTE" in b.tags:
            cue = "[quoting, a touch more serious]"
        else:
            cue = ""
        out.append(f"{cue} {t}".strip())
    return out


def make(slug: str) -> Path:
    v = channel().data["voice"]
    d = episode_dir(slug)
    md = (d / "script.md").read_text()
    pron = re.search(r"\|\s*Pronunciation\s*\|\s*(.+?)\s*\|", md)
    style = v["gemini_style"] + (f" Pronounce: {pron.group(1)}." if pron else "")
    limit = min(int(v.get("worker_max_chars", 9000)), 10_000)
    chunks = chunk_chars(cued_lines(md), limit, v.get("chunk_words"))
    total = sum(len(re.sub(r"\[[^\]]*\]", "", c).split()) for c in chunks)
    out = [f"# Voice-over kit: {len(chunks)} chunk(s), {total} words, about {total / 150:.1f} min\n",
           f"1. Open Google AI Studio, Speech generation (single speaker). Voice: **{v['gemini_voice']}**.",
           "2. Paste the Style line into the style box and one chunk at a time into the text box.",
           "3. Bracketed cues are directions, not words. If a take reads one aloud, delete the cues and re-run.",
           f"4. Send back the audio: one file (`audio/voice.wav` or `.mp3`) or one per chunk "
           f"(`audio/chunks_raw/1.wav`, `2.wav` ...). Then run `python pp.py audio {slug}`.\n",
           f"**Voice:** {v['gemini_voice']}\n",
           f"**Style:** {style}\n"]
    for i, c in enumerate(chunks, 1):
        n = len(re.sub(r"\[[^\]]*\]", "", c).split())
        out.append(f"## Chunk {i} of {len(chunks)} ({n} words, {len(c):,} chars, about {n / 150:.1f} min)\n\n```\n{c}\n```\n")
    p = d / "narration_chunks.md"
    p.write_text("\n".join(out))
    (d / "audio" / "chunks_raw").mkdir(parents=True, exist_ok=True)
    return p


if __name__ == "__main__":
    print(make(sys.argv[1]))
