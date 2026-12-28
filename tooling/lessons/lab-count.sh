#!/bin/bash
# lab-count.sh : the number of labs named in apps/web/e2e/labs.spec.ts must be the number of lab.html files
set -uo pipefail
cd "$(git rev-parse --show-toplevel)"
n=$(ls content/year-*/*/*/lab.html | wc -l)
said=$(sed -nE 's/.*LAB_SLUGS\)\.toHaveLength\(([0-9]+)\);.*/\1/p' apps/web/e2e/labs.spec.ts)
[ "$said" = "$n" ] || { echo "apps/web/e2e/labs.spec.ts says $said labs, there are $n: correct it and commit"; exit 1; }
echo "$n labs"
