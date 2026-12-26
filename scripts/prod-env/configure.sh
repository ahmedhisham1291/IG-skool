#!/usr/bin/env bash
# Puts this repository on the hosted PRODUCTION project (docs/PRODUCTION_ENVIRONMENT.md,
# docs/adr/0060). Run by .github/workflows/production-environment.yml in the GitHub environment
# "production". Safe to run again: each step checks first and keeps what is already there.
#
# Needs: CONFIRM=production, PANEL_URL (the production web panel address),
# SUPABASE_ACCESS_TOKEN (from the environment secret SUPABASE_PRODUCTION_ACCESS_TOKEN), the
# supabase CLI, node, jq, curl, openssl. Optional: PROJECT_REF (default: the project named
# ig-skool-production), TEST_PROJECT_REF (refused as a target), ADMIN_EMAIL, and the keys of
# the outside services (RESEND_API_KEY with EMAIL_FROM, TURNSTILE_SECRET_KEY, SENTRY_DSN, the
# five MUX_*, the three TWILIO_* with WHATSAPP_COUNTRY_CODES, EXPO_ACCESS_TOKEN): each one given
# is set on the project; a missing one leaves its feature off (or as set in the dashboard).
# DEPLOY_COMMIT (default HEAD) and GH_TOKEN serve the check that the server runs nothing newer.
# Unlike the test script it loads no demo lessons and no demo users, and every setting the test
# project relaxes is at its strict value here.
# DRY_RUN=1 prints every call instead of making it and needs no token (CI runs it).
set -Eeuo pipefail
cd "$(dirname "$0")/../.."

LOG=prod-env
TITLE='Production environment'
PROJECT_NAME=ig-skool-production
REF_VARIABLE=SUPABASE_PRODUCTION_PROJECT_REF
TOKEN_SECRET=SUPABASE_PRODUCTION_ACCESS_TOKEN
PANEL_URL="${PANEL_URL:-}"
PANEL_URL="${PANEL_URL%/}"
ADMIN_EMAIL="${ADMIN_EMAIL:-}"
PASSWORD_HOOK=pg-functions://postgres/public/hook_password_verification_attempt
# shellcheck source=scripts/lib/hosted.sh
. scripts/lib/hosted.sh
opt() { printf '%s' "${!1:-}"; }
MISSING=()

step check 'A value is missing: read the line above.'
[ "${CONFIRM:-}" = production ] || fail 'Type the word production in the "confirm" box to run this workflow.'
need_tools
[ -n "$PANEL_URL" ] || fail 'panel_url is required for production: the web panel address, like https://ig-skool.vercel.app.'
check_panel_url
check_admin_email
if [ -n "$(opt RESEND_API_KEY)" ] && [ -z "$(opt EMAIL_FROM)" ]; then
  fail 'RESEND_API_KEY is set but EMAIL_FROM is not. Add EMAIL_FROM to the production environment, like IG-Skool <no-reply@ig-skool.com>.'
fi
FROM_ADDRESS=$(sed -E 's/.*<([^>]+)>.*/\1/' <<<"$(opt EMAIL_FROM)")
FROM_NAME=$(sed -nE 's/^ *"?([^"<]+[^ "<])"? *<.*/\1/p' <<<"$(opt EMAIL_FROM)")
if [ -n "$(opt EMAIL_FROM)" ] && ! [[ "$FROM_ADDRESS" =~ ^[^@[:space:]]+@[^@[:space:]]+\.[a-z]+$ ]]; then
  fail 'EMAIL_FROM is not an email address. Use the form IG-Skool <no-reply@ig-skool.com>.'
fi

step project 'Check that the project exists and is active in the Supabase dashboard.'
find_project
# Never the test project: by name, by the test variable, or by what the project says it is.
if [ "$PROJECT_TRUE_NAME" = ig-skool-test ] || [ "$REF" = "${TEST_PROJECT_REF:-}" ]; then
  fail 'This is the test project. Create a separate project named ig-skool-production and point SUPABASE_PRODUCTION_PROJECT_REF at it (or delete that variable).'
fi
mark=$(environment_mark)
[ "$mark" != test ] || fail 'This project is marked as a test project. Use a new, empty project for production.'
if [ "$mark" != production ] && [ "$(sql "select count(*)::int as n from auth.users where email like '%@example.com'" | jq -r '.[0].n')" != 0 ]; then
  fail 'This project holds the demo users of the test data. Use a new, empty project for production.'
