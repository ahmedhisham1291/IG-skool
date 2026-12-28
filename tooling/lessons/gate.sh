#!/bin/bash
# gate.sh <head sha> <commit production must contain> [tries, 28 s apart, default 10] : prints GO when
# every check of the head is green, production has published a commit that contains the previous lesson
# merge, and no lessons run is active
set -uo pipefail
R=repos/ahmedhisham1291/ig-skool; tries=${3:-10}
runs() { gh run list --workflow "$1" -L 5 --json databaseId,status,conclusion,headSha -q ".[]|$2"; }
for i in $(seq 1 "$tries"); do
  git fetch -q --depth=200 origin +refs/heads/main:refs/remotes/origin/main || true
  checks=$(gh api "$R/commits/$1/check-runs?per_page=100" --jq '[.check_runs[]|if .status!="completed" then "wait" elif (.conclusion|IN("success","skipped","neutral")) then "ok" else "RED:"+.name end]|group_by(.)|map("\(.[0])=\(length)")|join(" ")')
  prod=no
  while read -r id sha; do
    [ -n "$sha" ] && git merge-base --is-ancestor "$2" "$sha" 2>/dev/null && { prod=$id; break; }
  done < <(runs publish-lessons-production.yml 'select(.status=="completed" and .conclusion=="success")|"\(.databaseId) \(.headSha)"')
  active=unknown
  if a=$(runs publish-lessons.yml .status) && b=$(runs publish-lessons-production.yml .status); then
    active=$(printf '%s\n' "$a" "$b" | grep -vc completed)
  fi
  case "$checks" in *RED*) echo "RED: $checks"; exit 1 ;; esac
  if [ -n "$checks" ] && [[ "$checks" != *wait* ]] && [ "$prod" != no ] && [ "$active" = 0 ]; then
    echo "GO checks[$checks] production=$prod"; exit 0
  fi
  [ "$i" = "$tries" ] || sleep 28
done
echo "WAIT checks[$checks] production=$prod active=$active"; exit 2
