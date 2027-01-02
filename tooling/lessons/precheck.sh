#!/bin/bash
# precheck.sh : every local check of a lesson branch before a push; ends with an error if one failed.
# It takes the heavy lock itself: never wrap it in flock.
set -uo pipefail
cd "$(git rev-parse --show-toplevel)"
exec 8>/tmp/ig-heavy.lock; flock 8
bad=0
work=$(mktemp -d); trap 'rm -rf "$work"' EXIT
run() { local name=$1; shift; if out=$("$@" 2>&1); then echo "ok    $name"; else bad=1; echo "FAIL  $name"; echo "$out" | tail -12; fi; }
files=$( (git diff --name-only --diff-filter=d origin/main; git ls-files -o --exclude-standard) | sort -u)
[ -z "$files" ] || run format npx prettier --check --ignore-unknown $files
run "brand names" node tooling/brand-guard/check.mjs
run content node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON tooling/content-check/check.mjs
run "voice cues" node tooling/lessons/voice-cues.mjs
run links node tooling/content-check/links.mjs
run "lab kit" node tooling/labs/kit.mjs --check
run labs node tooling/labs/labs.mjs --check
run "lab count" bash tooling/lessons/lab-count.sh
run "labs and lesson map" node --test tooling/labs/labs.test.mjs tooling/labs/kit.test.mjs tooling/lesson-map/build.test.mjs
run "lab numbers" node --test content/*/*/*/lab.test.mjs
run typecheck pnpm typecheck
run "schema, keys and figures" pnpm --filter @ig-skool/shared exec vitest run
run "lab specs lint" pnpm --filter @ig-skool/web exec eslint e2e
run "phone labs" pnpm --filter @ig-skool/mobile exec jest src/features/labs
run "phone bundle" pnpm --filter @ig-skool/mobile exec expo export --platform ios --platform android --output-dir "$work/bundle"
git status --short | grep -v content/ || true
exit $bad
