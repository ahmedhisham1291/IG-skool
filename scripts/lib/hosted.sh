# Shared by the scripts that put this repository on a hosted Supabase project (test and
# production, docs/TEST_ENVIRONMENT.md, docs/PRODUCTION_ENVIRONMENT.md, docs/adr/0060). Sourced,
# never run. The caller sets, before sourcing:
#   LOG           the prefix of every log line, like test-env
#   TITLE         the title of a failure annotation, like "Test environment"
#   PROJECT_NAME  the project's expected name, like ig-skool-test
#   REF_VARIABLE  the GitHub variable that may name the project, like SUPABASE_TEST_PROJECT_REF
#   TOKEN_SECRET  the GitHub secret that holds the access token, like SUPABASE_ACCESS_TOKEN
# and gets: fail, step, mask, run, api, sql, find_project (REF, URL), environment_mark,
# refuse_older_server_code, push_schema, generated_secrets, set_templates (TEMPLATES), service_key, make_admin.
# shellcheck shell=bash

API=https://api.supabase.com/v1
DRY_RUN="${DRY_RUN:+1}"
export SUPABASE_TELEMETRY_DISABLED=1
[ -n "${SUPABASE_DB_PASSWORD:-}" ] || unset SUPABASE_DB_PASSWORD
STEP=start
HINT=''

# Every failure ends with one plain sentence saying what to do.
fail() {
  if [ -n "${GITHUB_ACTIONS:-}" ]; then echo "::error title=$TITLE ($STEP)::$1"; else echo "$LOG.error $STEP: $1"; fi
  exit 1
}
on_error() { [ "$BASH_SUBSHELL" -eq 0 ] && fail "this step stopped. $HINT"; return 0; }
trap on_error ERR
step() { STEP=$1; HINT=$2; echo "$LOG.$1"; }
mask() { [ -n "${GITHUB_ACTIONS:-}" ] && [ -n "$1" ] && echo "::add-mask::$1"; return 0; }
run() { # a command that changes the project
  if [ -n "$DRY_RUN" ]; then echo "dry-run: $*"; else "$@"; fi
}

# Answers of the dry run: enough for every branch to print what it would do.
dry_answer() {
  case "$1" in
    'GET /projects') echo "[{\"name\": \"$PROJECT_NAME\", \"ref\": \"dryrunprojectrefabcd\"}]" ;;
    'GET /projects/'*/api-keys*) echo '[{"name": "service_role", "api_key": "dry run key"}]' ;;
    'GET /projects/'*/secrets) echo '[{"name": "WHATSAPP_MOCK_CODE"}]' ;;
    'GET /projects/'*) echo "{\"status\": \"ACTIVE_HEALTHY\", \"name\": \"$PROJECT_NAME\"}" ;;
    'POST /projects/'*/database/query) dry_sql "$(jq -r '.query' <<<"$2")" ;;
    *) echo '{}' ;;
  esac
}

# The dry run's database (tests): DRY_PROJECT=empty is a new project, where a query on a table
# of public fails (as Supabase answers) until the migrations ran; DRY_MARK is the project's mark,
# DRY_DEMO_USERS the number of demo users, DRY_APPLIED the rows of its applied migrations.
dry_sql() {
  local fresh=''
  [ "${DRY_PROJECT:-}" != empty ] || [ -n "${DRY_MIGRATED:-}" ] || fresh=1
  if [ -n "$fresh" ] && grep -qE '(from|into|update|join) public\.' <<<"$1"; then
    echo "$LOG.api /database/query http_400: ERROR: 42P01: relation does not exist (dry run)" >&2
    return 1
  fi
  case "$1" in
    *to_regclass*) if [ -n "$fresh" ]; then echo '[{"n": false}]'; else echo '[{"n": true}]'; fi ;;
    *schema_migrations*) echo "${DRY_APPLIED:-[]}" ;;
    *deployment.environment*) jq -cn --arg m "${DRY_MARK:-none}" '[{n: $m}]' ;;
    *@example.com*) echo "[{\"n\": ${DRY_DEMO_USERS:-0}}]" ;;
    *) echo '[{"n": 0}]' ;;
  esac
}

# The dry run shows what a settings or secrets call would send, with every value that could be
# secret replaced, so CI can check the settings (scripts/prod-env/configure.test.sh).
dry_body() {
  case "$2" in
    */config/auth) jq -c 'with_entries(if (.key | test("(secret|pass|content)$")) then .value = "(hidden)" else . end)' <<<"$3" ;;
    */secrets) jq -c 'if type == "array" then map(if type == "object" then .name else . end) else . end' <<<"$3" ;;
    *) return 0 ;;
  esac | sed 's/^/dry-run body: /' >&2
}

