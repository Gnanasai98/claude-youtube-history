"""Narration: script.md -> narration.wav + timings.json.

  python pp.py audio [slug] [--provider edge|gemini|manual]

Providers (default from channels/<ch>/channel.toml [voice].provider):
  edge    Free Microsoft Edge neural voice. Gives per-word timings directly. Works offline of any key.
  gemini  Gemini TTS over the REST API (needs GEMINI_API_KEY). Better acting, no word timings,
          so audio/align.py places sentences on the waveform afterwards.
  manual  You generate audio yourself (e.g. Google AI Studio) from narration_chunks.md
          (`pp.py chunks`), drop the files in scripts/<slug>/audio/chunks_raw/1.wav, 2.wav...,
          then run this again with --provider manual to join, normalise and align them.

Output in scripts/<slug>/:
  narration.wav     48 kHz mono, loudness-normalised to -16 LUFS
  timings.json      {"duration", "sentences": [{start,end,text}], "words": [{start,end,text}] (edge only)}
  env.json          per-frame (30 fps) loudness envelope for mouth movement
"""
from __future__ import annotations

import asyncio
import base64
import json
import os
import subprocess
import sys
import tempfile
import time
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from core.config import channel, episode_dir  # noqa: E402
from core.markup import sentences, spoken_text  # noqa: E402

GAP = 0.28    # silence between paragraphs, seconds
TAIL = 0.6


def _ff(*args):
    subprocess.run(["ffmpeg", "-v", "error", "-y", *map(str, args)], check=True)


def duration(path: Path) -> float:
    out = subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)])
    return float(out.strip())


def _trust_proxy_ca():
    ca = Path.home() / ".ccr" / "ca-bundle.crt"
    if ca.exists():
        try:
            import certifi
            certifi.where = lambda: str(ca)
        except ImportError:
            pass


# ---------- edge ----------

async def _edge(text: str, mp3: Path, voice: str, rate: str):
    import edge_tts
    comm = edge_tts.Communicate(text, voice, rate=rate, boundary="WordBoundary")
    words = []
    with open(mp3, "wb") as fh:
        async for chunk in comm.stream():
            if chunk["type"] == "audio":
                fh.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                s = chunk["offset"] / 1e7
                words.append({"text": chunk["text"], "start": s, "end": s + chunk["duration"] / 1e7})
    return words


def voice_edge(paragraphs: list[str], tmp: Path, v: dict) -> tuple[list[Path], list[dict]]:
    _trust_proxy_ca()
    parts, all_words, t = [], [], 0.0
    gap = tmp / "gap.wav"
    _ff("-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono", "-t", GAP, gap)
    for i, text in enumerate(paragraphs):
        mp3 = tmp / f"p{i:03d}.mp3"
        for attempt in range(5):
            try:
                words = asyncio.run(_edge(text, mp3, v["edge_voice"], v["edge_rate"]))
                if words:
                    break
            except Exception as e:  # network hiccups
                print(f"  retry {attempt + 1} paragraph {i}: {e!r}", file=sys.stderr)
            time.sleep(2 * (attempt + 1))
        else:
            raise RuntimeError(f"edge voice failed on paragraph {i}")
        wav = tmp / f"p{i:03d}.wav"
        _ff("-i", mp3, "-t", f"{words[-1]['end'] + 0.15:.3f}", "-ar", "24000", "-ac", "1", wav)
        for w in words:
            all_words.append({"text": w["text"], "start": round(t + w["start"], 3), "end": round(t + w["end"], 3)})
        parts.append(wav)
        t += duration(wav)
        if i < len(paragraphs) - 1:
            parts.append(gap)
            t += GAP
    return parts, all_words


# ---------- gemini ----------

