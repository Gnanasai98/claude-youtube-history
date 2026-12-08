#!/usr/bin/env python3
"""pp: the mechanical half of the pipeline. Code does this; Claude only does judgment.

Each slash command in .claude/commands/ calls one of these, then Claude writes or reviews.

  python pp.py setup                         install engine deps, copy channel art/sfx
  python pp.py report                        daily data pull -> compact JSON (src/research/)
  python pp.py pick "<title>" [--min 10] [--pace fast]   start an episode (src/ideas/)
  python pp.py status [slug]                 stage, what is waiting, next command
  python pp.py approve [slug]                pass the current approval gate
  python pp.py stage <slug> <stage> [--note] set a stage (used by the skills)
  python pp.py stats [slug] [file]           word count + Script DNA checks (src/script/)
  python pp.py audio [slug] [--provider worker|edge|gemini|manual]   narration + timings (src/audio/)
  python pp.py chunks [slug]                 voice-over kit for the manual voice gate (src/audio/)
  python pp.py beats [slug]                  beats.json + beat table skeleton (src/storyboard/)
  python pp.py render [slug] <step> [args]   src/video/render.sh steps (src/video/)
  python pp.py publish [slug] [--confirm]    upload PRIVATE (src/publish/)
  python pp.py auto build <slug> [--stills|--thumb] | titles | pics|broll <slug> "<words>" | chart <slug> <SYMBOL|csv>   automated Edge-TTS render for The Else (src/auto/)
  python pp.py quota                         YouTube API quota used today
  python pp.py docs                          check docs: rule IDs, copied lines, links, file sizes
  python pp.py compare video|channel|strats ...   facts for the /compare-* commands (src/compare/)
  python pp.py yt channel|analytics|search|transcript|auth ...   upstream YouTube API scripts (src/research/)

[slug] defaults to the most recently touched unfinished episode.
"""
from __future__ import annotations

import argparse
import json
import subprocess
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parent
SRC = REPO / "src"   # every feature folder lives here
sys.path.insert(0, str(SRC))

from core import episode  # noqa: E402
from core.config import channel, episode_dir, workspace  # noqa: E402


def cmd_setup(a):
    subprocess.run(["bash", str(SRC / "video" / "render.sh"), "_", "setup"], check=True)


def cmd_report(a):
    subprocess.run([sys.executable, str(SRC / "research" / "daily_snapshot.py")], check=True)


def cmd_pick(a):
    st = episode.create(a.title, a.min, a.pace)
    print(f"picked '{st['title']}' -> {episode_dir(st['slug'])}  ({st['minutes']} min, {st['words']} words, {st['pace']})")


def cmd_status(a):
    if a.slug:
        slugs = [a.slug]
    else:
        root = workspace() / "scripts"
        slugs = [p.parent.name for p in sorted(root.glob("*/state.json"), key=lambda p: p.stat().st_mtime, reverse=True)][:5]
    if not slugs:
        print(f"No episodes yet in {workspace()}. Start with /report or /pick.")
        return
    for s in slugs:
        st = episode.load(s)
        what, nxt = episode.describe(st)
        wait = " (WAITING ON YOU)" if st["stage"].endswith("_review") else ""
        print(f"{s}: {st['stage']}{wait} - {what}. Next: {nxt}")


def cmd_approve(a):
    st = episode.approve(episode.resolve(a.slug))
    print(f"{st['slug']}: now {st['stage']}. Next: {episode.describe(st)[1]}")


def cmd_stage(a):
    st = episode.advance(a.slug, a.stage, a.note)
    print(f"{st['slug']}: {st['stage']}")


def cmd_stats(a):
    from script.script_stats import run, summary
    slug = episode.resolve(a.slug)
    d = episode_dir(slug)
    f = d / a.file if a.file else max(d.glob("draft_v*.md"), key=lambda p: int(p.stem.split("_v")[1]), default=d / "script.md")
    st = episode.load(slug)
    ch = channel()
    r = run(f, st["words"], ch.data["defaults"]["words_per_minute"], ch.file("style_guide"))
    print(f"{f.name}: {summary(r)}")


def cmd_audio(a):
    from audio.tts import make
    slug = episode.resolve(a.slug)
    r = make(slug, a.provider)
    if r.get("voice_needed"):
        episode.advance(slug, "voice_needed", "voice-over kit written")
        print(json.dumps(r))
        return
    episode.advance(slug, "audio_done", f"narration {r['duration']} s via {r['provider']}")
    print(json.dumps(r))


