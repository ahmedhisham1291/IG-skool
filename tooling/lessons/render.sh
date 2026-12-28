#!/bin/bash
# render.sh <lesson dir> <take.mp3> <out.mp4> : the full video, one render at a time; the log is <out.mp4>.log
set -uo pipefail
cd "$(git rev-parse --show-toplevel)"
flock /tmp/ig-render.lock node tooling/rich-video/render.mjs "$1" --take "$2" --out "$3" >"$3.log" 2>&1
r=$?; echo "exit $r" | tee -a "$3.log"; exit $r
