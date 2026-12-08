"""Voice and render an automated episode for The Else in one step (Edge TTS + PIL/ffmpeg engine).

  python pp.py auto build <slug> [--stills]   voice every paragraph, render, mix -> videos/<slug>/<slug>-upload.mp4
  python pp.py auto titles                    the channel's last 50 upload titles (avoid repeats)

Reads from the episode folder ($PP_WORKSPACE/scripts/<slug>/):
  narration.txt   paragraphs separated by blank lines (read aloud as written)
  scenes.py       SCENES = [...] built with motion/engine.py, exactly one Scene per paragraph
  pics/           optional images the scenes use
Writes chapters.txt (YouTube chapter list) next to them. A 1-minute episode renders as a 1080x1920 Short.
--stills writes stills.jpg (one frame per scene) and stops, so the scenes can be checked before the render.
--thumb renders THUMB from thumb.py (a Scene) to thumbnail.png at 1280x720 and stops.
"""
from __future__ import annotations

import asyncio
import importlib.util
import json
import os
import subprocess
import sys
import wave
from multiprocessing import Pool
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from core import episode  # noqa: E402
from core.config import channel, episode_dir, workspace  # noqa: E402

MOTION = Path(__file__).resolve().parent / "motion"
SR = 44100
GAP = 0.35          # breath after each paragraph
CHAPTER_LEAD = 1.6  # silence while a chapter card shows


def _is_short(st: dict) -> bool:
    return int(st.get("minutes", 10)) <= 1


def _module(slug: str):
    sys.path.insert(0, str(MOTION))
    spec = importlib.util.spec_from_file_location("scenes", episode_dir(slug) / "scenes.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def _scenes(slug: str):
    return _module(slug).SCENES


def _words(slug: str, i: int):
    """Voice timings of paragraph i in scene time, or None before the voice exists."""
    work = workspace() / "videos" / slug / "work"
    wj = work / f"p{i:02d}.words.json"
    if not wj.exists():
        return None
    off = float((work / f"p{i:02d}.pre").read_text() or 0) if (work / f"p{i:02d}.pre").exists() else 0.0
    return [(a + off, b + off, w) for a, b, w in json.loads(wj.read_text())]


def _norm(w: str) -> str:
    return "".join(ch for ch in w.lower() if ch.isalnum() or ch in ".$")


def _cue_at(cue, words, dur):
    """Share of the scene at which the phrase `cue` starts being spoken (None if not found)."""
    want = [_norm(w) for w in str(cue).split()]
    got = [_norm(w[2]) for w in words]
    for k in range(len(got) - len(want) + 1):
        if all(got[k + j].strip(".$").startswith(want[j].strip(".$")) for j in range(len(want))):
            return max(0.0, (words[k][0] - 0.12) / dur)
    print(f"warning: cue {cue!r} not found in the narration", file=sys.stderr)
    return None


def _augment(slug: str, i: int, scene, short: bool, dur: float | None = None):
    """Everything the build adds to a scene: cue timing, the Ledger money tracker, word captions."""
    mod = _module(slug)
    words = _words(slug, i) if dur else None
    if words:
        for e in scene.els:
            if getattr(e, "cue", None):
                at = _cue_at(e.cue, words, dur)
                if at is not None:
                    shift = at - e.at
                    e.at = at
                    if e.until < 1.0:
                        e.until = min(1.0, e.until + shift)
    led = getattr(mod, "LEDGER", None)
    if led and not short and i >= led.get("from", 0):
        before = {"in": 0.0, "out": 0.0}
        for s in mod.SCENES[led.get("from", 0):i]:
            for side, amt, *_ in s.tally:
                before[side] += amt
        entries = []
        for side, amt, lab, *rest in scene.tally:
            at = rest[0] if rest else 0.3
            if isinstance(at, str):
                at = (_cue_at(at, words, dur) if words else None) or 0.3
            entries.append((at, side, amt, lab))
        card = next((e for e in scene.els if type(e).__name__ == "ChapterCard"), None)
        from engine import Ledger
        scene.els.append(Ledger(led.get("title", "THE LEDGER"), before, entries,
                                fade=(i == led.get("from", 0)), at=card.until if card else 0.0))
    on = getattr(mod, "CAPTIONS", short)
    if on and words:
        from engine import Captions
        scene.els.append(Captions(words))
    return scene
def _paragraphs(slug: str) -> list[str]:
    return [p.strip() for p in (episode_dir(slug) / "narration.txt").read_text().strip().split("\n\n") if p.strip()]


async def _tts(text: str, out: Path, voice: str, rate: str):
    """Edge TTS. edge_tts pins certifi's CA list; behind a TLS-inspecting proxy (cloud runs) also trust SSL_CERT_FILE."""
    import edge_tts
    from edge_tts import network
    ca = os.environ.get("SSL_CERT_FILE")
    if ca and os.path.exists(ca):
        network.SSL_CTX.load_verify_locations(cafile=ca)
    words = []
    with open(out, "wb") as fh:
        async for c in edge_tts.Communicate(text, voice, rate=rate, boundary="WordBoundary").stream():
            if c["type"] == "audio":
                fh.write(c["data"])
            elif c["type"] == "WordBoundary":
                st = c["offset"] / 1e7
                words.append([st, st + c["duration"] / 1e7, c["text"]])
    out.with_suffix(".words.json").write_text(json.dumps(words))


def _wav(src: Path) -> np.ndarray:
    dst = src.with_suffix(".wav")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(src), "-ac", "1", "-ar", str(SR), str(dst)], check=True)
    with wave.open(str(dst)) as w:
        return np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768


