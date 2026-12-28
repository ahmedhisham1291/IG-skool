#!/bin/bash
# walk-lab.sh <spec name, such as gold-pyramid> : the lab's touch test at 360 px, on this computer
# (the full Playwright setup needs the local server's settings, which this workspace does not have)
set -uo pipefail
cd "$(git rev-parse --show-toplevel)/apps/web"
work=$(mktemp -d); export IG_WALK_OUT=$work/out
trap 'rm -rf pw-tmp.config.ts "$work"' EXIT
cat > pw-tmp.config.ts <<'C'
import { defineConfig, devices } from '@playwright/test';
export default defineConfig({ testDir: './e2e', workers: 1, reporter: 'line', outputDir: process.env.IG_WALK_OUT, use: { ...devices['Pixel 7'], viewport: { width: 360, height: 780 }, defaultBrowserType: 'chromium', launchOptions: { executablePath: process.env.CHROMIUM_PATH ?? '/usr/bin/google-chrome' } } });
C
flock /tmp/ig-heavy.lock npx playwright test -c pw-tmp.config.ts "$1.lesson-labs" 2>&1 | tail -25
exit "${PIPESTATUS[0]}"