def cmd_chunks(a):
    from audio.gemini_chunks import make
    print(make(episode.resolve(a.slug)))


def cmd_beats(a):
    from storyboard.beats import make
    print(json.dumps(make(episode.resolve(a.slug))))


def cmd_render(a):
    slug = episode.resolve(a.slug)
    subprocess.run(["bash", str(SRC / "video" / "render.sh"), slug, a.step, *a.args], check=True)


def cmd_publish(a):
    from publish.upload import upload
    print(json.dumps(upload(episode.resolve(a.slug), a.confirm)))


def cmd_docs(a):
    sys.exit(subprocess.run([sys.executable, str(SRC / "core" / "docs_check.py"), "--root", str(REPO)]).returncode)


def cmd_auto(a):
    sub = {"pics": "pics.py", "broll": "broll.py", "chart": "chart.py"}.get(a.args[0] if a.args else "", "build.py")
    args = a.args[1:] if sub != "build.py" else a.args
    script = sub
    subprocess.run([sys.executable, str(SRC / "auto" / script), *args], check=True)


def cmd_quota(a):
    subprocess.run([sys.executable, str(SRC / "core" / "youtube" / "quota_tracker.py"), "--check"], check=True)


def cmd_compare(a):
    from compare.compare import main as compare_main
    compare_main(a.args)


YT = {
    "channel": "research/youtube_data/fetch_channel_data.py",
    "analytics": "research/youtube_data/fetch_video_analytics.py",
    "search": "research/youtube_data/search_competitor_videos.py",
    "transcript": "research/youtube_data/fetch_transcript.py",
    "auth": "core/youtube/youtube_auth.py",
}


def cmd_yt(a):
    if not a.args or a.args[0] not in YT:
        sys.exit("usage: pp.py yt " + "|".join(YT) + " [args]  (see each script's --help)")
    sys.exit(subprocess.run([sys.executable, str(SRC / YT[a.args[0]]), *a.args[1:]]).returncode)


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = p.add_subparsers(dest="cmd", required=True)
    sub.add_parser("setup").set_defaults(f=cmd_setup)
    sub.add_parser("report").set_defaults(f=cmd_report)
    s = sub.add_parser("pick"); s.add_argument("title"); s.add_argument("--min", type=int); s.add_argument("--pace"); s.set_defaults(f=cmd_pick)
    s = sub.add_parser("status"); s.add_argument("slug", nargs="?"); s.set_defaults(f=cmd_status)
    s = sub.add_parser("approve"); s.add_argument("slug", nargs="?"); s.set_defaults(f=cmd_approve)
    s = sub.add_parser("stage"); s.add_argument("slug"); s.add_argument("stage"); s.add_argument("--note"); s.set_defaults(f=cmd_stage)
    s = sub.add_parser("stats"); s.add_argument("slug", nargs="?"); s.add_argument("file", nargs="?"); s.set_defaults(f=cmd_stats)
    s = sub.add_parser("audio"); s.add_argument("slug", nargs="?"); s.add_argument("--provider", choices=["worker", "edge", "gemini", "manual"]); s.set_defaults(f=cmd_audio)
    s = sub.add_parser("chunks"); s.add_argument("slug", nargs="?"); s.set_defaults(f=cmd_chunks)
    s = sub.add_parser("beats"); s.add_argument("slug", nargs="?"); s.set_defaults(f=cmd_beats)
    s = sub.add_parser("render"); s.add_argument("slug"); s.add_argument("step"); s.add_argument("args", nargs="*"); s.set_defaults(f=cmd_render)
    s = sub.add_parser("publish"); s.add_argument("slug", nargs="?"); s.add_argument("--confirm", action="store_true"); s.set_defaults(f=cmd_publish)
    s = sub.add_parser("auto", add_help=False); s.add_argument("args", nargs=argparse.REMAINDER); s.set_defaults(f=cmd_auto)
    sub.add_parser("quota").set_defaults(f=cmd_quota)
    sub.add_parser("docs").set_defaults(f=cmd_docs)
    s = sub.add_parser("compare", add_help=False); s.add_argument("args", nargs=argparse.REMAINDER); s.set_defaults(f=cmd_compare)
    s = sub.add_parser("yt", add_help=False); s.add_argument("args", nargs=argparse.REMAINDER); s.set_defaults(f=cmd_yt)
    a = p.parse_args()
    a.f(a)


if __name__ == "__main__":
    main()
