#!/bin/bash
# The code scan that needs no GitHub plan (docs/adr/0180): Semgrep Community Edition over the code that ships,
# with the public rules at one fixed commit. A finding of the level ERROR fails. Nothing is sent anywhere.
#   bash tooling/code-scan/run.sh <folder for the tool and the rules, outside the repository>
set -euo pipefail
RULES=58d30412abfcfc47500ad2c6ffd5915741b18916
here=$(cd "$(dirname "$0")" && pwd)
work=${1:?a folder outside the repository}
mkdir -p "$work"
work=$(cd "$work" && pwd)
cd "$here/../.."

if [ ! -x "$work/venv/bin/semgrep" ]; then
  python3 -m venv "$work/venv"
  "$work/venv/bin/pip" install --quiet --disable-pip-version-check --require-hashes -r "$here/requirements.txt"
fi
if [ "$(git -C "$work/rules" rev-parse HEAD 2>/dev/null)" != "$RULES" ]; then
  rm -rf "$work/rules"
  git init -q "$work/rules"
  git -C "$work/rules" fetch -q --depth=1 https://github.com/semgrep/semgrep-rules "$RULES"
  git -C "$work/rules" checkout -q FETCH_HEAD
fi

scan() {
  "$work/venv/bin/semgrep" scan --metrics off --disable-version-check --quiet --error --severity ERROR \
    --config "$work/rules/javascript" --config "$work/rules/typescript" \
    --config "$work/rules/yaml/github-actions" "$@"
}

# A scan that finds nothing proves nothing: first it must find a hole that is really there.
mkdir -p "$work/sample"
printf 'export function show(name) {\n  document.body.innerHTML = name;\n}\n' >"$work/sample/hole.js"
if (cd "$work/sample" && scan --no-git-ignore hole.js >/dev/null 2>&1); then
  echo "The scan missed the hole in its own sample: the tool or the rules are broken."
  exit 1
fi

scan --exclude '*.generated.ts' --exclude '*.test.ts' --exclude '*.test.tsx' --exclude e2e \
  apps packages supabase scripts .github
echo "code scan: nothing found in apps, packages, supabase, scripts and .github"
