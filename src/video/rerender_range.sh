#!/usr/bin/env bash
# Re-render only a time range of an already rendered muted master and splice it in.
# Called by: src/video/render.sh <slug> range <start_sec> <end_sec>
# usage: rerender_range.sh <master_muted.mp4> <start_sec> <end_sec>   (env: PROPS_FILE, BUNDLE, COMP, PP_BROWSER)
set -euo pipefail
MASTER=$1; A=$2; B=$3; FPS=30
: "${PROPS_FILE:?}" "${BUNDLE:?}"; COMP=${COMP:-SiegeEpisode}
ENG=$(cd "$(dirname "$0")/engine" && pwd)
CHROME=${PP_BROWSER:-$(ls /opt/pw-browsers/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell 2>/dev/null | head -1 || true)}
BR=(); [ -n "$CHROME" ] && BR=(--browser-executable="$CHROME")
FA=$(python3 -c "print(int(round($A*$FPS)))"); FB=$(python3 -c "print(int(round($B*$FPS))-1)")
T=$(mktemp -d)
(cd "$ENG" && npx remotion render "$BUNDLE" "$COMP" "$T/mid.mp4" --props="$PROPS_FILE" --muted --frames=$FA-$FB "${BR[@]}" >/dev/null 2>&1)
ffmpeg -loglevel error -y -i "$MASTER" -i "$T/mid.mp4" -filter_complex \
 "[0:v]trim=end_frame=$FA,setpts=PTS-STARTPTS[a];[0:v]trim=start_frame=$((FB+1)),setpts=PTS-STARTPTS[c];[a][1:v][c]concat=n=3:v=1[v]" \
 -map "[v]" -c:v libx264 -crf 16 -pix_fmt yuv420p "$T/out.mp4"
mv "$T/out.mp4" "$MASTER"; rm -rf "$T"
echo "spliced frames $FA-$FB into $MASTER (run 'mix' again)"
