#!/bin/bash
# stills.sh <lesson dir> <out folder> <t1,t2,...> : frames of the page at those seconds, and <out folder>.jpg with all of them
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
flock /tmp/ig-heavy.lock flock /tmp/ig-render.lock node tooling/rich-video/render.mjs "$1" --stills "$3" --out "$2" >/dev/null
python3 - "$2" "$3" <<'P'
import sys
from PIL import Image
out, times = sys.argv[1], sys.argv[2].split(',')
ims = [Image.open(f'{out}/{t}.png').convert('RGB').resize((960, 540)) for t in times]
sheet = Image.new('RGB', (1920, 540 * ((len(ims) + 1) // 2)), 'white')
for i, im in enumerate(ims):
    sheet.paste(im, ((i % 2) * 960, (i // 2) * 540))
sheet.save(out + '.jpg', quality=82)
P
echo "$2.jpg"
