#!/bin/bash
# Draft 2.1 assembly — run from repo root: bash scripts/draft2.sh
set -e
export NVM_DIR="$HOME/.nvm"; . "$NVM_DIR/nvm.sh" >/dev/null 2>&1; nvm use 22.23.1 >/dev/null
cd "$(dirname "$0")/.."
echo "── board (single-view storyboard) ──"
python3 scripts/build-board.py
echo "── regen changed VO (S6, S13) ──"
node scripts/regen-vo.mjs S6 S13
echo "── manifest + render ──"
node scripts/build-manifest.mjs
npx remotion render Animatic out/animatic.mp4 --codec h264 2>&1 | tail -1
echo "── commit ──"
git add -A
git -c user.name="Michael Chow" -c user.email="m@dart.art" commit -q -m "Draft 2.1: spine refactor (journey-centered VO; twelve demoted to motif) + board.html single-view storyboard (frames + sense + WHY-Klange + copy + audio)" || echo "(nothing to commit)"
git log --oneline | head -1
echo "done → open board.html and out/animatic.mp4"
