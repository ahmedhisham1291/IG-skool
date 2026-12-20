#!/bin/sh
# Builds, once, a local PostgreSQL 16 cluster and the template database of this checkout:
# standins.sql, supabase/schema/public.sql, what the migrations do outside public
# (migration-extras.mjs), then supabase/seed.sql, as `supabase db reset` does. Safe to run again: it starts the server if needed and keeps what exists.
# Trust authentication on localhost only. See README.md.
set -eu
HERE=$(cd "$(dirname "$0")" && pwd)
REPO=$(cd "$HERE/../.." && pwd)
DATA=${REVIEW_DB_DATA:-/var/lib/postgresql/review-db}
PORT=${REVIEW_DB_PORT:-54329}
TEMPLATE=${REVIEW_DB_TEMPLATE:-igskool_tmpl}
BIN=${REVIEW_DB_BIN:-$(pg_config --bindir 2>/dev/null || echo /usr/lib/postgresql/16/bin)}

fail() { echo "review-db: $*" >&2; exit 1; }
[ -x "$BIN/initdb" ] || fail "no initdb in $BIN: install postgresql-16 or set REVIEW_DB_BIN"
"$BIN/postgres" --version | grep -q ' 16\.' || fail "$BIN is not PostgreSQL 16"
command -v node >/dev/null || fail "node is needed to read the migrations"

# The server never runs as root: root runs it as the system user postgres.
if [ "$(id -u)" = 0 ]; then
  id postgres >/dev/null 2>&1 || fail "run as root needs the system user postgres"
  as_pg() { runuser -u postgres -- "$@"; }
  OWNER=postgres
else
  as_pg() { "$@"; }
  OWNER=$(id -un)
fi

if [ ! -f "$DATA/PG_VERSION" ]; then
  mkdir -p "$DATA" 2>/dev/null && chown "$OWNER" "$DATA" 2>/dev/null ||
    fail "cannot make $DATA for $OWNER: set REVIEW_DB_DATA to a directory $OWNER may write"
  chmod 700 "$DATA"
  as_pg "$BIN/initdb" -D "$DATA" -U postgres --auth=trust -E UTF8 --locale=C.UTF-8 \
    --locale-provider=icu --icu-locale=en-US >/dev/null
  cat >>"$DATA/postgresql.conf" <<CONF
port = $PORT
listen_addresses = 'localhost'
unix_socket_directories = ''
shared_buffers = 256MB
work_mem = 16MB
CONF
fi
as_pg "$BIN/pg_ctl" -D "$DATA" status >/dev/null 2>&1 ||
  as_pg "$BIN/pg_ctl" -D "$DATA" -l "$DATA/server.log" -w start >/dev/null

PSQL="$BIN/psql -X -q -h localhost -p $PORT -U postgres -v ON_ERROR_STOP=1"
has_db() { $PSQL -d postgres -tAc "select 1 from pg_database where datname = '$1'" | grep -q 1; }
if ! has_db "$TEMPLATE"; then
  WORK="${TEMPLATE}_building"
  ! has_db "$WORK" || $PSQL -d postgres -c "drop database $WORK"
  $PSQL -d postgres -c "create database $WORK"
  $PSQL -d "$WORK" <"$HERE/standins.sql"
  $PSQL -d "$WORK" <"$REPO/supabase/schema/public.sql" >/dev/null
  EXTRAS=$(node "$HERE/migration-extras.mjs" "$REPO/supabase/migrations")
  printf '%s\n' "$EXTRAS" | $PSQL -d "$WORK" >/dev/null
  $PSQL -d "$WORK" <"$REPO/supabase/seed.sql" >/dev/null
  SHA=$(git -C "$REPO" rev-parse --short HEAD 2>/dev/null || echo unknown)
  $PSQL -d postgres -c "comment on database $WORK is 'public.sql of $SHA'" \
    -c "alter database $WORK rename to $TEMPLATE" \
    -c "update pg_database set datistemplate = true where datname = '$TEMPLATE'"
fi
echo "review-db: $($PSQL -d postgres -tAc "select shobj_description(oid, 'pg_database') from pg_database where datname = '$TEMPLATE'"), port $PORT"
echo "  connect:  $BIN/psql -h localhost -p $PORT -U postgres -d postgres"
echo "  your db:  $BIN/createdb -h localhost -p $PORT -U postgres -T $TEMPLATE <name>"
