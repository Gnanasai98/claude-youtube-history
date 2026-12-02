#!/usr/bin/env bash
# One-command render for an episode. Quiet output (1-3 lines per step) to keep sessions cheap.
#
# usage: src/video/render.sh <slug> <step> [arg]
#   setup          install engine deps, copy channel art and sfx into the engine (once per machine)
#   bundle         bundle the engine and build props (episode.json + env.json)
#   stills [n]     storyboard contact sheet: n stills (default 30) evenly spread -> storyboard.png
#   preview [sec]  render the first sec seconds (default 60) with audio -> preview.mp4
#   chunk <i>      render muted chunk i (0-based, CHUNK frames each, default 2600 = ~87 s)
#   chunks         render all chunks one after another
#   join           join chunks into muted.mp4
#   mix            add narration, music bed and sfx -> final.mp4 (prints duration)
#   qa             black/frozen frames, loudness, duration check, contact sheet qa.png
#   small          upload-size copy -> $PP_WORKSPACE/videos/<slug>/<slug>-upload.mp4
#   range <a> <b>  re-render seconds a..b into muted.mp4 (then run mix again)
#
# Reads:  $PP_WORKSPACE/scripts/<slug>/{episode.json,narration.wav,env.json}
# Env:    PP_WORKSPACE, PP_CHANNEL, PP_ASSETS (folder with sfx/), PP_BROWSER, PP_COMPOSITION, PP_CONCURRENCY
set -euo pipefail
SLUG=${1:?slug}; STEP=${2:?step}; ARG=${3:-}; ARG2=${4:-}
SRC=$(cd "$(dirname "$0")/.." && pwd)    # src/
ROOT=$(cd "$SRC/.." && pwd)              # repo root
ENG=$SRC/video/engine
WS=${PP_WORKSPACE:-$ROOT/workspace}
CH=${PP_CHANNEL:-past-pages}
EP=$WS/scripts/$SLUG
W=/tmp/pp/$SLUG; mkdir -p "$W"
COMP=${PP_COMPOSITION:-SiegeEpisode}
CHUNK=${CHUNK:-2600}; FPS=30
CONC=${PP_CONCURRENCY:-4}
CHROME=${PP_BROWSER:-$(ls /opt/pw-browsers/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell 2>/dev/null | head -1 || true)}
BR=(); [ -n "$CHROME" ] && BR=(--browser-executable="$CHROME")
q() { "$@" >/dev/null 2>&1; }

frames() { python3 -c "import json;print(round(json.load(open('$W/props.json'))['to']*$FPS))"; }

case $STEP in
  setup)
    [ -d "$ENG/node_modules" ] || (cd "$ENG" && npm ci --silent)
    mkdir -p "$ENG/public/art" "$ENG/public/sfx"
    cp "$SRC/channels/$CH/art/"character-sheet*.png "$ENG/public/art/character-sheet.png" 2>/dev/null || true
    if [ -n "${PP_ASSETS:-}" ] && [ -d "$PP_ASSETS/sfx" ]; then cp --update=none "$PP_ASSETS/sfx/"* "$ENG/public/sfx/" 2>/dev/null || cp -n "$PP_ASSETS/sfx/"* "$ENG/public/sfx/"; fi
    ls "$ENG/public/sfx/music_bed.mp3" >/dev/null 2>&1 && echo "engine ready" || echo "engine ready, but no sfx: set PP_ASSETS (see src/video/engine/public/sfx/README.md)";;
  bundle)
    [ -d "$ENG/node_modules" ] || "$0" "$SLUG" setup
    mkdir -p "$ENG/public/episodes/$SLUG"
    cp "$EP/narration.wav" "$ENG/public/episodes/$SLUG/narration.wav"
    python3 - "$EP" "$W" <<'PY'
