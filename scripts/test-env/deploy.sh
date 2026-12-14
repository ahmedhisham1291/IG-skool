#!/usr/bin/env bash
# Puts the server code of this commit on the hosted TEST project, and nothing else
# (docs/TEST_ENVIRONMENT.md, "Deploy test server"): pending migrations first, then every Edge
# Function. Run by .github/workflows/deploy-test-server.yml after each merge to main.
# Deploy-only: no seed, no auth settings, no secrets made or changed, no admin. Safe to repeat.
#
# Needs: SUPABASE_ACCESS_TOKEN, the supabase CLI, node, jq, curl. Optional: PROJECT_REF (default:
# the project named ig-skool-test), SUPABASE_DB_PASSWORD, DEPLOY_COMMIT (the commit, for the
# summary and the check that it is main's newest server code). DRY_RUN=1 prints every call instead of making it and needs no token (CI runs it).
set -Eeuo pipefail
cd "$(dirname "$0")/../.."

LOG=deploy-test
TITLE='Deploy test server'
PROJECT_NAME=ig-skool-test
REF_VARIABLE=SUPABASE_TEST_PROJECT_REF
TOKEN_SECRET=SUPABASE_ACCESS_TOKEN
# shellcheck source=scripts/lib/hosted.sh
. scripts/lib/hosted.sh

step check 'A tool is missing on the runner: fix the workflow.'
need_tools

step project 'Check that the project exists and is active in the Supabase dashboard.'
find_project
# Never production (docs/adr/0060): by name and by the mark the production workflow writes.
if [ "$PROJECT_TRUE_NAME" = ig-skool-production ] || [ "$(environment_mark)" = production ]; then
  fail 'This project is the production project. This workflow never changes it: point SUPABASE_TEST_PROJECT_REF at the test project, or delete that variable.'
fi

# Only main's newest server code, never an older commit's over it (docs/adr/0075).
WORKFLOW='Deploy test server'
refuse_older_server_code
# Migrations, then every function (the same two steps as "Test environment").
push_schema

step summary 'The deploy finished, but the function list could not be read. Run the workflow again.'
count=$(node --input-type=module -e "import { functionNames } from './tooling/functions-deploy/vendor.mjs'; console.log(functionNames().length)")
commit="${DEPLOY_COMMIT:-$(git rev-parse HEAD 2>/dev/null || echo unknown)}"
# What the project now runs, read back from Supabase: name and version of each function.
listed=$(api GET "/projects/$REF/functions" | jq -r 'if type == "array" then .[] | "\(.slug) v\(.version)" else empty end')
echo "$LOG.done commit $commit, $count functions deployed"
if [ -n "${GITHUB_STEP_SUMMARY:-}" ]; then
  {
    echo "Test server updated from commit \`$commit\`: migrations applied, $count Edge Functions deployed."
    echo
    echo "Functions on the project now:"
    echo
    # shellcheck disable=SC2001 # one bullet per line
    sed 's/^/- /' <<<"$listed"
  } >>"$GITHUB_STEP_SUMMARY"
fi
