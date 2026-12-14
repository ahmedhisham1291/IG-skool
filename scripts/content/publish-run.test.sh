#!/usr/bin/env bash
# Checks of scripts/content/publish-run.sh open in its dry run (no account, no network): a publish
# run puts server code on a project only when the server's own deploy has not, and never older
# code over newer (docs/adr/0075). DRY_SERVER_STATE stands in for what GitHub would answer. Run by CI.
set -euo pipefail
cd "$(dirname "$0")/../.."
failures=0

check() { # name expected-exit pattern absent-pattern -- env assignments...
  local name=$1 want=$2 pattern=$3 absent=$4 out code=0
  shift 5
  out=$(env -u GITHUB_ACTIONS -u GITHUB_ENV DRY_RUN=1 "$@" bash scripts/content/publish-run.sh open 2>&1) || code=$?
  if { [ "$want" = ok ] && [ "$code" != 0 ]; } || { [ "$want" = fails ] && [ "$code" = 0 ]; } ||
    ! grep -zqE -- "$pattern" <<<"$out" || { [ -n "$absent" ] && grep -qE -- "$absent" <<<"$out"; }; then
    echo "not ok - $name (exit $code)"
    tail -3 <<<"$out"
    failures=$((failures + 1))
  else
    echo "ok - $name"
  fi
}

push='supabase db push|functions deploy'
check 'test, server current: deploys nothing, publishes' ok 'publish-run.server-current.*publish-run.opened' "$push" -- DRY_SERVER_STATE=current
check 'test, server behind, latest code: deploys, then publishes' ok 'supabase db push.*functions deploy content-publish mux-upload-url mux-webhook.*publish-run.opened' '' -- DRY_SERVER_STATE=latest
check 'test, older code: deploys nothing, publishes' ok 'publish-run.server-skipped.*publish-run.opened' "$push" -- DRY_SERVER_STATE=superseded
check 'production, server current: deploys nothing, publishes' ok 'publish-run.server-current.*publish-run.opened' "$push" -- PUBLISH_ENV=production DRY_SERVER_STATE=current
check 'test, GitHub unreadable: a warning, deploys nothing, publishes' ok 'warning.*publish-run.opened' "$push|error" -- DRY_SERVER_STATE=unreadable
check 'production, GitHub unreadable: refuses, says to start again' fails 'GitHub could not be read.*again' "$push|publish-run.opened|Production environment" -- PUBLISH_ENV=production DRY_SERVER_STATE=unreadable
for state in latest superseded; do
  check "production, server behind ($state): refuses, says what to run" fails 'Production environment' "$push|publish-run.opened" -- PUBLISH_ENV=production DRY_SERVER_STATE=$state
done

[ "$failures" = 0 ] || { echo "$failures failed"; exit 1; }
echo "all passed"
