#!/usr/bin/env bash
# Puts this repository on the hosted test project (docs/TEST_ENVIRONMENT.md).
# Run by .github/workflows/test-environment.yml. Safe to run again: each step checks first.
#
# Needs: SUPABASE_ACCESS_TOKEN (the owner's personal access token), the supabase CLI, jq, curl.
# Optional: PROJECT_REF (default: the project named ig-skool-test), PANEL_URL (the web panel
# address), ADMIN_EMAIL (gets an invitation and the admin role).
set -euo pipefail

: "${SUPABASE_ACCESS_TOKEN:?add the SUPABASE_ACCESS_TOKEN repository secret}"
API=https://api.supabase.com/v1
PROJECT_NAME=ig-skool-test
# Without a database password the CLI signs in with a temporary role made through the token.
[ -n "${SUPABASE_DB_PASSWORD:-}" ] || unset SUPABASE_DB_PASSWORD
PANEL_URL="${PANEL_URL%/}"

mask() { [ -n "${GITHUB_ACTIONS:-}" ] && echo "::add-mask::$1"; return 0; }
api() { # method path [json body]
  local data=()
  [ -n "${3:-}" ] && data=(--data "$3")
  curl -sS --fail-with-body -X "$1" "$API$2" \
    -H "Authorization: Bearer $SUPABASE_ACCESS_TOKEN" -H 'Content-Type: application/json' "${data[@]}"
}
sql() { api POST "/projects/$REF/database/query" "$(jq -n --arg q "$1" '{query: $q}')"; }

REF="${PROJECT_REF:-}"
if [ -z "$REF" ]; then
  REF=$(api GET /projects | jq -r --arg n "$PROJECT_NAME" '[.[] | select(.name == $n)][0] | (.ref // .id // empty)')
fi
[ -n "$REF" ] || { echo "No project named $PROJECT_NAME"; exit 1; }
URL="https://$REF.supabase.co"
echo "test-env.project $REF"

echo "test-env.migrations"
supabase link --project-ref "$REF"
supabase db push --linked --yes

echo "test-env.functions"
if [ -f tooling/functions-deploy/sync.mjs ]; then
  node tooling/functions-deploy/sync.mjs
else
  cp -r packages/shared/src supabase/functions/_vendor_shared
  sed -i 's#"../../packages/shared/src/index.ts"#"./_vendor_shared/index.ts"#' supabase/functions/deno.json
fi
names=()
for dir in supabase/functions/*/; do
  name=$(basename "$dir")
  [[ "$name" == _* ]] && continue
  [ -f "$dir/index.ts" ] && names+=("$name")
done
supabase functions deploy "${names[@]}" --project-ref "$REF" --use-api

echo "test-env.secrets"
have=$(supabase secrets list --project-ref "$REF" -o json | jq -r '.[].name')
if ! grep -qx SECOND_STEP_KEY <<<"$have"; then
  value=$(openssl rand -base64 32); mask "$value"
  supabase secrets set --project-ref "$REF" "SECOND_STEP_KEY=$value" >/dev/null
fi
vault_has() { sql "select count(*)::int as n from vault.secrets where name = '$1'" | jq -r '.[0].n'; }
vault_put() { # name value (hex or URL only: no quotes)
  sql "do \$\$ declare i uuid; begin
    select id into i from vault.secrets where name = '$1';
    if i is null then perform vault.create_secret('$2', '$1'); else perform vault.update_secret(i, '$2'); end if;
  end \$\$;" >/dev/null
}
if ! grep -qx CRON_SECRET <<<"$have" || [ "$(vault_has cron_secret)" = 0 ]; then
  value=$(openssl rand -hex 32); mask "$value"
  supabase secrets set --project-ref "$REF" "CRON_SECRET=$value" >/dev/null
  vault_put cron_secret "$value"
fi
vault_put project_url "$URL"

echo "test-env.auth"
template() { jq -Rs . <"supabase/templates/$1.html"; }
redirects="igskool://auth/callback"
[ -n "${PANEL_URL:-}" ] && redirects="$PANEL_URL/auth/confirm,$PANEL_URL/**,$redirects"
body=$(jq -n \
  --arg site "${PANEL_URL:-$URL}" --arg allow "$redirects" \
  --argjson confirmation "$(template confirmation)" --argjson recovery "$(template recovery)" \
  --argjson invite "$(template invite)" \
  '{site_url: $site, uri_allow_list: $allow, mailer_otp_exp: 600, password_min_length: 10,
    refresh_token_rotation_enabled: true, security_update_password_require_reauthentication: true,
    mfa_totp_enroll_enabled: false, mfa_totp_verify_enabled: false,
    mfa_phone_enroll_enabled: false, mfa_phone_verify_enabled: false,
    mailer_templates_confirmation_content: $confirmation,
    mailer_templates_recovery_content: $recovery, mailer_templates_invite_content: $invite}')
api PATCH "/projects/$REF/config/auth" "$body" >/dev/null

echo "test-env.content"
if [ "$(sql 'select count(*)::int as n from public.subjects' | jq -r '.[0].n')" = 0 ]; then
  # The demo content of seed.sql only: its demo users have a published password.
  content=$(sed -n '/^-- Content /,/^-- A class with/p' supabase/seed.sql | sed '$d')
  sql "$content" >/dev/null
fi

if [ -n "${ADMIN_EMAIL:-}" ]; then
  echo "test-env.admin"
  key=$(api GET "/projects/$REF/api-keys?reveal=true" | jq -r '.[] | select(.name == "service_role") | .api_key')
  mask "$key"
  auth() {
    curl -sS -X "$1" "$URL/auth/v1$2" -H "apikey: $key" -H "Authorization: Bearer $key" \
      -H 'Content-Type: application/json' --data "$3"
  }
  email=$(jq -rn --arg e "$ADMIN_EMAIL" '$e | ascii_downcase')
  id=$(sql "select id from auth.users where lower(email) = '$(sed "s/'/''/g" <<<"$email")'" | jq -r '.[0].id // empty')
  if [ -z "$id" ]; then
    id=$(auth POST /invite "$(jq -n --arg e "$email" '{email: $e}')" | jq -r '.id // empty')
    [ -n "$id" ] || { echo "test-env.admin invite_failed"; exit 1; }
    echo "test-env.admin invited"
  fi
  auth PUT "/admin/users/$id" '{"app_metadata": {"role": "admin", "display_name": "Admin"}}' >/dev/null
  sql "select role from public.profiles where id = '$id'" | jq -r '"test-env.admin role " + (.[0].role // "none")'
fi
echo "test-env.done $URL"
