#!/usr/bin/env bash
# Puts this repository on the hosted test project (docs/TEST_ENVIRONMENT.md).
# Run by .github/workflows/test-environment.yml. Safe to run again: each step checks first.
#
# Needs: SUPABASE_ACCESS_TOKEN (the owner's personal access token), the supabase CLI, node, jq,
# curl, openssl. Optional: PROJECT_REF (default: the project named ig-skool-test),
# SUPABASE_DB_PASSWORD (without it the CLI signs in with a temporary role made through the
# token), PANEL_URL (the web panel address), ADMIN_EMAIL (gets the admin role).
# DRY_RUN=1 prints every call to Supabase instead of making it and needs no token (CI runs it).
# No step needs Docker: the functions are bundled by Supabase (--use-api).
set -Eeuo pipefail
cd "$(dirname "$0")/../.."

LOG=test-env
TITLE='Test environment'
PROJECT_NAME=ig-skool-test
REF_VARIABLE=SUPABASE_TEST_PROJECT_REF
TOKEN_SECRET=SUPABASE_ACCESS_TOKEN
PANEL_URL="${PANEL_URL:-}"
PANEL_URL="${PANEL_URL%/}"
ADMIN_EMAIL="${ADMIN_EMAIL:-}"
# shellcheck source=scripts/lib/hosted.sh
. scripts/lib/hosted.sh

step check 'A tool is missing on the runner: fix the workflow.'
need_tools
check_panel_url
check_admin_email

step project 'Check that the project exists and is active in the Supabase dashboard.'
find_project
# The demo lessons and the relaxed settings below never go to production (docs/adr/0060).
mark=$(environment_mark)
if [ "$PROJECT_TRUE_NAME" = ig-skool-production ] || [ "$mark" = production ]; then
  fail 'This project is the production project. The test workflow never changes it: point SUPABASE_TEST_PROJECT_REF at the test project, or delete that variable.'
fi

push_schema
generated_secrets

step auth 'The auth settings were refused. Report the lines above to the developers.'
# The same settings as production (AUTH_SETTINGS of scripts/lib/hosted.sh); only the redirect
# addresses are wider.
redirects="igskool://auth/callback"
[ -n "$PANEL_URL" ] && redirects="$PANEL_URL/auth/confirm,$PANEL_URL/**,$redirects"
set_auth_settings "$(jq -n --arg site "${PANEL_URL:-$URL}" --arg allow "$redirects" \
  '{site_url: $site, uri_allow_list: $allow}')"
# Leaked password protection as in production, where the plan has it (Pro or above): on a free
# project it is refused, and the rest goes on without it (docs/adr/0123).
if (api PATCH "/projects/$REF/config/auth" '{"password_hibp_enabled": true}') >/dev/null; then
  echo "test-env.auth leaked_password_protection_on"
else
  echo "test-env.auth leaked_password_protection_unavailable (needs a paid plan)"
fi
# Free projects made since June 2026 keep Supabase's own email templates until custom SMTP is
# set up (Resend, SETUP.md): then this is refused, and the rest goes on without it.
set_templates

step content 'The demo lessons could not be loaded. Report the lines above to the developers.'
if [ "$(sql 'select count(*)::int as n from public.subjects' | jq -r '.[0].n')" = 0 ]; then
  # The demo content of seed.sql only: its demo users have a published password.
  content=$(sed -n '/^-- Content /,/^-- A class with/p' supabase/seed.sql | sed '$d')
  [ -n "$content" ] || fail 'The content part of supabase/seed.sql was not found. Report it to the developers.'
  sql "$content" >/dev/null
fi

[ -z "$ADMIN_EMAIL" ] || make_admin
echo "test-env.done $URL"