# The auth settings both hosted projects share, matching supabase/config.jsonc. Each value is named
# even where it is Supabase's default today: a default is not a decision (docs/adr/0123).
# - Email sign-up on and confirmed by a code. People type our own 6-digit codes (email-code,
#   docs/adr/0136), which lock after 3 wrong ones; Auth's codes are checked for anyone with the
#   public key and never lock, so they have 10 digits, the most Auth allows, and no email carries
#   them (set_templates). Both addresses asked on an email change, one email a minute.
# - Phone provider off and phones never confirmed by themselves: with sms_autoconfirm on, a sign-up
#   with a registered email answers "User already registered", which tells that it exists.
# - Passwords of 8 characters at least. The capital letter and the special character of the policy
#   cannot be set here: every value of password_required_characters with a capital letter also
#   forces a digit, which the owner's policy does not (docs/adr/0123).
# - No anonymous users, no manual linking, Supabase MFA off (our own second step).
# - Token refreshes: 1800 per 5 minutes per address (Supabase's default is 150 with bursts of 30),
#   for a large school behind one address (docs/SETUP.md, "Auth limits"; docs/adr/0077).
# - Checks of Auth's own codes: 30 per 5 minutes per address, the only brake on guessing them
#   (docs/adr/0136). Kid sign-ins count too, each under the kid's own address: production forwards
#   it (security_sb_forwarded_for_enabled, docs/SETUP.md).
AUTH_SETTINGS='{
  "disable_signup": false, "external_email_enabled": true, "mailer_autoconfirm": false,
  "mailer_otp_exp": 600, "mailer_otp_length": 10, "mailer_secure_email_change_enabled": true,
  "smtp_max_frequency": 60,
  "external_phone_enabled": false, "sms_autoconfirm": false,
  "external_anonymous_users_enabled": false, "security_manual_linking_enabled": false,
  "password_min_length": 8, "password_required_characters": "",
  "security_update_password_require_current_password": true,
  "security_update_password_require_reauthentication": true,
  "refresh_token_rotation_enabled": true, "rate_limit_token_refresh": 1800,
  "rate_limit_verify": 30,
  "mfa_totp_enroll_enabled": false, "mfa_totp_verify_enabled": false,
  "mfa_phone_enroll_enabled": false, "mfa_phone_verify_enabled": false}'

# Sends AUTH_SETTINGS with the project's own ($1, a JSON object) and prints one line with the
# settings that were different before, so a run says what it corrected. Values are not secret.
set_auth_settings() {
  local before after wanted
  wanted=$(jq -n --argjson common "$AUTH_SETTINGS" --argjson own "$1" '$common + $own')
  before=$(api GET "/projects/$REF/config/auth")
  after=$(api PATCH "/projects/$REF/config/auth" "$wanted")
  jq -rn --argjson common "$AUTH_SETTINGS" --argjson before "${before:-null}" --arg log "$LOG" \
    '[$common | keys[] | select(($before // {})[.] != $common[.]) | "\(.)=\(($before // {})[.])"]
     | "\($log).auth settings_corrected (value before): \(if length == 0 then "none" else join(" ") end)"'
  echo "$LOG.auth email_code_length $(jq -r '.mailer_otp_length // "unknown"' <<<"${after:-null}")"
}

api() { # method path [json body]: the Management API with the access token; prints the body
  if [ -n "$DRY_RUN" ]; then
    echo "dry-run: $1 $API${2%%\?*}" >&2
    [ -z "${3:-}" ] || dry_body "$1" "$2" "$3"
    dry_answer "$1 $2" "${3:-}"
    return
  fi
  local data=() out code
  [ -n "${3:-}" ] && data=(--data "$3")
  out=$(mktemp)
  code=$(curl -sS -o "$out" -w '%{http_code}' -X "$1" "$API$2" \
    -H "Authorization: Bearer $SUPABASE_ACCESS_TOKEN" -H 'Content-Type: application/json' \
    "${data[@]}") || code=000
  if [ "$code" -lt 200 ] || [ "$code" -ge 300 ]; then
    echo "$LOG.api ${2%%\?*} http_$code: $(jq -r '.message // .error // empty' "$out" 2>/dev/null | head -c 300)" >&2
    rm -f "$out"
    case "$code" in
      401 | 403) fail "Supabase refused the access token. Make a new token (Supabase dashboard, your avatar, Access Tokens) and replace the GitHub secret $TOKEN_SECRET." ;;
      000) fail 'api.supabase.com could not be reached. Run the workflow again in a few minutes.' ;;
    esac
    return 1
  fi
  cat "$out"
  rm -f "$out"
}
sql() { api POST "/projects/$REF/database/query" "$(jq -n --arg q "$1" '{query: $q}')"; }