def _write_wav(path: Path, x: np.ndarray):
    with wave.open(str(path), "w") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())


def _music(total: float, hits: list[float], dings: list[float] = ()) -> np.ndarray:
    """Dark drone + soft pulse + whooshes at cuts/chapter cards + a bright ding on every big number."""
    t = np.arange(int(total * SR)) / SR
    rng = np.random.default_rng(0)
    roots, seg = [55.0, 43.65, 49.0, 41.2], 8.0
    music = np.zeros_like(t)
    for ci in range(int(total / seg) + 1):
        a, b = int(ci * seg * SR), int(min(total, (ci + 1) * seg + 1.5) * SR)
        if a >= len(t):
            break
        tt = t[a:b] - ci * seg
        r = roots[ci % 4]
        env = np.clip(tt / 1.5, 0, 1) * np.clip((seg + 1.5 - tt) / 1.5, 0, 1)
        music[a:b] += env * sum(np.sin(2 * np.pi * f * tt + p) * g for f, g, p in
                                [(r, .5, 0), (r * 1.5, .25, 1), (r * 2, .2, 2), (r * 2.4, .08, 3), (r * 4, .04, .5)])
    beat = np.zeros_like(t)
    n = int(0.25 * SR); tt = np.arange(n) / SR
    for bt in np.arange(0, total, 1.0):
        a = int(bt * SR)
        if a + n < len(t):
            beat[a:a + n] += np.sin(2 * np.pi * 50 * tt) * np.exp(-tt * 18) * 0.6
    music = music * 0.14 + beat * 0.10
    n = int(1.2 * SR); env = np.sin(np.linspace(0, np.pi, n)) ** 2
    for ct in hits:
        a = int(max(0, ct - 0.2) * SR)
        if a + n < len(t):
            music[a:a + n] += np.convolve(rng.standard_normal(n), np.ones(12) / 12, "same") * env * 0.9
    n2 = int(0.6 * SR); t2 = np.arange(n2) / SR
    ding = (np.sin(2 * np.pi * 1318.5 * t2) + 0.5 * np.sin(2 * np.pi * 1975.5 * t2)) * np.exp(-t2 * 7) * 0.35
    for ct in dings:
        a = int((ct + 0.4) * SR)
        if a + n2 < len(t):
            music[a:a + n2] += ding
    return np.clip(music, -1, 1) * 0.9


