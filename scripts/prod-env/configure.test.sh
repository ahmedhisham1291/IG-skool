#!/usr/bin/env bash
# Checks of scripts/prod-env/configure.sh in its dry run (no account, no network): the guards
# that keep it off the test project and the strict settings it sends. Run by CI.
set -euo pipefail
cd "$(dirname "$0")/../.."
script=scripts/prod-env/configure.sh
failures=0

check() { # name expected-exit pattern -- env assignments...
  local name=$1 want=$2 pattern=$3 out code=0
  shift 4
  out=$(env -u GITHUB_ACTIONS DRY_RUN=1 "$@" bash "$script" 2>&1) || code=$?
  if { [ "$want" = ok ] && [ "$code" != 0 ]; } || { [ "$want" = fails ] && [ "$code" = 0 ]; } ||
    ! grep -zqE -- "$pattern" <<<"$out"; then
    echo "not ok - $name (exit $code)"
    tail -3 <<<"$out"
    failures=$((failures + 1))
  else
    echo "ok - $name"
  fi
}

panel=PANEL_URL=https://ig-skool.vercel.app
check 'refuses without the typed confirmation' fails 'Type the word production' -- "$panel"
check 'refuses a wrong confirmation' fails 'Type the word production' -- CONFIRM=yes "$panel"
check 'needs the panel address' fails 'panel_url is required' -- CONFIRM=production
check 'refuses a panel address with a path' fails 'panel_url must be' -- CONFIRM=production PANEL_URL=https://x.example.com/a
check 'refuses the test project' fails 'This is the test project' -- CONFIRM=production "$panel" \
  PROJECT_REF=abcdefghijklmnopqrst TEST_PROJECT_REF=abcdefghijklmnopqrst
check 'needs EMAIL_FROM with the Resend key' fails 'EMAIL_FROM is not' -- CONFIRM=production "$panel" \
  RESEND_API_KEY='a spaced phrase'
check 'refuses a sender without an address' fails 'EMAIL_FROM is not an email' -- CONFIRM=production "$panel" \
  RESEND_API_KEY='a spaced phrase' EMAIL_FROM='IG-Skool'

turnstile=TURNSTILE_SECRET_KEY='another spaced phrase'
check 'refuses without the Turnstile secret' fails 'prod-env\.turnstile_secret_missing.*TURNSTILE_SECRET_KEY is missing' -- \
  CONFIRM=production "$panel"
all=(CONFIRM=production "$panel" RESEND_API_KEY='a spaced phrase' EMAIL_FROM='IG-Skool <no-reply@ig-skool.com>'
  "$turnstile")
check 'exact redirect addresses, no wildcard' ok '"uri_allow_list":"https://ig-skool.vercel.app/auth/confirm,igskool://auth/callback"' -- "${all[@]}"
check 'email confirmation required' ok '"mailer_autoconfirm":false' -- "${all[@]}"
check 'the codes of Auth itself, which nobody is sent, have 10 digits' ok '"mailer_otp_exp":600,"mailer_otp_length":10,' -- "${all[@]}"
check 'the emails of Auth itself say that they hold no code' ok '"mailer_subjects_recovery":"There is no code in this email"' -- "${all[@]}"
check 'Supabase MFA off' ok '"mfa_totp_enroll_enabled":false,"mfa_totp_verify_enabled":false' -- "${all[@]}"
check 'IP forwarding on' ok '"security_sb_forwarded_for_enabled":true' -- "${all[@]}"
check 'token refreshes sized for a school behind one address' ok '"rate_limit_token_refresh":1800' -- "${all[@]}"
check 'guesses at the codes of Auth itself limited to 30 in 5 minutes' ok '"rate_limit_verify":30[,}]' -- "${all[@]}"
check 'passwords of 8 characters at least, no forced character kinds' ok '"password_min_length":8,"password_required_characters":""' -- "${all[@]}"
check 'leaked password protection on' ok '"password_hibp_enabled":true' -- "${all[@]}"
check 'Resend as the auth email' ok '"smtp_host":"smtp.resend.com".*"smtp_pass":"\(hidden\)","smtp_admin_email":"no-reply@ig-skool.com","smtp_sender_name":"IG-Skool"' -- "${all[@]}"
check 'emails an hour sized for a public launch' ok '"rate_limit_email_sent":500' -- "${all[@]}"
check 'Apple and Google sign-in off by default' ok '"external_apple_enabled":false,"external_google_enabled":false' -- "${all[@]}"
check 'Apple and Google sign-in on when named' ok '"external_apple_enabled":true,"external_google_enabled":true' -- "${all[@]}" SIGN_IN_PROVIDERS='apple, google'
check 'CAPTCHA with Turnstile' ok '"security_captcha_enabled":true,"security_captcha_provider":"turnstile","security_captcha_secret":"\(hidden\)"' -- "${all[@]}"
check 'authenticator key made on the runner' ok 'dry-run body: \["SECOND_STEP_KEY"\]' -- "${all[@]}"
check 'service keys passed on, Sentry marked production' ok '"SENTRY_ENVIRONMENT","MUX_UPLOAD_CORS_ORIGIN","RESEND_API_KEY","EMAIL_FROM","TURNSTILE_SECRET_KEY"' -- "${all[@]}"
check 'the local mock code removed' ok 'removed WHATSAPP_MOCK_CODE' -- "${all[@]}"
check 'missing services reported' ok 'Video \(the five MUX_\*\)' -- "${all[@]}"
# A re-run of an old run, or a run of a commit main has moved past in server code, changes nothing.
check 'checks the deployed server code' ok 'dry-run: server-check deployable production' -- "${all[@]}"
check 'refuses when the server runs newer server code' fails 'already runs newer server code.*Production environment' -- "${all[@]}" DRY_SERVER_STATE=superseded
check 'refuses when GitHub cannot be read' fails 'GitHub could not be read.*Start the run again' -- "${all[@]}" DRY_SERVER_STATE=unreadable
check 'without Resend, email sign-up reported off' ok 'parents cannot confirm an email sign-up' -- CONFIRM=production "$panel" "$turnstile"