need_tools() {
  for tool in curl jq openssl node supabase; do
    command -v "$tool" >/dev/null || [ "$tool:$DRY_RUN" = "supabase:1" ] || fail "$tool is not installed on the runner. The workflow must install it before this script."
  done
  if [ -z "$DRY_RUN" ] && [ -z "${SUPABASE_ACCESS_TOKEN:-}" ]; then
    fail "The GitHub secret $TOKEN_SECRET is missing. Supabase dashboard, your avatar, Access Tokens, Generate new token; then add it on GitHub as $TOKEN_SECRET."
  fi
}

check_panel_url() {
  if [ -n "$PANEL_URL" ] && ! [[ "$PANEL_URL" =~ ^https://[A-Za-z0-9.-]+$ ]]; then
    fail 'panel_url must be the panel address alone, like https://ig-skool.vercel.app. Run the workflow again with that form.'
  fi
}

check_admin_email() {
  if [ -n "$ADMIN_EMAIL" ] && ! [[ "$ADMIN_EMAIL" =~ ^[^@[:space:]\'\"]+@[^@[:space:]\'\"]+\.[^@[:space:]\'\"]+$ ]]; then
    fail 'admin_email is not an email address. Run the workflow again with your sign-in email.'
  fi
}

# REF and URL of the project: PROJECT_REF, or the project named PROJECT_NAME. Prints the name
# the project really has (PROJECT_TRUE_NAME) so callers can refuse the wrong one.
find_project() {
  REF="${PROJECT_REF:-}"
  if [ -z "$REF" ]; then
    REF=$(api GET /projects | jq -r --arg n "$PROJECT_NAME" '[.[] | select(.name == $n)][0] | (.ref // .id // empty)')
    [ -n "$REF" ] || fail "No project named $PROJECT_NAME is visible to the access token. Create it in the Supabase dashboard with that name, or set the GitHub variable $REF_VARIABLE to the project's reference id (Project Settings, General)."
  fi
  [[ "$REF" =~ ^[a-z]{20}$ ]] || fail "The GitHub variable $REF_VARIABLE is not a project reference id (20 lower-case letters, Project Settings, General). Correct it or delete it."
  local project status
  project=$(api GET "/projects/$REF")
  status=$(jq -r '.status // empty' <<<"$project")
  # shellcheck disable=SC2034 # read by the scripts that source this file
  PROJECT_TRUE_NAME=$(jq -r '.name // empty' <<<"$project")
  case "$status" in
    ACTIVE_HEALTHY) ;;
    INACTIVE | PAUSED*) fail 'The project is paused. Supabase dashboard, the project, Restore project; wait until it is active, then run the workflow again.' ;;
    *) fail "The project is not ready (status ${status:-unknown}). Wait until the dashboard shows it as active, then run the workflow again." ;;
  esac
  URL="https://$REF.supabase.co"
  echo "$LOG.project $REF"
}

# environment_mark: production, test or none (scripts/lib/marker.sh).
# shellcheck source=scripts/lib/marker.sh
. scripts/lib/marker.sh

# A deploy never puts older server code back (docs/adr/0075): it is refused when the server's
# last real deploy already holds server code that this commit (DEPLOY_COMMIT) lacks, as after a
# re-run of an old run. A commit older than main's head but newer than what is deployed goes on.
# SERVER_TARGET is test or production, WORKFLOW the workflow to run instead. When GitHub cannot be
# read, test warns and deploys; production (a run by hand, with someone to start it again)
# refuses. DRY_SERVER_STATE=superseded|unreadable stands in for GitHub in the dry run (tests).
refuse_older_server_code() {
  step older 'GitHub could not be read. Run the workflow again in a few minutes.'
  local commit="${DEPLOY_COMMIT:-$(git rev-parse HEAD)}" code=0
  if [ -n "$DRY_RUN" ]; then
    echo "dry-run: server-check deployable $SERVER_TARGET $commit"
    case "${DRY_SERVER_STATE:-}" in superseded) code=1 ;; unreadable) code=2 ;; esac
  else
    HEAD_SHA="$commit" REPORT=quiet node scripts/app-update/server-check.mjs deployable "$SERVER_TARGET" || code=$?
  fi
  case "$code:$SERVER_TARGET" in
    0:*) ;;
    1:*) fail "The $SERVER_TARGET server already runs newer server code than commit ${commit:0:7}, so nothing was changed (a re-run of an old run does this). To update the server, start a new run: Actions, \"$WORKFLOW\", Run workflow, branch main." ;;
    *:test)
      local text='GitHub could not be read, so this deploy could not check that the server runs nothing newer; it deploys anyway.'
      if [ -n "${GITHUB_ACTIONS:-}" ]; then echo "::warning title=$TITLE ($STEP)::$text"; else echo "$LOG.warning $STEP: $text"; fi
      ;;
    *) fail 'GitHub could not be read, so nothing was changed. Start the run again in a few minutes.' ;;
  esac
}