def _video_out() -> list[str]:
    """Upload master: the 1080p 30 fps render scaled to 1440p. YouTube gives 1440p uploads its better
    codec (VP9) at every quality, so viewers see a much sharper 1080p than from a 1080p upload."""
    import engine
    size = "1440:2560" if engine.H > engine.W else "2560:1440"
    return ["-vf", f"scale={size}:flags=lanczos", "-r", "30", "-c:v", "libx264", "-preset", "medium",
            "-crf", "17", "-profile:v", "high", "-pix_fmt", "yuv420p"]


def _render(args):
    slug, i, dur, out, short = args
    if short:
        os.environ["ELSE_FORMAT"] = "short"
    from engine import render_scene
    render_scene(_augment(slug, i, _scenes(slug)[i], short, dur), dur, out, seed=i)
    return out


def stills(slug: str) -> Path:
    from PIL import Image
    sys.path.insert(0, str(MOTION))
    import engine
    scenes = _scenes(slug)
    tw = 480 if engine.W > engine.H else 270
    th = int(tw * engine.H / engine.W)
    cols = 6
    sheet = Image.new("RGB", (cols * tw, ((len(scenes) + cols - 1) // cols) * th))
    vig = engine.make_vignette()
    for i, s in enumerate(scenes):
        s = _augment(slug, i, s, engine.H > engine.W)
        fr = engine.make_bg(s.accent).convert("RGBA")
        for e in s.els:
            e.draw(fr, 9.0, 10.0)
        fr.alpha_composite(vig)
        sheet.paste(fr.convert("RGB").resize((tw, th)), ((i % cols) * tw, (i // cols) * th))
    out = episode_dir(slug) / "stills.jpg"
    sheet.save(out, quality=80)
    return out


def thumb(slug: str) -> Path:
    sys.path.insert(0, str(MOTION))
    import engine
    spec = importlib.util.spec_from_file_location("thumb", episode_dir(slug) / "thumb.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    s = mod.THUMB
    fr = engine.make_bg(s.accent).convert("RGBA")
    for e in s.els:
        e.draw(fr, 9.9, 10.0)
    fr.alpha_composite(engine.make_vignette())
    out = episode_dir(slug) / "thumbnail.png"
    fr.convert("RGB").resize((1280, 720)).save(out)
    return out


def build(slug: str, only_stills: bool = False, only_thumb: bool = False, only: str | None = None) -> dict:
    """only="30-36" renders just those scenes to <slug>-preview.mp4 (a quick look before the full render)."""
    st = episode.load(slug)
    if only_thumb:
        return {"thumbnail": str(thumb(slug))}
    if _is_short(st):
        os.environ["ELSE_FORMAT"] = "short"
    short = _is_short(st)
    paras, scenes = _paragraphs(slug), _scenes(slug)
    if len(paras) != len(scenes):
        raise SystemExit(f"{len(paras)} paragraphs but {len(scenes)} scenes: need one scene per paragraph.")
    if only_stills:
        return {"stills": str(stills(slug))}

    v = channel().data["voice"]
    work = workspace() / "videos" / slug / "work"
    work.mkdir(parents=True, exist_ok=True)
    sel = list(range(len(scenes)))
    if only:
        a, _, b = only.partition("-")
        sel = list(range(int(a), int(b or a) + 1))
    parts, durs = [], []
    for i in sel:
        p, sc = paras[i], scenes[i]
        mp3 = work / f"p{i:02d}.mp3"
        if not mp3.exists() or mp3.stat().st_size == 0 or not mp3.with_suffix(".words.json").exists():   # a failed call leaves an empty file
            for attempt in range(3):
                try:
                    asyncio.run(_tts(p, mp3, v["edge_voice"], v["edge_rate"]))
                    break
                except Exception:
                    mp3.unlink(missing_ok=True)
                    if attempt == 2:
                        raise
        x = _wav(mp3)
        pre = 0.3 if i == 0 else (CHAPTER_LEAD if sc.chapter else 0.0)
        (work / f"p{i:02d}.pre").write_text(str(pre))
        seg = np.concatenate([np.zeros(int(pre * SR), np.float32), x, np.zeros(int(GAP * SR), np.float32)])
        nfr = int(round(len(seg) / SR * 30))           # snap to the frame grid
        n = int(nfr / 30 * SR)
        parts.append(np.pad(seg, (0, max(0, n - len(seg))))[:n]); durs.append(nfr / 30)
    voice = np.concatenate(parts)
    total = len(voice) / SR
    starts = np.cumsum([0.0] + durs[:-1])
    _write_wav(work / "voice.wav", voice)
    pick = [scenes[i] for i in sel]
    hits = [starts[j] for j, s in enumerate(pick) if s.chapter or short]
    if short:   # a whoosh on every background cut inside a scene too, as in the owner-approved Short
        for j, s in enumerate(pick):
            for e in s.els:
                if type(e).__name__ == "Reel":
                    span = (e.until - e.at) * durs[j]
                    n = max(1, int(round(span / e.beat)))
                    hits += [starts[j] + e.at * durs[j] + k * span / n for k in range(1, n)]
    dings = [starts[j] for j, s in enumerate(pick) if any(type(e).__name__ == "Counter" for e in s.els)]
    dings += [starts[j] + (e[3] if len(e) > 3 and not isinstance(e[3], str) else 0.3) * durs[j]
              for j, s in enumerate(pick) for e in s.tally]       # a ding when money lands on the Ledger
    _write_wav(work / "music.wav", _music(total, sorted(hits), sorted(dings)))

    # chapter list for the description
    lines = ["0:00 Intro"]
    for i, s in enumerate(scenes if not only else []):
        if s.chapter:
            title = next((getattr(e, "title", None) for e in s.els
                          if type(e).__name__ == "ChapterCard"), None) or f"Chapter {s.chapter}"
            m, sec = divmod(int(starts[i]), 60)
            lines.append(f"{m}:{sec:02d} {str(title).capitalize()}")
    if not only:
        (episode_dir(slug) / "chapters.txt").write_text("\n".join(lines) + "\n")

    jobs = [(slug, i, d, str(work / f"seg{i:02d}.mp4"), short) for i, d in zip(sel, durs)]
    with Pool(min(4, os.cpu_count() or 2)) as pool:
        segs = pool.map(_render, jobs, chunksize=1)
    (work / "list.txt").write_text("".join(f"file '{s}'\n" for s in segs))
    out = workspace() / "videos" / slug / f"{slug}-{'preview' if only else 'upload'}.mp4"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(work / "list.txt"),
                    "-i", str(work / "voice.wav"), "-i", str(work / "music.wav"), "-filter_complex",
                    "[2:a]volume=0.55[m];[1:a][m]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[a]",
                    "-map", "0:v", "-map", "[a]", *_video_out(), "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
                    "-movflags", "+faststart", str(out)], check=True)
    return {"video": str(out), "seconds": round(total, 1), "scenes": len(sel)}


def titles(n: int = 50) -> list[str]:
    from googleapiclient.discovery import build as gbuild
    from publish.upload import creds
    yt = gbuild("youtube", "v3", credentials=creds(), cache_discovery=False)
    ch = yt.channels().list(part="contentDetails,snippet", mine=True).execute()["items"][0]
    up = ch["contentDetails"]["relatedPlaylists"]["uploads"]
    items = yt.playlistItems().list(part="snippet", playlistId=up, maxResults=min(n, 50)).execute().get("items", [])
    return [ch["snippet"]["title"]] + [i["snippet"]["title"] for i in items]


if __name__ == "__main__":
    import argparse
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("what", choices=["build", "titles"])
    ap.add_argument("slug", nargs="?")
    ap.add_argument("--stills", action="store_true")
    ap.add_argument("--thumb", action="store_true")
    ap.add_argument("--only", help="render only scenes A-B to <slug>-preview.mp4")
    a = ap.parse_args()
    if a.what == "titles":
        t = titles()
        print(f"channel: {t[0]}"); print("\n".join(t[1:]))
    else:
        print(json.dumps(build(episode.resolve(a.slug), a.stills, a.thumb, a.only)))
