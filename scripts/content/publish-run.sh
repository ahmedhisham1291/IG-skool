#!/usr/bin/env bash
# Opens and closes one run of the "Publish lessons" workflow (docs/CONTENT_PIPELINE.md, adr 0052).
#
#   publish-run.sh open    checks that the project's server runs the server code of this commit
#                          (docs/adr/0075): production refuses when it does not (or when GitHub
#                          cannot be read); test waits while a "Deploy test server" run is going
#                          and, only when the server runs nothing newer than this commit, applies
#                          the migrations and deploys content-publish, mux-upload-url and
#                          mux-webhook itself (W49; an empty project, or a failed server deploy),
#                          otherwise goes on without them;
#                          then makes a random run key, stores only its SHA-256 in
#                          content_publish_tokens (valid 180 minutes), and hands the key and the
#                          project address to the next steps through $GITHUB_ENV, masked.
#   publish-run.sh close   removes this run's key (and any expired one).
#
# Needs SUPABASE_ACCESS_TOKEN (only this script sees it), the supabase CLI, curl, jq, openssl.
# Optional PROJECT_REF (default: the project named ig-skool-test), SUPABASE_DB_PASSWORD.
# PUBLISH_ENV=production (the "Publish lessons to production" workflow, docs/adr/0060) looks for
# ig-skool-production instead and needs the project marked production by the production
# workflow; a test run refuses a project marked production.
# GH_TOKEN and GITHUB_SHA serve the server check (scripts/app-update/server-check.mjs).
# DRY_RUN=1 prints every call instead of making it and needs no token (CI runs it); DRY_MARK
# (production, test) and DRY_PROJECT=empty then stand in for the project;
# DRY_SERVER_STATE (current, latest, superseded or unreadable) then stands in for GitHub's answer (tests).
set -Eeuo pipefail
cd "$(dirname "$0")/../.."

API=https://api.supabase.com/v1
PUBLISH_ENV="${PUBLISH_ENV:-test}"
case "$PUBLISH_ENV" in
  test) PROJECT_NAME=ig-skool-test REF_VARIABLE=SUPABASE_TEST_PROJECT_REF TOKEN_SECRET=SUPABASE_ACCESS_TOKEN ;;
  production) PROJECT_NAME=ig-skool-production REF_VARIABLE=SUPABASE_PRODUCTION_PROJECT_REF TOKEN_SECRET=SUPABASE_PRODUCTION_ACCESS_TOKEN ;;
  *) echo "publish-run.error PUBLISH_ENV must be test or production"; exit 1 ;;
esac
DRY_RUN="${DRY_RUN:+1}"
MODE="${1:-}"
export SUPABASE_TELEMETRY_DISABLED=1
[ -n "${SUPABASE_DB_PASSWORD:-}" ] || unset SUPABASE_DB_PASSWORD

fail() {
  if [ -n "${GITHUB_ACTIONS:-}" ]; then echo "::error title=Publish lessons ($MODE)::$1"; else echo "publish-run.error $MODE: $1"; fi
  exit 1
}
trap 'fail "this step stopped; read the lines above."' ERR

api() { # method path [json body]: the Management API; prints the body
  if [ -n "$DRY_RUN" ]; then
    echo "dry-run: $1 $API${2%%\?*}" >&2
    case "$1 $2" in
      'GET /projects') echo "[{\"name\": \"$PROJECT_NAME\", \"ref\": \"dryrunprojectrefabcd\"}]" ;;
      # DRY_PROJECT=empty: a new project without migrations; DRY_MARK: the project's mark.
      'POST /projects/'*/database/query)
        case "${3:-}" in
          *to_regclass*) if [ "${DRY_PROJECT:-}" = empty ]; then echo '[{"n": false}]'; else echo '[{"n": true}]'; fi ;;
          *deployment.environment*) jq -cn --arg m "${DRY_MARK:-none}" '[{n: $m}]' ;;
          *) echo '[]' ;;
        esac ;;
      *) echo '[]' ;;
    esac
    return 0
  fi
  local data=() out code
  [ -n "${3:-}" ] && data=(--data "$3")
  out=$(mktemp)
  code=$(curl -sS -o "$out" -w '%{http_code}' -X "$1" "$API$2" \
    -H "Authorization: Bearer $SUPABASE_ACCESS_TOKEN" -H 'Content-Type: application/json' \
    "${data[@]}") || code=000
  if [ "$code" -lt 200 ] || [ "$code" -ge 300 ]; then
    echo "publish-run.api ${2%%\?*} http_$code: $(jq -r '.message // .error // empty' "$out" 2>/dev/null | head -c 300)" >&2
    rm -f "$out"
    case "$code" in
      401 | 403) fail 'Supabase refused the access token. Replace the GitHub secret '"$TOKEN_SECRET"' (Supabase dashboard, your avatar, Access Tokens).' ;;
    esac
    return 1
  fi
  cat "$out"
  rm -f "$out"
}
sql() { api POST "/projects/$REF/database/query" "$(jq -n --arg q "$1" '{query: $q}')"; }
# shellcheck source=scripts/lib/marker.sh
. scripts/lib/marker.sh
run() { if [ -n "$DRY_RUN" ]; then echo "dry-run: $*"; else "$@"; fi; }
to_env() { if [ -n "${GITHUB_ENV:-}" ]; then echo "$1=$2" >>"$GITHUB_ENV"; else echo "publish-run.env $1 (not shown)"; fi; }

