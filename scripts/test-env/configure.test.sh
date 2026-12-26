#!/usr/bin/env bash
# Checks of the auth settings scripts/test-env/configure.sh sends, in its dry run (no account,
# no network). Run by CI.
set -euo pipefail
cd "$(dirname "$0")/../.."
out=$(env -u GITHUB_ACTIONS DRY_RUN=1 PANEL_URL=https://panel.example.com bash scripts/test-env/configure.sh 2>&1)
if ! grep -qF -- '"mailer_otp_exp":600,"mailer_otp_length":6,' <<<"$out"; then
  echo 'not ok - email codes of 6 digits, valid 10 minutes'
  exit 1
fi
echo 'ok - email codes of 6 digits, valid 10 minutes'