# Nothing is pushed when a new migration does not sort after the last one the project has applied, or
# when the project has applied one this checkout does not hold (docs/OPERATIONS.md, "Migration order").
check_migrations() {
  step 'migration order' 'Read the lines above: the migrations of this commit do not follow those of the project. Nothing was changed. Report it to the developers.'
  local table applied='[]'
  table=$(sql "select to_regclass('supabase_migrations.schema_migrations') is not null as n" | jq -r '.[0].n | tostring')
  case "$table" in
    true) applied=$(sql 'select version from supabase_migrations.schema_migrations order by version') ;;
    false) ;;
    *) fail 'The migrations the project has applied could not be read, so nothing was changed.' ;;
  esac
  APPLIED="$applied" node tooling/migration-order/deployable.mjs "${SERVER_TARGET:-test}"
}

push_schema() {
  check_migrations
  step migrations 'Read the lines above: a migration was refused by the project. Report it to the developers.'
  # --remote=<ref> finds the IPv4 pooler through the token (GitHub runners have no IPv6).
  # --yes: the CLI asks before changing a hosted project and cannot ask on a runner.
  run supabase db push --remote="$REF" --yes
  [ -z "$DRY_RUN" ] || DRY_MIGRATED=1

  # From here the database already runs the new migrations: until the functions deploy, the
  # project runs the new schema with the old functions, so the hint says to start a new run.
  step functions 'Read the lines above: a function did not deploy. The database is already updated, so start a new run of this workflow (branch main) soon; if it fails again, report it to the developers.'
  # pnpm functions:deploy: syncs packages/shared, refuses a stale copy, deploys every function
  # (verify_jwt per function from supabase/config.jsonc), bundled by Supabase without Docker.
  # Safe to repeat (it uploads every function again), so a passing error gets one more try.
  if ! deploy_functions; then
    echo "$LOG.functions retry"
    [ -n "$DRY_RUN" ] || sleep 30
    deploy_functions
    # Green, but someone should know the first try failed.
    local text="$LOG.functions_retried code=first_try_failed: the functions deployed on the second try."
    if [ -n "${GITHUB_ACTIONS:-}" ]; then echo "::warning title=$TITLE (functions)::$text"; else echo "$LOG.warning functions: $text"; fi
  fi
}
# DRY_FUNCTIONS_FAIL=once|always stands in for a failing function deploy in the dry run (tests).
deploy_functions() {
  if [ -n "$DRY_RUN" ] && [ -n "${DRY_FUNCTIONS_FAIL:-}" ]; then
    [ "$DRY_FUNCTIONS_FAIL" != once ] || DRY_FUNCTIONS_FAIL=''
    echo 'dry-run: the function deploy failed'
    return 1
  fi
  DRY_RUN="$DRY_RUN" node tooling/functions-deploy/deploy.mjs --remote="$REF" --use-api --yes
}

