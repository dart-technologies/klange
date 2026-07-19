#!/bin/bash
# r20b SHIPPING GATE — the full seam battery over the master (L10: the harness is the gate).
# DESIGNED events (scd>10 allowed, everything else must pass):
#   monet-cut 17.5 · beat-cut 74.07 · chord-cut 158.00 (all three sound-accent-motivated, L4)
#   doors 92.5-97.5 is a WIPE — luma must stay smooth, scdet must NOT fire.
set -euo pipefail
cd "$(dirname "$0")/.."
M="${1:-out/klange-master.mp4}"

./scripts/verify-motion.sh "$M" \
  "8.5,10.5,hook-fade" \
  "17.2,17.8,monet-CUT*" \
  "21,26,build-S2" \
  "25.8,27.4,pour-blend" \
  "28.7,30.3,palette-blend" \
  "33.8,35.6,brush-blend" \
  "39.5,41.2,unfurl-blend" \
  "44,47,concert-settle" \
  "53,58.8,bloom-zoom" \
  "57,59,lift-entry" \
  "67.8,69.2,lift2" \
  "73.8,74.4,beat-CUT*" \
  "80,82,threads-settle" \
  "88.8,90.5,winter-exit" \
  "91.8,93.2,label-out" \
  "92,98.4,doors-wipe" \
  "97,99,exile-c1" \
  "105,112,triptych" \
  "114.8,117.8,page-death" \
  "123.5,124.5,trough-in" \
  "126.3,131.5,rebirth" \
  "136.3,140,circles" \
  "145.9,149.5,sky-blue" \
  "155.3,156.9,record-in" \
  "157.7,158.3,chord-CUT*" \
  "158.2,171,close-spin" \
  "171,174,hold-land" \
  "176,179.5,black-ramp"

echo
echo "=== audio floors/attacks ==="
for W in "124.2,2.0,trough(-91)" "158.0,1.5,chord" "175.2,2.0,dead-stop(-91)"; do
  S="${W%%,*}"; R="${W#*,}"; D="${R%%,*}"; L="${R#*,}"
  V=$(ffmpeg -ss "$S" -t "$D" -i "$M" -filter:a volumedetect -f null - 2>&1 | grep mean_volume | sed 's/.*: //')
  echo "$L @${S}s  mean=$V"
done
