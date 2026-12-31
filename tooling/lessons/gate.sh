#!/bin/bash
# gate.sh <head sha> <commit production must contain, or -> [tries, 28 s apart, default 10] : prints GO when
# every named check is green on exactly this commit (14, or 11 while the repository is private: CodeQL
# runs only in a public one, docs/adr/0180), production has published a commit
# that contains the previous lesson merge, and no lessons run is active. With `-` (a pull request that
# changes no lesson) only the checks count.
set -uo pipefail
R=repos/ahmedhisham1291/ig-skool; tries=${3:-10}
# A pull request in conflict with main never starts the code scan, so "every check it has" is not enough.
names='["checks","content-pipeline","db","functions","web-build","mobile-bundle","e2e (turnstile off)","e2e (turnstile on)","secrets","supply-chain","code scan"]'
count=11
if [ "$(gh api "$R" --jq .private)" != true ]; then
  names="${names%]},\"CodeQL\",\"codeql (actions)\",\"codeql (javascript-typescript)\"]"; count=14
fi
# One word for each named check, from the newest run of that name; every other check may not be red.
read_checks='(.check_runs|group_by(.name)|map(max_by([.started_at,.id]))) as $runs
  | def word: if .status!="completed" then "WAIT" elif (.conclusion|IN("success","skipped","neutral")) then "ok" else "RED" end;
  ('"$names"'|map(. as $n|{n:$n,w:(first($runs[]|select(.name==$n)|word)//"MISSING")}))
  + ($runs|map({n:.name,w:word}|select(.w=="RED" and (.n|IN('"$names"'[])|not))))
  | group_by(.w)|map(.[0].w+"="+(if .[0].w=="ok" then (length|tostring) else (map(.n)|join(", ")) end))|join("; ")'
runs() { gh run list --workflow "$1" -L 5 --json databaseId,status,conclusion,headSha -q ".[]|$2"; }
for i in $(seq 1 "$tries"); do
  checks=$(gh api "$R/commits/$1/check-runs?per_page=100" --jq "$read_checks")
  prod=no; active=unknown
  if [ "$2" = - ]; then
    prod=not-asked; active=0
  else
    git fetch -q --depth=200 origin +refs/heads/main:refs/remotes/origin/main || true
    while read -r id sha; do
      [ -n "$sha" ] && git merge-base --is-ancestor "$2" "$sha" 2>/dev/null && { prod=$id; break; }
    done < <(runs publish-lessons-production.yml 'select(.status=="completed" and .conclusion=="success")|"\(.databaseId) \(.headSha)"')
    if a=$(runs publish-lessons.yml .status) && b=$(runs publish-lessons-production.yml .status); then
      active=$(printf '%s\n' "$a" "$b" | grep -vc completed)
    fi
  fi
  case "$checks" in *RED=*) echo "RED: $checks"; exit 1 ;; esac
  if [ "$checks" = "ok=$count" ] && [ "$prod" != no ] && [ "$active" = 0 ]; then
    echo "GO checks[$checks] production=$prod"; exit 0
  fi
  [ "$i" = "$tries" ] || sleep 28
done
echo "WAIT checks[$checks] production=$prod active=$active"
case "$checks" in *MISSING=*code*) echo "The code scan has not started: open the pull request, or rebase it when it conflicts with main." ;; esac
exit 2
