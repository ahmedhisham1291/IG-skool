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

API=https://api.supabase.com/v1
PROJECT_NAME=ig-skool-test
DRY_RUN="${DRY_RUN:+1}"
PANEL_URL="${PANEL_URL:-}"
PANEL_URL="${PANEL_URL%/}"
ADMIN_EMAIL="${ADMIN_EMAIL:-}"
export SUPABASE_TELEMETRY_DISABLED=1
[ -n "${SUPABASE_DB_PASSWORD:-}" ] || unset SUPABASE_DB_PASSWORD
STEP=start
HINT=''

# Every failure ends with one plain sentence saying what to do.
fail() {
  if [ -n "${GITHUB_ACTIONS:-}" ]; then echo "::error title=Test environment ($STEP)::$1"; else echo "test-env.error $STEP: $1"; fi
  exit 1
}
on_error() { [ "$BASH_SUBSHELL" -eq 0 ] && fail "this step stopped. $HINT"; return 0; }
trap on_error ERR
step() { STEP=$1; HINT=$2; echo "test-env.$1"; }
mask() { [ -n "${GITHUB_ACTIONS:-}" ] && echo "::add-mask::$1"; return 0; }
run() { # a command that changes the project
  if [ -n "$DRY_RUN" ]; then echo "dry-run: $*"; else "$@"; fi
}

# Answers of the dry run: enough for every branch to print what it would do.
dry_answer() {
  case "$1" in
    'GET /projects') echo "[{\"name\": \"$PROJECT_NAME\", \"ref\": \"dryrunprojectrefabcd\"}]" ;;
    'GET /projects/'*/api-keys*) echo '[{"name": "service_role", "api_key": "dry run key"}]' ;;
    'GET /projects/'*/secrets) echo '[]' ;;
    'GET /projects/'*) echo '{"status": "ACTIVE_HEALTHY"}' ;;
    'POST /projects/'*/database/query) echo '[{"n": 0}]' ;;
    *) echo '{}' ;;
  esac
}

api() { # method path [json body]: the Management API with the access token; prints the body
  if [ -n "$DRY_RUN" ]; then
    echo "dry-run: $1 $API${2%%\?*}" >&2
    dry_answer "$1 $2"
    return 0
  fi
  local data=() out code
  [ -n "${3:-}" ] && data=(--data "$3")
  out=$(mktemp)
  code=$(curl -sS -o "$out" -w '%{http_code}' -X "$1" "$API$2" \
    -H "Authorization: Bearer $SUPABASE_ACCESS_TOKEN" -H 'Content-Type: application/json' \
    "${data[@]}") || code=000
  if [ "$code" -lt 200 ] || [ "$code" -ge 300 ]; then
    echo "test-env.api ${2%%\?*} http_$code: $(jq -r '.message // .error // empty' "$out" 2>/dev/null | head -c 300)" >&2
    rm -f "$out"
    case "$code" in
      401 | 403) fail 'Supabase refused the access token. Make a new token (Supabase dashboard, your avatar, Access Tokens) and replace the repository secret SUPABASE_ACCESS_TOKEN.' ;;
      000) fail 'api.supabase.com could not be reached. Run the workflow again in a few minutes.' ;;
    esac
    return 1
  fi
  cat "$out"
  rm -f "$out"
}
sql() { api POST "/projects/$REF/database/query" "$(jq -n --arg q "$1" '{query: $q}')"; }

step check 'A tool is missing on the runner: fix the workflow.'
for tool in curl jq openssl node supabase; do
  command -v "$tool" >/dev/null || [ "$tool:$DRY_RUN" = "supabase:1" ] || fail "$tool is not installed on the runner. The workflow must install it before this script."
done
if [ -z "$DRY_RUN" ] && [ -z "${SUPABASE_ACCESS_TOKEN:-}" ]; then
  fail 'The repository secret SUPABASE_ACCESS_TOKEN is missing. Supabase dashboard, your avatar, Access Tokens, Generate new token; then GitHub, Settings, Secrets and variables, Actions, New repository secret, name SUPABASE_ACCESS_TOKEN.'
