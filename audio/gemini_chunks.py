"""Split the approved script into Gemini-sized chunks for manual voicing in Google AI Studio.

  python pp.py chunks [slug]

Writes scripts/<slug>/narration_chunks.md: one Style line (from the channel profile, plus
pronunciations found in script.md's header) and one text block per chunk. Generate each chunk,
save it as scripts/<slug>/audio/chunks_raw/<n>.wav, then run `pp.py audio --provider manual`.
"""
from __future__ import annotations

import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from audio.tts import chunk_paragraphs  # noqa: E402
from core.config import channel, episode_dir  # noqa: E402
from core.markup import spoken_text  # noqa: E402


def make(slug: str) -> Path:
    v = channel().data["voice"]
    d = episode_dir(slug)
    md = (d / "script.md").read_text()
    pron = re.search(r"\|\s*Pronunciation\s*\|\s*(.+?)\s*\|", md)
    style = v["gemini_style"] + (f" Pronounce: {pron.group(1)}." if pron else "")
    paras = [p for p in spoken_text(md).split("\n\n") if p.strip()]
    chunks = chunk_paragraphs(paras, v["chunk_words"])
    out = [f"# Narration in {len(chunks)} chunks for Gemini TTS\n",
           "Generate each chunk separately. Paste the Style line into the style box and the chunk into the text box.",
           f"Save chunk N as `audio/chunks_raw/N.wav`, then run `python pp.py audio {slug} --provider manual`.\n",
           f"**Style:** {style}\n"]
    for i, c in enumerate(chunks, 1):
        n = len(c.split())
        out.append(f"## Chunk {i} of {len(chunks)} ({n} words, about {n / 150:.1f} min)\n\n```\n{c}\n```\n")
    p = d / "narration_chunks.md"
    p.write_text("\n".join(out))
    (d / "audio" / "chunks_raw").mkdir(parents=True, exist_ok=True)
    return p


if __name__ == "__main__":
    print(make(sys.argv[1]))
