#!/bin/bash
# THE COMPILE CHAIN (r18 law, scripted r20b) — chunked video render → -c copy concat →
# full-length WAV → remux → measured single LINEAR gain (TP-governed; never a limiter,
# silences stay untouched). Chunking kills disk-pressure failures; muxing audio from ONE
# full-length WAV kills chunk-joint dropouts.
set -euo pipefail
cd "$(dirname "$0")/.."

echo "=== chunk A (0-2699) ==="
npx remotion render Animatic out/chunkA.mp4 --frames=0-2699 --muted --overwrite --timeout=120000
echo "=== chunk B (2700-5399) ==="
npx remotion render Animatic out/chunkB.mp4 --frames=2700-5399 --muted --overwrite --timeout=120000
echo "=== full-length audio (WAV) ==="
npx remotion render Animatic out/klange-audio.wav --codec=wav --overwrite

echo "=== concat (stream copy) ==="
printf "file 'chunkA.mp4'\nfile 'chunkB.mp4'\n" > out/concat.txt
ffmpeg -loglevel error -f concat -safe 0 -i out/concat.txt -c copy -y out/klange-video.mp4

echo "=== loudnorm measure ==="
ffmpeg -i out/klange-audio.wav -af loudnorm=I=-14:TP=-1.0:LRA=11:print_format=json -f null - 2>&1 | tail -14 > out/loudnorm.json
GAIN=$(python3 - <<'PY'
import json, re
s = open('out/loudnorm.json').read()
m = re.search(r'\{[^{}]*\}', s, re.S)
d = json.loads(m.group(0))
i, tp = float(d['input_i']), float(d['input_tp'])
gain = min(-14.0 - i, -1.0 - tp)   # loudness target, but TRUE PEAK governs — linear only
print(f'{gain:.2f}')
PY
)
echo "measured -> applying linear gain ${GAIN} dB"

echo "=== remux (video copy + gained AAC) ==="
ffmpeg -loglevel error -i out/klange-video.mp4 -i out/klange-audio.wav \
  -map 0:v -map 1:a -c:v copy -af "volume=${GAIN}dB" -c:a aac -b:a 320k \
  -movflags +faststart -y out/klange-master.mp4

echo "=== verify master loudness/peaks ==="
ffmpeg -i out/klange-master.mp4 -af loudnorm=I=-14:TP=-1.0:LRA=11:print_format=json -f null - 2>&1 | tail -14
ls -la out/klange-master.mp4
echo "COMPILE-DONE gain=${GAIN}dB"