fi
# Never older server code over newer (docs/adr/0075).
SERVER_TARGET=production WORKFLOW='Production environment'
refuse_older_server_code

push_schema

step settings 'The app settings could not be written. Run the workflow again.'
# The mark keeps the test workflows away from this project; free_period stays as an admin set it.
sql "insert into public.app_settings (key, value) values ('deployment.environment', '\"production\"')
       on conflict (key) do nothing;
     insert into public.app_settings (key, value, is_public) values ('free_period', 'true', true)
       on conflict (key) do nothing" >/dev/null

generated_secrets

step services 'The keys of the outside services could not be set. Run the workflow again.'
pairs=(SENTRY_ENVIRONMENT production MUX_UPLOAD_CORS_ORIGIN "$PANEL_URL")
for name in RESEND_API_KEY EMAIL_FROM TURNSTILE_SECRET_KEY SENTRY_DSN EXPO_ACCESS_TOKEN \
  MUX_TOKEN_ID MUX_TOKEN_SECRET MUX_SIGNING_KEY_ID MUX_SIGNING_PRIVATE_KEY MUX_WEBHOOK_SECRET \
  TWILIO_ACCOUNT_SID TWILIO_AUTH_TOKEN TWILIO_VERIFY_SERVICE_SID WHATSAPP_COUNTRY_CODES; do
  value=$(opt "$name")
  [ -n "$value" ] || continue
  mask "$value"
  pairs+=("$name" "$value")
done
set_secrets "${pairs[@]}"
have=$(project_secrets)
# The local stack's fixed WhatsApp code never belongs on a hosted project.
if grep -qx WHATSAPP_MOCK_CODE <<<"$have"; then
  api DELETE "/projects/$REF/secrets" '["WHATSAPP_MOCK_CODE"]' >/dev/null
  echo "prod-env.services removed WHATSAPP_MOCK_CODE"
fi

step auth 'The auth settings were refused. Report the lines above to the developers.'
# Strict values (docs/PRODUCTION_ENVIRONMENT.md, "Test and production"): exact redirect
# addresses, email confirmation required, no anonymous users, Supabase MFA off (our own second
# step), IP forwarding for kid sign-in, one email a minute per address. Token refreshes: 1800 per
# 5 minutes per address (Supabase's default is 150 with bursts of 30), so a large school behind one
# address can open the app at the start of a lesson (docs/SETUP.md, "Auth limits"; docs/adr/0077).
# Email codes: 6 digits, the only length the apps accept; a hosted project may start with 8.
# Apple and Google sign-in are on only when SIGN_IN_PROVIDERS names them ("apple,google"), as in the
# phone app (EXPO_PUBLIC_SIGN_IN_PROVIDERS); their keys stay in the dashboard (docs/adr/0125).
providers=",$(opt SIGN_IN_PROVIDERS | tr -d '[:space:]'),"
settings=$(jq -n --arg providers "$providers" --arg site "$PANEL_URL" --arg allow "$PANEL_URL/auth/confirm,igskool://auth/callback" \
  '{site_url: $site, uri_allow_list: $allow, mailer_autoconfirm: false, mailer_otp_exp: 600,
    mailer_otp_length: 6,
    mailer_secure_email_change_enabled: true, smtp_max_frequency: 60,
    password_min_length: 10, password_required_characters: "",
    refresh_token_rotation_enabled: true, security_update_password_require_reauthentication: true,
    security_update_password_require_current_password: true,
    external_apple_enabled: ($providers | contains(",apple,")),
    external_google_enabled: ($providers | contains(",google,")),
    external_anonymous_users_enabled: false, security_manual_linking_enabled: false,
    security_sb_forwarded_for_enabled: true,
    mfa_totp_enroll_enabled: false, mfa_totp_verify_enabled: false,
    mfa_phone_enroll_enabled: false, mfa_phone_verify_enabled: false,
    rate_limit_token_refresh: 1800}')
saved=$(api PATCH "/projects/$REF/config/auth" "$settings")
echo "prod-env.auth email_code_length $(jq -r '.mailer_otp_length // "unknown"' <<<"$saved")"

