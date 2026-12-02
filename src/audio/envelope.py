"""Per-frame loudness envelope (0..1) of the narration, for talking mouths in the engine.

  python src/audio/envelope.py <narration.wav> <env.json> [--fps 30]

Computed once per episode and passed to the engine as props.env.
"""
from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path

import array


def write(wav: Path, out: Path, fps: int = 30) -> int:
    sr = 48000
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", str(wav), "-ac", "1", "-ar", str(sr), "-f", "s16le", "-"])
    pcm = array.array("h", raw)
    hop = sr // fps
    vals = []
    for i in range(0, len(pcm), hop):
        seg = pcm[i:i + hop]
        vals.append((sum(x * x for x in seg) / max(len(seg), 1)) ** 0.5)
    peak = sorted(vals)[int(len(vals) * 0.98)] if vals else 1.0
    env = [round(min(v / (peak or 1), 1.0), 2) for v in vals]
    out.write_text(json.dumps(env))
    return len(env)


if __name__ == "__main__":
    import argparse
    ap = argparse.ArgumentParser()
    ap.add_argument("wav")
    ap.add_argument("out")
    ap.add_argument("--fps", type=int, default=30)
    a = ap.parse_args()
    print(f"{write(Path(a.wav), Path(a.out), a.fps)} frames -> {a.out}", file=sys.stderr)
