"""Narration: script.md -> narration.wav + timings.json.

  python pp.py audio [slug] [--provider worker|edge|gemini|manual]

Providers (default from src/channels/<ch>/channel.toml [voice].provider):
  worker  Gemini TTS through our Cloudflare Worker (POST <worker_url>/tts, needs TTS_API_KEY).
          Voice from [voice].worker_voice (Puck). Text is sent in chunks under the worker's
          10,000-character limit, split at paragraph then sentence boundaries. No word timings,
          so src/audio/align.py places sentences afterwards, as for gemini.
  edge    Free Microsoft Edge neural voice. Gives per-word timings directly. Works offline of any key.
  gemini  Gemini TTS over the REST API (needs GEMINI_API_KEY). Better acting, no word timings,
          so src/audio/align.py places sentences on the waveform afterwards.
  manual  The voice gate (current default). The first run writes the voice-over kit
          narration_chunks.md (Puck, chunks under the 10k limit, delivery cues), sets the stage to
          voice_needed and stops. The owner sends back the audio: one file saved as
          scripts/<slug>/audio/voice.wav|mp3|m4a, or one per chunk in audio/chunks_raw/1.wav|mp3, 2...
          The next run joins, normalises and aligns them, like any other provider.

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
import re
import subprocess
import sys
import tempfile
import time
import urllib.error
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


# ---------- worker (Cloudflare -> Gemini TTS) ----------

WORKER_LIMIT = 10_000   # hard limit enforced by the worker


def _split_long(text: str, max_chars: int) -> list[str]:
    """Split one over-long paragraph at sentence ends, then at spaces as a last resort."""
    out, cur = [], ""
    for sent in re.split(r"(?<=[.!?…])\s+", text.strip()):
        while len(sent) > max_chars:   # a single monster sentence: cut at a space
            cut = sent.rfind(" ", 0, max_chars)
            cut = cut if cut > 0 else max_chars
            if cur:
                out.append(cur)
                cur = ""
            out.append(sent[:cut].strip())
            sent = sent[cut:].strip()
        if cur and len(cur) + 1 + len(sent) > max_chars:
            out.append(cur)
            cur = sent
        else:
            cur = f"{cur} {sent}".strip()
    if cur:
        out.append(cur)
    return out


def chunk_chars(paragraphs: list[str], max_chars: int, max_words: int | None = None) -> list[str]:
    """Group paragraphs into chunks of at most max_chars (and max_words, if given).

    Paragraphs stay whole when they fit; an over-long one is split at sentence ends.
    """
    pieces = []
    for p in paragraphs:
        pieces.extend([p] if len(p) <= max_chars else _split_long(p, max_chars))
    chunks, cur, n = [], [], 0
    for p in pieces:
        size = sum(len(x) for x in cur) + 2 * len(cur) + len(p)
        w = len(p.split())
        if cur and (size > max_chars or (max_words and n + w > max_words)):
            chunks.append("\n\n".join(cur))
            cur, n = [], 0
        cur.append(p)
        n += w
    if cur:
        chunks.append("\n\n".join(cur))
    assert all(len(c) <= max_chars for c in chunks)
    return chunks


def _worker_post(url: str, key: str, text: str, voice: str) -> bytes:
    body = json.dumps({"text": text, "voice": voice}).encode()
    req = urllib.request.Request(url, body, {"Content-Type": "application/json", "Authorization": f"Bearer {key}"}, method="POST")
    with urllib.request.urlopen(req, timeout=600) as r:
        ctype = r.headers.get("Content-Type", "")
        data = r.read()
    if "json" in ctype or data[:1] == b"{":
        raise RuntimeError(f"worker returned no audio: {data[:300]!r}")
    return data


def voice_worker(chunks: list[str], tmp: Path, v: dict) -> list[Path]:
    """One POST per chunk to <worker_url>/tts. Returns 24 kHz mono wav parts."""
    key = os.environ.get("TTS_API_KEY")
    if not key:
        raise SystemExit("TTS_API_KEY is not set. Add it to .env (never commit it), or use --provider edge.")
    base = os.environ.get("PP_TTS_URL", v["worker_url"]).rstrip("/")
    url = base if base.endswith("/tts") else base + "/tts"   # any other path hits the image generator
    voice = v.get("worker_voice", "Puck")
    parts = []
    for i, text in enumerate(chunks, 1):
        for attempt in range(4):
            try:
                data = _worker_post(url, key, text, voice)
                break
            except urllib.error.HTTPError as e:
                msg = e.read()[:300]
                if e.code in (400, 401, 405):   # our fault: retrying will not help
                    raise SystemExit(f"worker TTS refused chunk {i}: HTTP {e.code} {msg!r}")
                print(f"  worker retry {attempt + 1} chunk {i}: HTTP {e.code} {msg!r}", file=sys.stderr)
            except Exception as e:
                print(f"  worker retry {attempt + 1} chunk {i}: {e!r}", file=sys.stderr)
            time.sleep(5 * (attempt + 1))
        else:
            raise RuntimeError(f"worker TTS failed on chunk {i}")
        raw = tmp / f"w{i}.bin"
        raw.write_bytes(data)
        wav = tmp / f"w{i}.wav"
        _ff("-i", raw, "-ar", "24000", "-ac", "1", wav)   # ffmpeg sniffs wav/mp3/ogg
        parts.append(wav)
        print(f"  chunk {i}/{len(chunks)} voiced ({len(text)} chars)")
    return parts


def _with_gaps(parts: list[Path], tmp: Path) -> list[Path]:
    gap = tmp / "gap.wav"
    _ff("-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono", "-t", GAP, gap)
    out = []
    for i, p in enumerate(parts):
        out.append(p)
        if i < len(parts) - 1:
            out.append(gap)
    return out


# ---------- manual ----------

AUDIO_EXT = (".wav", ".mp3", ".m4a", ".ogg", ".flac")


def manual_files(d: Path) -> list[Path]:
    """The owner's voice file(s): audio/voice.* wins, else audio/chunks_raw/<n>.* in number order."""
    single = [p for p in sorted((d / "audio").glob("voice.*")) if p.suffix.lower() in AUDIO_EXT]
    if single:
        return single[:1]
    raw = d / "audio" / "chunks_raw"
    files = [p for p in raw.glob("*") if p.suffix.lower() in AUDIO_EXT] if raw.exists() else []
    return sorted(files, key=lambda p: (0, int(p.stem)) if p.stem.isdigit() else (1, p.stem))


