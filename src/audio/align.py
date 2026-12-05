"""Place script sentences on a narration waveform (for audio without word timings).

  python src/audio/align.py <narration.wav> <narration.txt> [--out timings.json]

Method 1, exact (used when `faster-whisper` is installed: pip install faster-whisper):
 speech recognition gives per-word times, and the script's words are matched onto them.
 Set PP_WHISPER_MODEL (default base.en). The model downloads once from Hugging Face.

Method 2, approximate fallback (no model, no network, runs in seconds):
 1. ffmpeg silencedetect finds the pauses.
 2. Each sentence gets a share of the speaking time (pauses removed) in proportion to its length
    in characters, so long dramatic pauses do not push later sentences off.
 3. Every sentence boundary snaps to the middle of the nearest pause within +/-1.5 s and the
    running estimate re-anchors there, so errors do not pile up.
It is only approximate (often several seconds off mid-video when the reading pace varies), so
treat its output as a draft: check the preview, or install faster-whisper, or voice with edge.
"""
from __future__ import annotations

import json
import re
import subprocess
import sys
from pathlib import Path


def silences(wav: Path, noise_db: int = -35, min_d: float = 0.18) -> list[tuple[float, float]]:
    p = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(wav), "-af", f"silencedetect=n={noise_db}dB:d={min_d}", "-f", "null", "-"],
                       capture_output=True, text=True)
    starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", p.stderr)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", p.stderr)]
    return list(zip(starts, ends))


def _duration(wav: Path) -> float:
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(wav)]))


def align(wav: Path, sents: list[str], window: float = 1.5) -> list[dict]:
    total = _duration(wav)
    sil = [(a, b) for a, b in silences(wav)]
    # speech intervals = the gaps between silences
    speech, t = [], 0.0
    for a, b in sil:
        if a > t:
            speech.append((t, a))
        t = max(t, b)
    if t < total:
        speech.append((t, total))
    talk = sum(b - a for a, b in speech) or total

    def at_speech(x: float) -> float:
        """Real time at which x seconds of actual speech have passed."""
        for a, b in speech:
            if x <= b - a:
                return a + x
            x -= b - a
        return total

    weights = [max(len(s), 1) for s in sents]
    lead, tail = (speech[0][0], speech[-1][1]) if speech else (0.0, total)
    bounds, acc = [lead], 0.0
    for w in weights[:-1]:
        acc += talk * w / sum(weights)
        guess = at_speech(acc)
        # snap to the middle of the nearest pause; sentence ends sit in pauses
        near = [(a, b) for a, b in sil if abs((a + b) / 2 - guess) <= window and (a + b) / 2 > bounds[-1] + 0.3]
        if near:
            a, b = min(near, key=lambda ab: abs((ab[0] + ab[1]) / 2 - guess))
            bounds.append((a + b) / 2)
            acc = sum(min(max(bounds[-1] - s0, 0), s1 - s0) for s0, s1 in speech)  # re-anchor
        else:
            bounds.append(guess)
    bounds.append(tail)
    return [{"start": round(bounds[i], 3), "end": round(bounds[i + 1], 3), "text": s} for i, s in enumerate(sents)]


def _norm(w: str) -> str:
    return re.sub(r"[^a-z0-9]", "", w.lower())


def align_whisper(wav: Path, sents: list[str]) -> list[dict] | None:
    try:
        from faster_whisper import WhisperModel
    except ImportError:
        return None
    import os
    model = WhisperModel(os.environ.get("PP_WHISPER_MODEL", "base.en"), device="cpu", compute_type="int8")
    # decode with ffmpeg ourselves: avoids PyAV version clashes inside faster-whisper
    import numpy as np
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", str(wav), "-ac", "1", "-ar", "16000", "-f", "s16le", "-"],
                         capture_output=True, check=True).stdout
    audio = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768.0
    segs, _ = model.transcribe(audio, word_timestamps=True)
    asr = [{"start": w.start, "end": w.end, "text": w.word} for s in segs for w in s.words]
    return match_words(sents, asr, _duration(wav))


def match_words(sents: list[str], words: list[dict], total: float | None = None) -> list[dict]:
    """Map script sentences onto timed words (from TTS or speech recognition), tolerating
    differences such as numbers read as several words."""
    import difflib
    timed = [(w["start"], w["end"], _norm(w["text"])) for w in words]
    script, owner = [], []
    for i, s in enumerate(sents):
        for w in re.findall(r"[A-Za-z0-9][A-Za-z0-9'’\-]*", s):
            script.append(_norm(w))
            owner.append(i)
    sm = difflib.SequenceMatcher(a=script, b=[t[2] for t in timed], autojunk=False)
    t_of = {}
    for blk in sm.get_matching_blocks():
        for k in range(blk.size):
            t_of[blk.a + k] = timed[blk.b + k]
    starts, ends = [None] * len(sents), [None] * len(sents)
    for j, i in enumerate(owner):
        if j in t_of:
            if starts[i] is None:
                starts[i] = t_of[j][0]
            ends[i] = t_of[j][1]
    for i in range(len(sents)):  # sentences with no matched word sit right after the previous one
        if starts[i] is None:
            starts[i] = ends[i] = ends[i - 1] if i and ends[i - 1] is not None else 0.0
    total = total if total is not None else (timed[-1][1] if timed else 0.0)
    out = []
    for i, s in enumerate(sents):
        end = starts[i + 1] if i + 1 < len(sents) else min((ends[i] or 0) + 0.3, total)
        out.append({"start": round(starts[i], 3), "end": round(max(end, starts[i]), 3), "text": s})
    return out


def best(wav: Path, sents: list[str]) -> tuple[list[dict], str]:
    w = align_whisper(wav, sents)
    return (w, "whisper") if w else (align(wav, sents), "pauses (approximate)")


def sentences_from_words(sents: list[str], words: list[dict]) -> list[dict]:
    """With per-word timings (edge), sentence times come straight from the words."""
    return match_words(sents, words)


if __name__ == "__main__":
    import argparse
    sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
    from core.markup import sentences
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("wav")
    ap.add_argument("text")
    ap.add_argument("--out")
    a = ap.parse_args()
    res, how = best(Path(a.wav), sentences(Path(a.text).read_text().replace("\n\n", "\n")))
    out = Path(a.out) if a.out else Path(a.wav).with_name("timings.json")
    out.write_text(json.dumps({"duration": _duration(Path(a.wav)), "sentences": res, "words": []}, indent=1, ensure_ascii=False))
    print(f"{len(res)} sentences ({how}) -> {out}")
