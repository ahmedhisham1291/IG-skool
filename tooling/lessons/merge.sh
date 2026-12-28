#!/bin/bash
# merge.sh <pr> <head sha> <commit production must contain, or -> : the gate once more, then the squash merge
set -euo pipefail
R=repos/ahmedhisham1291/ig-skool; here=$(dirname "$(readlink -f "$0")")
exec 9>/tmp/ig-video-publish.lock; flock -w 60 9
bash "$here/gate.sh" "$2" "$3" 1
gh api -X PUT "$R/pulls/$1/merge" -f merge_method=squash -f sha="$2" --jq '.sha+" "+.message'
