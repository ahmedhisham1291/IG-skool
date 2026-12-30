#!/bin/bash
# workbook.sh <the owner's workbook PDF> <exercise, such as 12.1> <new folder outside the repository>
# The text and the page pictures of one exercise, to read before a lab is written (docs/LAB_GUIDE.md).
# The book is not ours: nothing it writes may be committed, so it refuses a folder in the repository.
set -euo pipefail
pdf=${1:?the PDF}; ex=${2:?the exercise}; out=${3:?a folder outside the repository}
root=$(cd "$(dirname "$0")/../../.." && pwd)
mkdir -p "$out"; out=$(cd "$out" && pwd)
case "$out/" in "$root"/*) echo "choose a folder outside the repository"; exit 2 ;; esac
pdftotext -q -layout "$pdf" "$out/book.txt"
# Pages are split by a form feed. From the page of this exercise to the page of the next one.
range=$(python3 -I - "$out/book.txt" "$ex" <<'P'
import re, sys
pages = open(sys.argv[1], encoding='utf8').read().split('\f')
at = [(m[1], i + 1) for i, p in enumerate(pages) for m in re.finditer(r'Exercise (\d+\.\d+)', p)]
n = next((k for k, (e, _) in enumerate(at) if e == sys.argv[2]), None)
if n is None:
    sys.exit('no such exercise; the book has ' + ', '.join(e for e, _ in at))
print(at[n][1], at[n + 1][1] if n + 1 < len(at) else at[n][1] + 5)
P
)
read -r first last <<<"$range"
pdftotext -q -layout -f "$first" -l "$last" "$pdf" "$out/exercise-$ex.txt"
pdftoppm -q -r 110 -png -f "$first" -l "$last" "$pdf" "$out/exercise-$ex"
echo "PDF pages $first to $last (the last one can begin the next exercise):"
ls "$out" | grep "^exercise-$ex"
