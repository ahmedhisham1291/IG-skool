#!/bin/bash
# build-lab.sh <lesson dir> : after lab.src.html changed: lab.html, the generated pages, the lab's own test
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
npx prettier --write "$1/lab.src.html" "$1/lab.test.mjs" >/dev/null
node tooling/labs/kit.mjs | tail -1
node tooling/labs/labs.mjs | tail -1
node --test "$1/lab.test.mjs" 2>&1 | grep -E '(pass|fail) [0-9]|^not ok|rror:'
echo "labs: $(ls content/year-*/*/*/lab.html | wc -l) (the count in apps/web/e2e/labs.spec.ts)"
