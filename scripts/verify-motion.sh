#!/bin/bash
# MOTION VERIFICATION HARNESS (r18) — stills lie about motion; this doesn't.
# Per window: scene-cut scores (scdet), luma level swings (YAVG), frame-difference (YDIF).
#   FAIL heuristics: scdet fires inside a blend (hard jump) · YAVG swing >22 within the
#   window (dark-dip / flash) · YDIF max >18 after the first 0.2s (pop/jitter spike).
# Usage: verify-motion.sh <video> "<start,end,label>" ...
V="$1"; shift
printf "%-28s %8s %8s %8s %8s  %s\n" "window" "scdet" "yavgMIN" "yavgMAX" "ydifMAX" "verdict"
for W in "$@"; do
  S="${W%%,*}"; R="${W#*,}"; E="${R%%,*}"; L="${R#*,}"
  STAT=$(ffprobe -v error -f lavfi \
    "movie=$V:seek_point=$S,trim=start=$S:end=$E,setpts=PTS-STARTPTS,scdet=threshold=5,signalstats" \
    -show_entries "frame_tags=lavfi.scd.score,lavfi.signalstats.YAVG,lavfi.signalstats.YDIF" \
    -of json 2>/dev/null)
  read SC YMIN YMAX YDIF <<< $(echo "$STAT" | python3 -c "
import sys, json
d = json.load(sys.stdin)
sc = 0.0; yavg = []; ydif = []
for fr in d.get('frames', []):
    t = fr.get('tags', {})
    if 'lavfi.scd.score' in t: sc = max(sc, float(t['lavfi.scd.score']))
    if 'lavfi.signalstats.YAVG' in t: yavg.append(float(t['lavfi.signalstats.YAVG']))
    if 'lavfi.signalstats.YDIF' in t: ydif.append(float(t['lavfi.signalstats.YDIF']))
ydif2 = ydif[6:] if len(ydif) > 10 else ydif
print(f'{sc:.1f} {min(yavg):.0f} {max(yavg):.0f} {max(ydif2) if ydif2 else 0:.1f}' if yavg else '0 0 0 0')
")
  VERDICT="pass"
  SWING=$((YMAX-YMIN))
  awk -v sc="$SC" -v sw="$SWING" -v yd="$YDIF" 'BEGIN{exit !(sc>10 || sw>22 || yd>18)}' && VERDICT="FAIL(scd=$SC swing=$SWING ydif=$YDIF)"
  printf "%-28s %8s %8s %8s %8s  %s\n" "$L($S-$E)" "$SC" "$YMIN" "$YMAX" "$YDIF" "$VERDICT"
done
