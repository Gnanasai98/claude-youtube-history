"""Upload a finished video to YouTube as PRIVATE. Never public, never scheduled.

  python pp.py publish [slug] --confirm

Needs (env vars, never committed): YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_TOKEN
(run src/publish/get_token.py once on your own computer to get them).

Reads:
  $PP_WORKSPACE/videos/<slug>/<slug>-upload.mp4
  $PP_WORKSPACE/scripts/<slug>/metadata.json   {"title","description","tags":[...],"hashtags":[...],
                                                "chapters":"0:00 ...", "thumbnail": "path.png" (optional)}
Refuses unless the episode is at stage video_approved and --confirm is given.
Costs about 1,600 quota units (videos.insert) + 50 per thumbnail; tracked by src/core/youtube/quota_tracker.py.
You still press Publish yourself in YouTube Studio.
"""
from __future__ import annotations

import json
import os
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from core import episode  # noqa: E402
from core.config import channel, episode_dir, workspace  # noqa: E402

SCOPES = [
    "https://www.googleapis.com/auth/youtube.upload",
    "https://www.googleapis.com/auth/youtube.readonly",
    "https://www.googleapis.com/auth/yt-analytics.readonly",
]


def creds():
    from google.oauth2.credentials import Credentials
    need = ["YT_CLIENT_ID", "YT_CLIENT_SECRET", "YT_REFRESH_TOKEN"]
    missing = [k for k in need if not os.environ.get(k)]
    if missing:
        raise SystemExit(f"Missing {', '.join(missing)}. Run src/publish/get_token.py once and put the values in .env.")
    return Credentials(None, refresh_token=os.environ["YT_REFRESH_TOKEN"], client_id=os.environ["YT_CLIENT_ID"],
                       client_secret=os.environ["YT_CLIENT_SECRET"], token_uri="https://oauth2.googleapis.com/token", scopes=SCOPES)


def build_body(meta: dict, ch: dict) -> dict:
    desc = meta["description"].strip()
    if meta.get("chapters"):
        desc += "\n\n" + meta["chapters"].strip()
    tags = list(dict.fromkeys(meta.get("tags", [])))
    while len(",".join(tags)) > 480:  # YouTube's 500-character tag limit
        tags.pop()
    hashtags = " ".join("#" + h.lstrip("#") for h in meta.get("hashtags", [])[:3])
    if hashtags:
        desc += "\n\n" + hashtags
    pub = ch.get("publish", {})
    return {
        "snippet": {"title": meta["title"][:100], "description": desc[:5000], "tags": tags,
                    "categoryId": ch["channel"].get("category_id", "27")},
        "status": {"privacyStatus": "private",  # hard-coded: this pipeline never publishes
                   "selfDeclaredMadeForKids": pub.get("made_for_kids", False),
                   "containsSyntheticMedia": pub.get("contains_synthetic_media", True)},
    }


def upload(slug: str, confirm: bool) -> dict:
    st = episode.load(slug)
    if st["stage"] != "video_approved":
        raise SystemExit(f"'{slug}' is at '{st['stage']}'. Upload needs the owner's /approve on the final video first.")
    video = workspace() / "videos" / slug / f"{slug}-upload.mp4"
    meta_p = episode_dir(slug) / "metadata.json"
    for p in (video, meta_p):
        if not p.exists():
            raise SystemExit(f"Missing {p}")
    meta = json.loads(meta_p.read_text())
    body = build_body(meta, channel().data)
    if not confirm:
        print(json.dumps(body, indent=1, ensure_ascii=False))
        raise SystemExit("Dry run. Re-run with --confirm to upload as private.")

    from googleapiclient.discovery import build
    from googleapiclient.http import MediaFileUpload
    from core.youtube.quota_tracker import consume_quota
    yt = build("youtube", "v3", credentials=creds(), cache_discovery=False)
    req = yt.videos().insert(part="snippet,status", body=body, media_body=MediaFileUpload(str(video), chunksize=8 << 20, resumable=True))
    resp = None
    while resp is None:
        status, resp = req.next_chunk()
        if status:
            print(f"  {int(status.progress() * 100)}%", file=sys.stderr)
    vid = resp["id"]
    consume_quota("videos.insert")
    thumb = meta.get("thumbnail")
    if thumb and Path(thumb).exists():
        if Path(thumb).stat().st_size > 2_000_000:  # YouTube's thumbnail limit is 2 MB
            from PIL import Image
            jpg = Path(thumb).with_suffix(".upload.jpg")
            Image.open(thumb).convert("RGB").save(jpg, quality=92)
            thumb = str(jpg)
        yt.thumbnails().set(videoId=vid, media_body=MediaFileUpload(thumb)).execute()
    studio = f"https://studio.youtube.com/video/{vid}/edit"
    episode.advance(slug, "published", f"uploaded private: {studio}")
    return {"youtube_id": vid, "privacy": "private", "studio": studio}


if __name__ == "__main__":
    import argparse
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("slug")
    ap.add_argument("--confirm", action="store_true")
    a = ap.parse_args()
    print(json.dumps(upload(a.slug, a.confirm)))