def voice_gemini(chunks: list[str], tmp: Path, v: dict) -> list[Path]:
    """One request per chunk. Returns 24 kHz mono wav parts."""
    key = os.environ.get("GEMINI_API_KEY")
    if not key:
        raise SystemExit("GEMINI_API_KEY is not set. Add it to .env, or use --provider manual.")
    model = os.environ.get("PP_GEMINI_MODEL", v["gemini_model"])
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
    parts = []
    for i, text in enumerate(chunks, 1):
        body = {
            "contents": [{"parts": [{"text": f"{v['gemini_style']}\n\n{text}"}]}],
            "generationConfig": {
                "responseModalities": ["AUDIO"],
                "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": v["gemini_voice"]}}},
            },
        }
        req = urllib.request.Request(url, json.dumps(body).encode(), {"Content-Type": "application/json", "x-goog-api-key": key})
        for attempt in range(4):
            try:
                with urllib.request.urlopen(req, timeout=600) as r:
                    data = json.loads(r.read())
                break
            except Exception as e:
                print(f"  gemini retry {attempt + 1} chunk {i}: {e!r}", file=sys.stderr)
                time.sleep(5 * (attempt + 1))
        else:
            raise RuntimeError(f"gemini TTS failed on chunk {i}")
        b64 = data["candidates"][0]["content"]["parts"][0]["inlineData"]["data"]
        pcm = tmp / f"c{i}.pcm"
        pcm.write_bytes(base64.b64decode(b64))
        wav = tmp / f"c{i}.wav"
        _ff("-f", "s16le", "-ar", "24000", "-ac", "1", "-i", pcm, wav)
        parts.append(wav)
        print(f"  chunk {i}/{len(chunks)} voiced")
    return parts


def chunk_paragraphs(paragraphs: list[str], max_words: int) -> list[str]:
    chunks, cur, n = [], [], 0
    for p in paragraphs:
        w = len(p.split())
        if cur and n + w > max_words:
            chunks.append("\n\n".join(cur))
            cur, n = [], 0
        cur.append(p)
        n += w
    if cur:
        chunks.append("\n\n".join(cur))
    return chunks


# ---------- shared ----------

def join(parts: list[Path], out: Path, tmp: Path) -> float:
    lst = tmp / "list.txt"
    lst.write_text("".join(f"file '{p}'\n" for p in parts))
    _ff("-f", "concat", "-safe", "0", "-i", lst, "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", "48000", "-ac", "1", out)
    return duration(out)


def make(slug: str, provider: str | None = None, source: str = "script.md") -> dict:
    ch = channel()
    v = ch.data["voice"]
    provider = provider or v["provider"]
    d = episode_dir(slug)
    src = d / source
    if not src.exists():
        raise SystemExit(f"{src} not found. The script must be approved first.")
    text = spoken_text(src.read_text())
    (d / "narration.txt").write_text(text + "\n")
    paragraphs = [p for p in text.split("\n\n") if p.strip()]
    tmp = Path(tempfile.mkdtemp(prefix=f"pp-{slug}-"))
    out = d / "narration.wav"
    words = None

    if provider == "edge":
        parts, words = voice_edge(paragraphs, tmp, v)
    elif provider == "gemini":
        parts = voice_gemini(chunk_paragraphs(paragraphs, v["chunk_words"]), tmp, v)
    elif provider == "manual":
        raw = d / "audio" / "chunks_raw"
        parts = sorted(raw.glob("*.wav"), key=lambda p: int(p.stem) if p.stem.isdigit() else p.stem) if raw.exists() else []
        if not parts:
            raise SystemExit(f"Put your recorded chunks in {raw}/1.wav, 2.wav ... first (see `pp.py chunks`).")
    else:
        raise SystemExit(f"Unknown provider {provider}")

    dur = join(parts, out, tmp)
    from audio import align, envelope
    if words:
        sents = align.sentences_from_words(sentences(text.replace("\n\n", "\n")), words)
    else:
        sents, how = align.best(out, sentences(text.replace("\n\n", "\n")))
        print(f"  sentence timings: {how}")
    timings = {"provider": provider, "duration": round(dur + TAIL, 3), "sentences": sents, "words": words or []}
    (d / "timings.json").write_text(json.dumps(timings, indent=1, ensure_ascii=False))
    envelope.write(out, d / "env.json")
    return {"narration": str(out), "duration": round(dur, 1), "sentences": len(sents), "provider": provider}


if __name__ == "__main__":
    import argparse
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("slug")
    ap.add_argument("--provider", choices=["edge", "gemini", "manual"])
    a = ap.parse_args()
    print(json.dumps(make(a.slug, a.provider)))