def _to_wav(src: Path, tmp: Path, i: int) -> Path:
    wav = tmp / f"m{i}.wav"
    _ff("-i", src, "-ar", "24000", "-ac", "1", wav)   # mp3/m4a/wav all become the same format
    return wav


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

    if provider == "worker":
        limit = min(int(v.get("worker_max_chars", 9000)), WORKER_LIMIT)
        chunks = chunk_chars(paragraphs, limit, v.get("chunk_words"))
        parts = _with_gaps(voice_worker(chunks, tmp, v), tmp)
    elif provider == "edge":
        parts, words = voice_edge(paragraphs, tmp, v)
    elif provider == "gemini":
        parts = voice_gemini(chunk_paragraphs(paragraphs, v["chunk_words"]), tmp, v)
    elif provider == "manual":
        found = manual_files(d)
        if not found:
            from audio import gemini_chunks
            kit = gemini_chunks.make(slug)
            return {"voice_needed": True, "kit": str(kit), "drop": str(d / "audio")}
        parts = [_to_wav(f, tmp, i) for i, f in enumerate(found, 1)]
        if len(parts) > 1:
            parts = _with_gaps(parts, tmp)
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
    ap.add_argument("--provider", choices=["worker", "edge", "gemini", "manual"])
    a = ap.parse_args()
    print(json.dumps(make(a.slug, a.provider)))
