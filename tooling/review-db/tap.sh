#!/bin/sh
# Runs pgTAP files of supabase/tests in a database of your own (never the template), after
# 000_helpers.test.sql as `supabase test db` does, and prints per file the counts, then the
# failures, their diagnostics and the first error. Exit status 1 when anything failed.
# Usage: tap.sh <db> supabase/tests/NNN_*.test.sql ...
set -eu
[ $# -ge 2 ] || { echo "usage: tap.sh <db> <test files...>" >&2; exit 2; }
DB=$1
shift
PORT=${REVIEW_DB_PORT:-54329}
BIN=${REVIEW_DB_BIN:-$(pg_config --bindir 2>/dev/null || echo /usr/lib/postgresql/16/bin)}
PSQL="$BIN/psql -X -q -tA -h localhost -p $PORT -U postgres -v ON_ERROR_STOP=1 -d $DB"
HELPERS="$(dirname "$1")/000_helpers.test.sql"
if ! out=$($PSQL -f "$HELPERS" 2>&1) || printf '%s\n' "$out" | grep -q '^not ok'; then
  printf '%s\n' "$out" | tail -5
  exit 1
fi
status=0
for f in "$@"; do
  out=$($PSQL -f "$f" 2>&1) || status=1
  ok=$(printf '%s\n' "$out" | grep -c '^ok ' || true)
  bad=$(printf '%s\n' "$out" | grep -c '^not ok' || true)
  plan=$(printf '%s\n' "$out" | grep -m1 '^1\.\.' || echo '1..?')
  [ "$bad" = 0 ] || status=1
  echo "== $(basename "$f"): $ok ok, $bad not ok, plan $plan"
  printf '%s\n' "$out" | grep -E '^not ok|^# |ERROR|^psql:' | head -40 || true
done
exit $status