[ "$MODE" = open ] || [ "$MODE" = close ] || fail 'Use: publish-run.sh open|close'
if [ -z "$DRY_RUN" ] && [ -z "${SUPABASE_ACCESS_TOKEN:-}" ]; then
  fail "The GitHub secret $TOKEN_SECRET is missing (docs/TEST_ENVIRONMENT.md, docs/PRODUCTION_ENVIRONMENT.md)."
fi

REF="${PROJECT_REF:-}"
if [ -z "$REF" ]; then
  REF=$(api GET /projects | jq -r --arg n "$PROJECT_NAME" '[.[] | select(.name == $n)][0] | (.ref // .id // empty)')
fi
[[ "$REF" =~ ^[a-z]{20}$ ]] || fail "No project named $PROJECT_NAME, and no valid GitHub variable $REF_VARIABLE."
# Test runs never reach production; production runs only a project the production workflow set up.
mark=$(environment_mark)
if [ "$PUBLISH_ENV" = test ] && [ "$mark" = production ]; then
  fail 'This project is the production project. Publish to it only with "Publish lessons to production"; point SUPABASE_TEST_PROJECT_REF at the test project.'
fi
if [ "$PUBLISH_ENV" = production ] && [ "$mark" != production ]; then
  fail 'This project is not marked as production. Run the "Production environment" workflow first.'
fi

if [ "$MODE" = close ]; then
  hash="${CONTENT_PUBLISH_KEY_HASH:-}"
  [[ "$hash" =~ ^[0-9a-f]{64}$ ]] || hash=none
  sql "delete from public.content_publish_tokens where token_hash = '$hash' or expires_at < now()" >/dev/null
  echo "publish-run.closed"
  exit 0
fi

# Server code is put on the projects by "Deploy test server" and "Production environment"
# (docs/adr/0068, 0075). Exit 0: yes; 1: no; 2: GitHub could not be read.
server_check() { # test|production: does that server hold this commit's server code;
  # deployable test: may this commit's server code go on it (it runs nothing newer)
  if [ -n "$DRY_RUN" ]; then
    echo "dry-run: server-check $*"
    case "$1:${DRY_SERVER_STATE:-current}" in
      *:unreadable) return 2 ;;
      *:current | deployable:latest) return 0 ;;
      *) return 1 ;;
    esac
  fi
  # It waits only while a "Deploy test server" run (test) or a "Production environment" run
  # (production, docs/adr/0083) is queued, waiting or in progress, and looks three more times,
  # 5 seconds apart, after it finished.
  HEAD_SHA="${GITHUB_SHA:-$(git rev-parse HEAD)}" WAIT_S=900 REPORT=quiet node scripts/app-update/server-check.mjs "$@"
}
say() { # notice|warning text
  if [ -n "${GITHUB_ACTIONS:-}" ]; then echo "::$1 title=Publish lessons::$2"; else echo "publish-run.$1 $2"; fi
}

code=0
server_check "$PUBLISH_ENV" || code=$?
if [ "$code" = 0 ]; then
  echo "publish-run.server-current"
elif [ "$PUBLISH_ENV" = production ]; then
  [ "$code" = 1 ] || fail 'GitHub could not be read, so nothing was published. Start this workflow again in a few minutes.'
  fail 'The production server does not run the server code of this commit yet, so nothing was published. First run Actions, "Production environment" (branch main, confirm production) and wait until it is green; then run "Publish lessons to production" again.'
elif [ "$code" = 2 ]; then
  echo "publish-run.server-skipped"
  say warning 'GitHub could not be read, so this run deployed no server code and publishes with what the test server runs.'
else
  code=0
  server_check deployable test || code=$?
  if [ "$code" = 0 ]; then
    # The server deploy has not caught up and none is running (an empty project, or a failed
    # "Deploy test server"); the server runs nothing newer than this commit.
    echo "publish-run.migrations"
    run supabase db push --remote="$REF" --yes
    echo "publish-run.functions"
    DRY_RUN="$DRY_RUN" node tooling/functions-deploy/deploy.mjs content-publish mux-upload-url mux-webhook --remote="$REF" --use-api --yes
  elif [ "$code" = 1 ]; then
    echo "publish-run.server-skipped"
    say notice 'The test server already runs newer server code than this commit, so this run deployed no server code and publishes with what the server runs.'
  else
    echo "publish-run.server-skipped"
    say warning 'GitHub could not be read, so this run deployed no server code and publishes with what the test server runs.'
  fi
fi

key=$(openssl rand -hex 32)
[ -n "${GITHUB_ACTIONS:-}" ] && echo "::add-mask::$key"
hash=$(printf '%s' "$key" | sha256sum | cut -d' ' -f1)
sql "delete from public.content_publish_tokens where expires_at < now();
     insert into public.content_publish_tokens (token_hash, expires_at) values ('$hash', now() + interval '180 minutes')" >/dev/null
to_env CONTENT_PUBLISH_KEY "$key"
to_env CONTENT_PUBLISH_KEY_HASH "$hash"
to_env CONTENT_PUBLISH_URL "https://$REF.supabase.co"
echo "publish-run.opened"