# The project has applied a migration that this commit does not hold, or one after a new file of it.
check 'refuses when a migration was renamed after production applied it' fails \
  'Migration 20261226213000 is applied there and no file here' -- "${all[@]}" 'DRY_APPLIED=[{"version":"20261226213000"}]'
check 'refuses a new migration that sorts before the last one applied' fails \
  'is new but sorts before 20991231000000' -- "${all[@]}" 'DRY_APPLIED=[{"version":"20991231000000"}]'

# The first run on a new, empty project (DRY_PROJECT=empty: no table of public before the
# migrations), with only the video keys among the optional ones, finishes; the guards still hold.
mux=(MUX_TOKEN_ID='a spaced phrase' MUX_TOKEN_SECRET='a spaced phrase' MUX_SIGNING_KEY_ID='a spaced phrase'
  MUX_SIGNING_PRIVATE_KEY='a spaced phrase' MUX_WEBHOOK_SECRET='a spaced phrase')
fresh=(CONFIRM=production "$panel" "$turnstile" PROJECT_REF=abcdefghijklmnopqrst SUPABASE_DB_PASSWORD='a spaced phrase' DRY_PROJECT=empty "${mux[@]}")
check 'empty project: finishes' ok 'prod-env.done' -- "${fresh[@]}"
check 'empty project: checked, then migrated, then the settings written' ok \
  'prod-env\.project.*dry-run: supabase db push.*prod-env\.settings.*prod-env\.done' -- "${fresh[@]}"
check 'empty project: video keys set' ok '"MUX_TOKEN_ID","MUX_TOKEN_SECRET","MUX_SIGNING_KEY_ID","MUX_SIGNING_PRIVATE_KEY","MUX_WEBHOOK_SECRET"' -- "${fresh[@]}"
check 'empty project: missing email reported' ok 'parents cannot confirm' -- "${fresh[@]}"
check 'empty project: CAPTCHA on from the first run' ok '"security_captcha_enabled":true' -- "${fresh[@]}"
check 'empty project: refused without the Turnstile secret, before anything is written' fails \
  'prod-env\.turnstile_secret_missing' -- "${fresh[@]}" TURNSTILE_SECRET_KEY=
check 'refuses a project marked test' fails 'marked as a test project' -- CONFIRM=production "$panel" DRY_MARK=test
check 'refuses a project with the demo users' fails 'holds the demo users' -- CONFIRM=production "$panel" DRY_DEMO_USERS=3
check 'a project marked production is run again' ok 'prod-env.done' -- CONFIRM=production "$panel" "$turnstile" DRY_MARK=production DRY_DEMO_USERS=3

out=$(env -u GITHUB_ACTIONS DRY_RUN=1 "${fresh[@]}" TURNSTILE_SECRET_KEY= bash "$script" 2>&1 || true)
if grep -qE 'dry-run: (supabase db push|(PATCH|PUT|DELETE) )' <<<"$out"; then
  echo "not ok - without the Turnstile secret nothing is changed"
  failures=$((failures + 1))
else
  echo "ok - without the Turnstile secret nothing is changed"
fi

out=$(env -u GITHUB_ACTIONS DRY_RUN=1 "${all[@]}" bash "$script" 2>&1)
if grep -zqE 'dry-run: server-check deployable production.*dry-run: supabase db push' <<<"$out"; then
  echo "ok - checks the server code before the migrations"
else
  echo "not ok - checks the server code before the migrations"
  failures=$((failures + 1))
fi
if grep -qE 'seed|content\.|-- Content|demo' <<<"$out"; then
  echo "not ok - loads no demo content"
  failures=$((failures + 1))
else
  echo "ok - loads no demo content"
fi
for secret in 'a spaced phrase' 'another spaced phrase'; do
  if grep -qF "$secret" <<<"$out"; then
    echo "not ok - prints no key"
    failures=$((failures + 1))
  fi
done

[ "$failures" = 0 ] || { echo "$failures failed"; exit 1; }
echo "all passed"