project_secrets() { api GET "/projects/$REF/secrets" | jq -r '.[].name'; }
set_secrets() { # name value [name value ...]: Edge Function secrets in one call
  local body='[]'
  while [ $# -ge 2 ]; do
    body=$(jq -c --arg n "$1" --arg v "$2" '. + [{name: $n, value: $v}]' <<<"$body")
    shift 2
  done
  api POST "/projects/$REF/secrets" "$body" >/dev/null
}
vault_has() { sql "select count(*)::int as n from vault.secrets where name = '$1'" | jq -r '.[0].n'; }
vault_put() { # name value (hex or URL only: no quotes)
  sql "do \$\$ declare i uuid; begin
    select id into i from vault.secrets where name = '$1';
    if i is null then perform vault.create_secret('$2', '$1'); else perform vault.update_secret(i, '$2'); end if;
  end \$\$;" >/dev/null
}

# SECOND_STEP_KEY and CRON_SECRET, made on the runner once (nobody sees them), and the project
# address in Vault for the scheduled jobs. Existing values are kept.
generated_secrets() {
  step secrets 'Function secrets or Vault could not be written. Run the workflow again.'
  local have value
  have=$(project_secrets)
  if ! grep -qx SECOND_STEP_KEY <<<"$have"; then
    value=$(openssl rand -base64 32)
    mask "$value"
    set_secrets SECOND_STEP_KEY "$value"
  fi
  if ! grep -qx CRON_SECRET <<<"$have" || [ "$(vault_has cron_secret)" = 0 ]; then
    value=$(openssl rand -hex 32)
    mask "$value"
    set_secrets CRON_SECRET "$value"
    vault_put cron_secret "$value"
  fi
  vault_put project_url "$URL"
}

# The email templates of supabase/templates/. Projects that still use Supabase's own email may
# refuse them: TEMPLATES is then "refused" and the rest goes on.
set_templates() {
  template() { jq -Rs . <"supabase/templates/$1.html"; }
  local templates
  # Only the invitation carries something to use. Auth sends the others only to a call that goes
  # around the apps (docs/adr/0136).
  templates=$(jq -n --argjson none "$(template no_code)" --argjson invite "$(template invite)" \
    '["confirmation", "recovery", "magic_link", "email_change", "reauthentication"]
     | map({"mailer_templates_\(.)_content": $none,
            "mailer_subjects_\(.)": "There is no code in this email"})
     | add + {mailer_templates_invite_content: $invite}')
  TEMPLATES='set'
  if ! api PATCH "/projects/$REF/config/auth" "$templates" >/dev/null; then
    TEMPLATES=refused
    echo "$LOG.auth templates_refused (Supabase's default emails stay)"
  fi
}

# KEY (and BEARER) of the project's service role, for the Auth and Storage admin APIs.
service_key() {
  local keys
  keys=$(api GET "/projects/$REF/api-keys?reveal=true")
  # The legacy service_role key goes in both headers; a new secret key only as apikey.
  KEY=$(jq -r '[.[] | select(.name == "service_role")][0].api_key // empty' <<<"$keys")
  BEARER=yes
  if [ -z "$KEY" ]; then
    KEY=$(jq -r '[.[] | select(.type == "secret")][0].api_key // empty' <<<"$keys")
    BEARER=
  fi
  [ -n "$KEY" ] || fail 'The project has no service_role or secret API key. Supabase dashboard, Project Settings, API Keys: create a secret key, then run the workflow again.'
  mask "$KEY"
}

# ADMIN_EMAIL gets the admin role; an account that does not exist yet is invited, but only when
# the invitation template was set (the default invitation link does not open the panel).
make_admin() {
  step admin 'The admin account could not be set up. Check admin_email and run the workflow again.'
  service_key
  auth() { # method path body: the project's Auth admin API; prints the body
    if [ -n "$DRY_RUN" ]; then
      echo "dry-run: $1 $URL/auth/v1$2" >&2
      echo '{"id": "dry run id"}'
      return 0
    fi
    local headers=(-H "apikey: $KEY" -H 'Content-Type: application/json')
    [ -n "$BEARER" ] && headers+=(-H "Authorization: Bearer $KEY")
    curl -sS -X "$1" "$URL/auth/v1$2" "${headers[@]}" --data "$3"
  }
  local email id
  email=$(jq -rn --arg e "$ADMIN_EMAIL" '$e | ascii_downcase')
  id=$(sql "select id as n from auth.users where lower(email) = '${email//\'/\'\'}'" | jq -r '.[0].n // empty')
  [ "$id" != 0 ] || id=
  if [ -z "$id" ]; then
    [ "$TEMPLATES" = set ] || fail 'No account with admin_email yet, and the invitation email would carry a link the panel cannot open (default template). Create the account first: Supabase dashboard, Authentication, Users, Add user, Create new user, your email, a password, Auto Confirm User on. Then run the workflow again.'
    id=$(auth POST /invite "$(jq -n --arg e "$email" '{email: $e}')" | jq -r '.id // empty')
    [ -n "$id" ] || fail 'Supabase did not send the invitation. Create the account in the dashboard instead (Authentication, Users, Add user, Create new user, Auto Confirm User on), then run the workflow again.'
    echo "$LOG.admin invited"
  fi
  run_auth() { if [ -n "$DRY_RUN" ]; then auth "$@" >/dev/null; else auth "$@" | jq -e '.id' >/dev/null; fi; }
  run_auth PUT "/admin/users/$id" '{"app_metadata": {"role": "admin", "display_name": "Admin"}}'
  sql "select role as n from public.profiles where id = '$id'" | jq -r "\"$LOG.admin role \" + ((.[0].n // \"none\") | tostring)"
}
