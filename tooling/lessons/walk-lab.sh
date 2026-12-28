#!/bin/bash
# walk-lab.sh <spec name, such as gold-pyramid> [cases] : the lab's touch test on this computer, at 360 px
# (a small phone) and at tablet size (the full Playwright setup needs the local server's settings, which this
# workspace does not have). A lab that draws its orders by chance needs [cases]: the length of its longest
# list. The walk then runs once for each case, and every item of such a list comes first in one of them.
set -uo pipefail
cd "$(git rev-parse --show-toplevel)/apps/web"
cases=${2:-0}
[[ "$cases" =~ ^[0-9]+$ ]] || { echo "cases is a number"; exit 2; }
work=$(mktemp -d); export IG_WALK_OUT=$work/out
config=$(mktemp ./pw-walk-XXXXXX.config.ts)
trap 'rm -rf "$config" "$work"' EXIT
cat > "$config" <<'C'
import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './e2e', workers: 1, reporter: 'line', outputDir: process.env.IG_WALK_OUT,
  use: { hasTouch: true, isMobile: true, deviceScaleFactor: 2, launchOptions: { executablePath: process.env.CHROMIUM_PATH ?? '/usr/bin/google-chrome' } },
  projects: [
    { name: 'phone', use: { viewport: { width: 360, height: 780 } } },
    { name: 'tablet', use: { viewport: { width: 820, height: 1180 } } },
  ],
});
C
exec 8>/tmp/ig-heavy.lock; flock 8
bad=0
for ((i = 0; i < (cases > 0 ? cases : 1); i++)); do
  [ "$cases" = 0 ] || export LAB_RANDOM_CASE="$i/$cases"
  if npx playwright test -c "$config" "/$1\.lesson-labs" >"$work/log" 2>&1; then
    echo "ok    ${LAB_RANDOM_CASE:-walk} $(grep -Eo '[0-9]+ passed.*' "$work/log" | tail -1)"
  else
    bad=1; echo "FAIL  ${LAB_RANDOM_CASE:-walk}"; tail -25 "$work/log"
  fi
done
exit $bad
