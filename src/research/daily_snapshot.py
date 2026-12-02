"""Daily data pull for the morning report. No API key, no quota, no Claude tokens.

Crawls public YouTube RSS feeds and channel pages for the channel and the competitors
listed in src/channels/<ch>/channel.toml, saves a dated snapshot in
$PP_WORKSPACE/state/snapshots/, and prints a compact JSON summary with day-over-day deltas.
Claude reads only that summary (a few KB) and writes the report and title ideas.

  python pp.py report            (same as: python src/research/daily_snapshot.py)
"""
import argparse
import datetime as dt
import json
import re
import statistics
import sys
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from core.config import channel, workspace  # noqa: E402

NS = {"a": "http://www.w3.org/2005/Atom", "m": "http://search.yahoo.com/mrss/", "yt": "http://www.youtube.com/xml/schemas/2015"}
UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)", "Accept-Language": "en-US,en"}


def get(url: str) -> str:
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read().decode("utf-8", "replace")


def feed(cid: str) -> list[dict]:
    root = ET.fromstring(get(f"https://www.youtube.com/feeds/videos.xml?channel_id={cid}"))
    now = dt.datetime.now(dt.timezone.utc)
    out = []
    for e in root.findall("a:entry", NS):
        pub = dt.datetime.fromisoformat(e.find("a:published", NS).text.replace("Z", "+00:00"))
        st = e.find("m:group/m:community/m:statistics", NS)
        rating = e.find("m:group/m:community/m:starRating", NS)
        views = int(st.get("views", 0)) if st is not None else 0
        age_days = max((now - pub).total_seconds() / 86400, 0.25)
        out.append({
            "id": e.find("yt:videoId", NS).text,
            "title": e.find("a:title", NS).text,
            "published": pub.date().isoformat(),
            "age_days": round(age_days, 1),
            "short": "/shorts/" in e.find("a:link", NS).get("href", ""),
            "views": views,
            "likes": int(rating.get("count", 0)) if rating is not None else 0,
            "views_per_day": round(views / age_days, 1),
        })
    return out


def subscribers(cid: str):
    try:
        html = get(f"https://www.youtube.com/channel/{cid}")
        m = re.search(r'"content":"([0-9.,]+[KMB]?) subscribers"', html) or re.search(r"([0-9.,]+[KMB]?) subscribers", html)
        return m.group(1) if m else None
    except Exception:
        return None


def outliers(videos: list[dict], k: float = 2.0, min_views: int = 300) -> list[dict]:
    """Videos doing >= k x the channel's median views/day for the same format."""
    res = []
    for fmt in (True, False):
        vs = [v for v in videos if v["short"] == fmt]
        if len(vs) < 3:
            continue
        med = statistics.median(v["views_per_day"] for v in vs) or 1
        for v in vs:
            if v["views_per_day"] >= k * med and v["views"] >= min_views:
                res.append({**v, "x_median": round(v["views_per_day"] / med, 1)})
    return sorted(res, key=lambda v: -v["x_median"])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--state", default=str(workspace() / "state"))
    args = ap.parse_args()
    ch = channel()
    OWN = {"id": ch.data["channel"]["youtube_id"], "name": ch.name}
    rep = ch.data.get("report", {})
    k, min_views = rep.get("outlier_multiple", 2.0), rep.get("min_views", 300)
    state = Path(args.state) / "snapshots"
    state.mkdir(parents=True, exist_ok=True)
    today = dt.date.today().isoformat()

    snap = {"date": today, "own": {**OWN, "subscribers": subscribers(OWN["id"]), "videos": feed(OWN["id"])}, "competitors": []}
    for comp in ch.competitors:
        cid, name, tier = comp["id"], comp["name"], comp.get("tier", "peer")
        try:
            vids = feed(cid)
        except Exception as e:
            print(f"skip {name}: {e}", file=sys.stderr)
            continue
        snap["competitors"].append({"id": cid, "name": name, "tier": tier, "subscribers": subscribers(cid), "videos": vids})
    (state / f"{today}.json").write_text(json.dumps(snap, indent=1))

    # day-over-day deltas against the most recent earlier snapshot
    prev_files = sorted(p for p in state.glob("*.json") if p.stem < today)
    prev = json.loads(prev_files[-1].read_text()) if prev_files else None
    prev_views = {v["id"]: v["views"] for v in (prev["own"]["videos"] if prev else [])}
    for v in snap["own"]["videos"]:
        v["views_gained"] = v["views"] - prev_views[v["id"]] if v["id"] in prev_views else None

    weekday = dt.date.today().strftime("%a")
    summary = {
        "date": today,
        "channel": ch.name,
        "run_vidiq_today": weekday in rep.get("vidiq_days", []),
        "recent_reports": sorted(p.name for p in (workspace() / "reports").glob("*.md"))[-3:] if (workspace() / "reports").exists() else [],
        "compared_with": prev["date"] if prev else None,
        "own": {
            "subscribers": snap["own"]["subscribers"],
            "subscribers_before": prev["own"]["subscribers"] if prev else None,
            "long_videos": [v for v in snap["own"]["videos"] if not v["short"]],
            "shorts": [v for v in snap["own"]["videos"] if v["short"]],
        },
        "competitor_new_uploads_48h": [
            {"channel": c["name"], "tier": c["tier"], **v}
            for c in snap["competitors"] for v in c["videos"] if v["age_days"] <= 2
        ],
        "competitor_outliers": [
            {"channel": c["name"], "tier": c["tier"], "subscribers": c["subscribers"], **v}
            for c in snap["competitors"] for v in outliers(c["videos"], k, min_views) if not v["short"]
        ][:25],
        "competitor_channels": [
            {"name": c["name"], "tier": c["tier"], "subscribers": c["subscribers"],
             "uploads_last_7d": sum(1 for v in c["videos"] if v["age_days"] <= 7)}
            for c in snap["competitors"]
        ],
    }
    print(json.dumps(summary, indent=1))


if __name__ == "__main__":
    main()
