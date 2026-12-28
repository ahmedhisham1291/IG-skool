#!/bin/bash
# restack.sh <onto> [old base] : rebases the branch; when only the generated lab pages, the slugs or the
# lab count conflict it makes them again, any other conflict stops it. It fetches main first, and ends
# with an error when the lab count is wrong (a rebase without a conflict leaves it as it was)
set -uo pipefail
cd "$(git rev-parse --show-toplevel)"
work=$(mktemp -d); trap 'rm -rf "$work"' EXIT
git fetch -q --depth=200 origin +refs/heads/main:refs/remotes/origin/main || { echo "main could not be fetched"; exit 1; }
if [ -n "${2:-}" ]; then git rebase --onto "$1" "$2"; else git rebase "$1"; fi >"$work/rebase.log" 2>&1
for _ in $(seq 1 50); do
  [ -d "$(git rev-parse --git-path rebase-merge)" ] || break
  files=$(git diff --name-only --diff-filter=U)
  other=$(echo "$files" | grep -v 'pages.generated\|slugs.generated\|e2e/labs.spec.ts' || true)
  [ -z "$other" ] || { echo "conflict, by hand: $other"; exit 1; }
  for f in $files; do git checkout --ours "$f"; done
  node tooling/labs/kit.mjs >/dev/null; node tooling/labs/labs.mjs | tail -1
  n=$(ls content/year-*/*/*/lab.html | wc -l)
  sed -i -E "/LAB_SLUGS\).toHaveLength/s/\([0-9]+\);/($n);/" apps/web/e2e/labs.spec.ts
  git add -A apps/web apps/mobile/src packages/shared/src
  GIT_EDITOR=true git rebase --continue >"$work/rebase.log" 2>&1 || true
done
[ ! -d "$(git rev-parse --git-path rebase-merge)" ] || { echo "the rebase did not finish"; exit 1; }
node tooling/labs/labs.mjs --check | tail -1; git log --oneline -3
bash tooling/lessons/lab-count.sh
