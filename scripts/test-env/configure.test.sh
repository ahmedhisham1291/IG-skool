#!/usr/bin/env bash
# Checks of scripts/test-env/configure.sh in its dry run (no account, no network): it finishes and
# sends the auth settings both hosted projects share (docs/adr/0123). Run by CI.
set -euo pipefail
cd "$(dirname "$0")/../.."
out=$(env -u GITHUB_ACTIONS -u GITHUB_STEP_SUMMARY DRY_RUN=1 PANEL_URL=https://panel.example.com \
  ADMIN_EMAIL=admin@example.com bash scripts/test-env/configure.sh 2>&1) || { tail -5 <<<"$out"; exit 1; }
failures=0
check() { # name, pattern
  if grep -qE -- "$2" <<<"$out"; then echo "ok - $1"; else echo "not ok - $1"; failures=$((failures + 1)); fi
}
check 'finishes' '^test-env\.done'
check 'leaked password protection asked for' '"password_hibp_enabled": ?true'
check 'says what it corrected' '^test-env\.auth settings_corrected'

# Every auth setting that docs/adr/0123 names is sent by both environments, with the value of
# supabase/config.jsonc. A setting left out of the shared list would fall back to a default.
wanted='disable_signup=false external_email_enabled=true mailer_autoconfirm=false
  mailer_otp_exp=600 mailer_otp_length=10 mailer_secure_email_change_enabled=true
  smtp_max_frequency=60 external_phone_enabled=false sms_autoconfirm=false
  external_anonymous_users_enabled=false security_manual_linking_enabled=false
  password_min_length=8 password_required_characters=
  security_update_password_require_current_password=true
  security_update_password_require_reauthentication=true
  refresh_token_rotation_enabled=true rate_limit_token_refresh=1800
  rate_limit_verify=30
  mfa_totp_enroll_enabled=false mfa_totp_verify_enabled=false
  mfa_phone_enroll_enabled=false mfa_phone_verify_enabled=false'
test_out=$out
prod_out=$(env -u GITHUB_ACTIONS -u GITHUB_STEP_SUMMARY DRY_RUN=1 CONFIRM=production TURNSTILE_SECRET_KEY='a spaced phrase' \
  PANEL_URL=https://ig-skool.vercel.app bash scripts/prod-env/configure.sh 2>&1) || true
for environment in test prod; do
  if [ "$environment" = test ]; then out=$test_out; else out=$prod_out; fi
  sent=$(sed -n 's/^dry-run body: //p' <<<"$out" | grep -F '"site_url"' | jq -r 'to_entries[] | "\(.key)=\(.value)"')
  for setting in $wanted; do
    if grep -qxF -- "$setting" <<<"$sent"; then echo "ok - $environment sends $setting"
    else echo "not ok - $environment sends $setting"; failures=$((failures + 1)); fi
  done
done
# Account recovery (docs/adr/0131) rests on these two: with either one wrong, a password alone would
# be enough to take an account. Checked by themselves, whatever becomes of the list above.
for environment in test prod; do
  if [ "$environment" = test ]; then out=$test_out; else out=$prod_out; fi
  if sed -n 's/^dry-run body: //p' <<<"$out" | grep -F '"site_url"' | jq -se 'length > 0 and
    all(.[]; .mailer_secure_email_change_enabled == true and .external_phone_enabled == false)' >/dev/null
  then echo "ok - $environment keeps secure email change on and the phone provider off"
  else echo "not ok - $environment keeps secure email change on and the phone provider off"; failures=$((failures + 1)); fi
done
[ "$failures" = 0 ] || { echo "$failures check(s) failed"; exit 1; }
