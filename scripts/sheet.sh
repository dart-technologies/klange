#!/bin/bash
# Contact sheet: 12 frames tiled across a window — motion trajectory in one readable image.
# Usage: sheet.sh <video> <start> <end> <out.jpg>
V="$1"; S="$2"; E="$3"; O="$4"
D=$(python3 -c "print(($E-$S)/11)")
ffmpeg -loglevel error -ss "$S" -t "$(python3 -c "print($E-$S+0.1)")" -i "$V" \
  -vf "fps=1/$D,scale=470:-1,tile=4x3:padding=4:color=0x222222" -frames:v 1 -q:v 3 -y "$O"