fi
if [ -n "$PANEL_URL" ] && ! [[ "$PANEL_URL" =~ ^https://[A-Za-z0-9.-]+$ ]]; then
  fail 'panel_url must be the panel address alone, like https://ig-skool-xxxx.vercel.app. Run the workflow again with that form.'
fi
if [ -n "$ADMIN_EMAIL" ] && ! [[ "$ADMIN_EMAIL" =~ ^[^@[:space:]\'\"]+@[^@[:space:]\'\"]+\.[^@[:space:]\'\"]+$ ]]; then
  fail 'admin_email is not an email address. Run the workflow again with your Supabase sign-in email.'
fi

step project 'Check that the project exists and is active in the Supabase dashboard.'
REF="${PROJECT_REF:-}"
if [ -z "$REF" ]; then
  REF=$(api GET /projects | jq -r --arg n "$PROJECT_NAME" '[.[] | select(.name == $n)][0] | (.ref // .id // empty)')
  [ -n "$REF" ] || fail "No project named $PROJECT_NAME is visible to the access token. Create it in the Supabase dashboard (New project, name $PROJECT_NAME, free plan, region Frankfurt), or set the repository variable SUPABASE_TEST_PROJECT_REF to the project's reference id (Project Settings, General)."
fi
[[ "$REF" =~ ^[a-z]{20}$ ]] || fail 'The repository variable SUPABASE_TEST_PROJECT_REF is not a project reference id (20 lower-case letters, Project Settings, General). Correct it or delete it.'
status=$(api GET "/projects/$REF" | jq -r '.status // empty')
case "$status" in
  ACTIVE_HEALTHY) ;;
  INACTIVE | PAUSED*) fail 'The project is paused. Supabase dashboard, the project, Restore project; wait until it is active, then run the workflow again.' ;;
  *) fail "The project is not ready (status ${status:-unknown}). Wait until the dashboard shows it as active, then run the workflow again." ;;
esac
URL="https://$REF.supabase.co"
echo "test-env.project $REF"

step migrations 'Read the lines above: a migration was refused by the project. Report it to the developers.'
# --remote=<ref> finds the IPv4 pooler through the token (GitHub runners have no IPv6).
# --yes: the CLI asks before changing a hosted project and cannot ask on a runner.
run supabase db push --remote="$REF" --yes

step functions 'Read the lines above: a function did not deploy. Report it to the developers.'
# pnpm functions:deploy: syncs packages/shared, refuses a stale copy, deploys every function
# (verify_jwt per function from supabase/config.jsonc), bundled by Supabase without Docker.
DRY_RUN="$DRY_RUN" node tooling/functions-deploy/deploy.mjs --remote="$REF" --use-api --yes

step secrets 'Function secrets or Vault could not be written. Run the workflow again.'
have=$(api GET "/projects/$REF/secrets" | jq -r '.[].name')
set_secret() { # name value: an Edge Function secret (names never start with SUPABASE_)
  api POST "/projects/$REF/secrets" "$(jq -n --arg n "$1" --arg v "$2" '[{name: $n, value: $v}]')" >/dev/null
}
vault_has() { sql "select count(*)::int as n from vault.secrets where name = '$1'" | jq -r '.[0].n'; }
vault_put() { # name value (hex or URL only: no quotes)
  sql "do \$\$ declare i uuid; begin
    select id into i from vault.secrets where name = '$1';
    if i is null then perform vault.create_secret('$2', '$1'); else perform vault.update_secret(i, '$2'); end if;
  end \$\$;" >/dev/null
}
if ! grep -qx SECOND_STEP_KEY <<<"$have"; then
  value=$(openssl rand -base64 32)
  mask "$value"
  set_secret SECOND_STEP_KEY "$value"
fi
if ! grep -qx CRON_SECRET <<<"$have" || [ "$(vault_has cron_secret)" = 0 ]; then
  value=$(openssl rand -hex 32)
  mask "$value"
  set_secret CRON_SECRET "$value"
  vault_put cron_secret "$value"
fi
vault_put project_url "$URL"

step auth 'The auth settings were refused. Report the lines above to the developers.'
redirects="igskool://auth/callback"
[ -n "$PANEL_URL" ] && redirects="$PANEL_URL/auth/confirm,$PANEL_URL/**,$redirects"
settings=$(jq -n --arg site "${PANEL_URL:-$URL}" --arg allow "$redirects" \
  '{site_url: $site, uri_allow_list: $allow, mailer_otp_exp: 600, password_min_length: 10,
    refresh_token_rotation_enabled: true, security_update_password_require_reauthentication: true,
    mfa_totp_enroll_enabled: false, mfa_totp_verify_enabled: false,
    mfa_phone_enroll_enabled: false, mfa_phone_verify_enabled: false}')
api PATCH "/projects/$REF/config/auth" "$settings" >/dev/null
# Free projects made since June 2026 keep Supabase's own email templates until custom SMTP is
# set up (Resend, SETUP.md): then this is refused, and the rest goes on without it.
template() { jq -Rs . <"supabase/templates/$1.html"; }
templates=$(jq -n --argjson confirmation "$(template confirmation)" \
  --argjson recovery "$(template recovery)" --argjson invite "$(template invite)" \
  '{mailer_templates_confirmation_content: $confirmation,
    mailer_templates_recovery_content: $recovery, mailer_templates_invite_content: $invite}')
TEMPLATES='set'
if ! api PATCH "/projects/$REF/config/auth" "$templates" >/dev/null; then
  TEMPLATES=refused
  echo "test-env.auth templates_refused (Supabase's default emails stay; see docs/TEST_ENVIRONMENT.md)"
fi

step content 'The demo lessons could not be loaded. Report the lines above to the developers.'
if [ "$(sql 'select count(*)::int as n from public.subjects' | jq -r '.[0].n')" = 0 ]; then
  # The demo content of seed.sql only: its demo users have a published password.
  content=$(sed -n '/^-- Content /,/^-- A class with/p' supabase/seed.sql | sed '$d')
  [ -n "$content" ] || fail 'The content part of supabase/seed.sql was not found. Report it to the developers.'
  sql "$content" >/dev/null
fi

if [ -n "$ADMIN_EMAIL" ]; then
  step admin 'The admin account could not be set up. Check admin_email and run the workflow again.'
  keys=$(api GET "/projects/$REF/api-keys?reveal=true")
  # The legacy service_role key goes in both headers; a new secret key only as apikey.
  key=$(jq -r '[.[] | select(.name == "service_role")][0].api_key // empty' <<<"$keys")
  bearer=yes
  if [ -z "$key" ]; then
    key=$(jq -r '[.[] | select(.type == "secret")][0].api_key // empty' <<<"$keys")
    bearer=
  fi
  [ -n "$key" ] || fail 'The project has no service_role or secret API key. Supabase dashboard, Project Settings, API Keys: create a secret key, then run the workflow again.'
  mask "$key"
  auth() { # method path body: the project's Auth admin API; prints the body
    if [ -n "$DRY_RUN" ]; then
      echo "dry-run: $1 $URL/auth/v1$2" >&2
      echo '{"id": "dry run id"}'
      return 0
    fi
    local headers=(-H "apikey: $key" -H 'Content-Type: application/json')
    [ -n "$bearer" ] && headers+=(-H "Authorization: Bearer $key")
    curl -sS -X "$1" "$URL/auth/v1$2" "${headers[@]}" --data "$3"
  }
  email=$(jq -rn --arg e "$ADMIN_EMAIL" '$e | ascii_downcase')
  id=$(sql "select id as n from auth.users where lower(email) = '${email//\'/\'\'}'" | jq -r '.[0].n // empty')
  [ "$id" != 0 ] || id=
  if [ -z "$id" ]; then
    [ "$TEMPLATES" = set ] || fail 'No account with admin_email yet, and the invitation email would carry a link the panel cannot open (default template). Create the account first: Supabase dashboard, Authentication, Users, Add user, Create new user, your email, a password, Auto Confirm User on. Then run the workflow again.'
    id=$(auth POST /invite "$(jq -n --arg e "$email" '{email: $e}')" | jq -r '.id // empty')
    [ -n "$id" ] || fail 'Supabase did not send the invitation (its built-in email sends only to members of your Supabase organisation, about two an hour). Create the account in the dashboard instead (Authentication, Users, Add user, Create new user, Auto Confirm User on), then run the workflow again.'
    echo "test-env.admin invited"
  fi
  run_auth() { if [ -n "$DRY_RUN" ]; then auth "$@" >/dev/null; else auth "$@" | jq -e '.id' >/dev/null; fi; }
  run_auth PUT "/admin/users/$id" '{"app_metadata": {"role": "admin", "display_name": "Admin"}}'
  sql "select role as n from public.profiles where id = '$id'" | jq -r '"test-env.admin role " + ((.[0].n // "none") | tostring)'
fi
echo "test-env.done $URL"
