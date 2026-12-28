#!/bin/bash
# render.sh <lesson dir> <take.mp3> <out.mp4> [scene number] : the full video, one render at a time; the log is
# <out.mp4>.log. With a scene number it draws only that scene again and joins it with the kept ones.
set -uo pipefail
cd "$(git rev-parse --show-toplevel)"
if [ -n "${4:-}" ]; then
  flock /tmp/ig-render.lock node tooling/lessons/one-scene.mjs "$1" --take "$2" --out "$3" --scene "$4" >"$3.log" 2>&1
else
  flock /tmp/ig-render.lock node tooling/rich-video/render.mjs "$1" --take "$2" --out "$3" >"$3.log" 2>&1
fi
r=$?; echo "exit $r" | tee -a "$3.log"; exit $r