# Parents confirm their email with a code: without custom SMTP, Supabase's own email reaches only
# the members of the Supabase organisation, so a real parent cannot sign up by email.
# 500 emails an hour for the whole project: 12,000 a day, about 8 a minute, far under Resend's 10
# requests a second. It leaves room for a busy launch day, and a flood of sign-ups cannot use up a
# 50,000-email month in less than four days. Resend's free plan stops at 100 a day (docs/SETUP.md).
if [ -n "$(opt RESEND_API_KEY)" ]; then
  smtp=$(jq -n --arg pass "$RESEND_API_KEY" --arg from "$FROM_ADDRESS" --arg name "${FROM_NAME:-IG-Skool}" \
    '{smtp_host: "smtp.resend.com", smtp_port: "465", smtp_user: "resend", smtp_pass: $pass,
      smtp_admin_email: $from, smtp_sender_name: $name, rate_limit_email_sent: 500}')
  api PATCH "/projects/$REF/config/auth" "$smtp" >/dev/null
else
  MISSING+=('Email (RESEND_API_KEY, EMAIL_FROM): parents cannot confirm an email sign-up or reset a password.')
fi
set_templates
[ "$TEMPLATES" = set ] || MISSING+=('Email templates: refused while Supabase sends the emails itself; set up Resend and run again.')

if [ -n "$(opt TURNSTILE_SECRET_KEY)" ]; then
  captcha=$(jq -n --arg s "$TURNSTILE_SECRET_KEY" \
    '{security_captcha_enabled: true, security_captcha_provider: "turnstile", security_captcha_secret: $s}')
  api PATCH "/projects/$REF/config/auth" "$captcha" >/dev/null
else
  MISSING+=('CAPTCHA (TURNSTILE_SECRET_KEY): sign-up, sign-in and code requests have no bot check.')
fi

# Paid-plan settings: leaked password protection is required in production (a paid plan);
# the password lock hook needs the Team plan and is only reported when refused.
if ! api PATCH "/projects/$REF/config/auth" '{"password_hibp_enabled": true}' >/dev/null; then
  LEAKED=refused
fi
hook=$(jq -n --arg uri "$PASSWORD_HOOK" \
  '{hook_password_verification_attempt_enabled: true, hook_password_verification_attempt_uri: $uri}')
if ! api PATCH "/projects/$REF/config/auth" "$hook" >/dev/null; then
  echo "prod-env.auth password_hook_refused (Team plan; Supabase's per-address limits and CAPTCHA stay)"
fi

[ -z "$ADMIN_EMAIL" ] || make_admin

step summary 'The summary could not be written.'
on() { local n; for n in "$@"; do grep -qx "$n" <<<"$have" || return 1; done; }
whatsapp=$(sql "select coalesce((select value #>> '{}' from public.app_settings where key = 'feature.whatsapp_codes'), 'false') as n" | jq -r '.[0].n | tostring')
on MUX_TOKEN_ID MUX_TOKEN_SECRET MUX_SIGNING_KEY_ID MUX_SIGNING_PRIVATE_KEY MUX_WEBHOOK_SECRET ||
  MISSING+=('Video (the five MUX_*): lessons wait as drafts; nothing plays.')
if ! on TWILIO_ACCOUNT_SID TWILIO_AUTH_TOKEN TWILIO_VERIFY_SERVICE_SID || [ "$whatsapp" != true ]; then
  MISSING+=('WhatsApp codes (TWILIO_* and the feature.whatsapp_codes switch): adults use the authenticator app.')
fi
on SENTRY_DSN || MISSING+=('Sentry (SENTRY_DSN): server errors go to the Supabase logs only.')
on EXPO_ACCESS_TOKEN || MISSING+=('Push (EXPO_ACCESS_TOKEN): notifications stay in the in-app inbox.')
if grep -qx REVIEW_ACCOUNT_EMAIL <<<"$have" || grep -qx REVIEW_ACCOUNT_CODE <<<"$have"; then
  MISSING+=('The store review switch is ON (REVIEW_ACCOUNT_*): unset it as soon as the stores approve.')
fi
{
  echo "### Production environment"
  echo "Project \`$REF\`, panel $PANEL_URL. Off or open:"
  for line in "${MISSING[@]}"; do echo "- $line"; done
  [ "${LEAKED:-}" != refused ] || echo "- Leaked password protection was REFUSED: the project needs a paid plan."
} | tee -a "${GITHUB_STEP_SUMMARY:-/dev/null}"
[ "${LEAKED:-}" != refused ] || { STEP=auth; fail 'Leaked password protection was refused: production needs a paid Supabase plan (Pro or above). Upgrade the organisation of ig-skool-production, then run the workflow again; everything else is done.'; }
echo "prod-env.done $URL"
