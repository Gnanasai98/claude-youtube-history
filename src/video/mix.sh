#!/usr/bin/env bash
# mix.sh <video_muted> <out>
# Adds narration, a looped music bed (-20 dB, fades) and sfx: a whoosh on every page turn and a
# pop on every wax seal, read from the episode props. Env: NARR, PROPS, SFX (folder with sfx files).
set -euo pipefail
IN_V=$1; OUT=$2
: "${NARR:?}" "${PROPS:?}" "${SFX:?}"
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$IN_V")
read -r -a W < <(python3 -c "
import json; d=json.load(open('$PROPS'))
print(' '.join(str(int(b['start']*1000)) for b in d['beats'] if b.get('enter')=='pageturn'))")
read -r -a S < <(python3 -c "
import json; d=json.load(open('$PROPS'))
print(' '.join(str(int((b['start']+b['seal'].get('at',0.5))*1000)) for b in d['beats'] if b.get('seal')))")
IN=(-i "$IN_V" -i "$NARR"); FC="[1:a]apad,atrim=0:$DUR[v];"; MIX="[v]"; k=2
if [ -f "$SFX/music_bed.mp3" ]; then
  IN+=(-stream_loop -1 -i "$SFX/music_bed.mp3")
  FC="$FC[$k:a]atrim=0:$DUR,asetpts=PTS-STARTPTS,volume=-20dB,afade=t=in:d=1,afade=t=out:st=$(python3 -c "print(max($DUR-3,0))"):d=3[m];"; MIX="$MIX[m]"; k=$((k+1))
fi
if [ -f "$SFX/whoosh.wav" ]; then for t in "${W[@]:-}"; do [ -z "$t" ] && continue; IN+=(-i "$SFX/whoosh.wav"); FC="$FC[$k:a]adelay=$t|$t,volume=-8dB[x$k];"; MIX="$MIX[x$k]"; k=$((k+1)); done; fi
if [ -f "$SFX/pop.wav" ]; then for t in "${S[@]:-}"; do [ -z "$t" ] && continue; IN+=(-i "$SFX/pop.wav"); FC="$FC[$k:a]adelay=$t|$t,volume=-10dB[x$k];"; MIX="$MIX[x$k]"; k=$((k+1)); done; fi
n=$((k-1))
FC="$FC${MIX}amix=inputs=$n:normalize=0,alimiter=limit=0.75:level=false[a]"
ffmpeg -loglevel error -y "${IN[@]}" -filter_complex "$FC" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -t "$DUR" "$OUT"