import json, sys, pathlib
ep, w = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
d = json.loads((ep / "episode.json").read_text())
d["from"] = d.pop("from_", 0); d.pop("note", None)
env = ep / "env.json"
d["env"] = json.loads(env.read_text()) if env.exists() else []
(w / "props.json").write_text(json.dumps(d))
PY
    (cd "$ENG" && q npx remotion bundle src/index.ts --out-dir "$W/bundle")
    N=$(frames); echo "bundled $COMP: $N frames, $(( (N+CHUNK-1)/CHUNK )) chunks";;
  stills)
    n=${ARG:-30}; N=$(frames); rm -f "$W"/still-*.png
    for i in $(seq 0 $((n-1))); do f=$(( (2*i+1)*N/(2*n) ));
      (cd "$ENG" && q npx remotion still "$W/bundle" "$COMP" "$W/still-$(printf %03d $i).png" --props="$W/props.json" --frame=$f --scale=0.25 "${BR[@]}"); done
    cols=6; ffmpeg -loglevel error -y -pattern_type glob -i "$W/still-*.png" -vf "tile=${cols}x$(( (n+cols-1)/cols ))" -frames:v 1 "$EP/storyboard.png"
    echo "contact sheet: $EP/storyboard.png ($n stills)";;
  preview)
    s=${ARG:-60}; N=$(( s*FPS-1 ))
    (cd "$ENG" && q npx remotion render "$W/bundle" "$COMP" "$W/preview_muted.mp4" --props="$W/props.json" --muted --frames=0-$N --concurrency=$CONC --crf=20 "${BR[@]}")
    ffmpeg -loglevel error -y -i "$W/preview_muted.mp4" -i "$EP/narration.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest "$EP/preview.mp4"
    echo "preview: $EP/preview.mp4";;
  chunk)
    N=$(frames); A=$((ARG*CHUNK)); B=$(( (ARG+1)*CHUNK-1 )); [ $B -ge $N ] && B=$((N-1))
    (cd "$ENG" && q npx remotion render "$W/bundle" "$COMP" "$W/c$ARG.mp4" --props="$W/props.json" --muted --concurrency=$CONC --frames=$A-$B --crf=16 "${BR[@]}")
    echo "chunk $ARG done ($A-$B)";;
  chunks)
    N=$(frames); for i in $(seq 0 $(( (N+CHUNK-1)/CHUNK - 1 ))); do [ -f "$W/c$i.mp4" ] || "$0" "$SLUG" chunk $i; done;;
  join)
    (cd "$W" && ls c*.mp4 | sort -V | sed 's/^/file /' > list.txt && ffmpeg -loglevel error -y -f concat -safe 0 -i list.txt -c copy muted.mp4) && echo joined;;
  mix)
    NARR="$EP/narration.wav" PROPS="$W/props.json" SFX="$ENG/public/sfx" bash "$SRC/video/mix.sh" "$W/muted.mp4" "$W/final.mp4"
    ffprobe -v error -show_entries format=duration -of csv=p=0 "$W/final.mp4";;
  qa)
    V=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$W/final.mp4"); A=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$EP/narration.wav")
    python3 -c "v,a=$V,$A; print(f'duration video {v:.2f}s, narration {a:.2f}s, diff {v-a:+.2f}s')"
    ffmpeg -i "$W/muted.mp4" -vf "blackdetect=d=0.5:pix_th=0.04,freezedetect=n=0.001:d=5" -f null - 2>&1 | grep -cE "black_start|freeze_start" | sed 's/^/black-or-frozen stretches: /' || true
    ffmpeg -hide_banner -i "$W/final.mp4" -vn -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:" | tail -2 || true
    ffmpeg -loglevel error -y -i "$W/muted.mp4" -vf "fps=1/4,scale=200:-1,tile=15x12" -frames:v 1 "$EP/qa.png" && echo "contact sheet: $EP/qa.png";;
  small)
    mkdir -p "$WS/videos/$SLUG"
    ffmpeg -loglevel error -y -i "$W/final.mp4" -c:v libx264 -preset veryfast -crf 23 -c:a copy -movflags +faststart "$WS/videos/$SLUG/$SLUG-upload.mp4"
    echo "saved $WS/videos/$SLUG/$SLUG-upload.mp4";;
  range)
    PROPS_FILE="$W/props.json" BUNDLE="$W/bundle" COMP="$COMP" bash "$SRC/video/rerender_range.sh" "$W/muted.mp4" "$ARG" "$ARG2";;
  *) echo "unknown step $STEP"; exit 2;;
esac
