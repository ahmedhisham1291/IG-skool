#!/usr/bin/env bash
# Builds the iPhone app and sends it to TestFlight. Run on a Mac in Terminal:
#   bash iphone-testflight.sh              the TEST build (docs/TEST_ENVIRONMENT.md)
#   bash iphone-testflight.sh production   the PRODUCTION build (docs/PRODUCTION_ENVIRONMENT.md)
# It asks for your Expo and Apple sign-ins itself; nothing you type is stored by this script.
#
# Both builds are the store app (bundle id com.igskool.app, fixed by the first TestFlight upload)
# and differ only in where they point (docs/adr/0060):
#   test        reads ig-skool-test.env, EAS environment "preview", profile "test", update
#               channel "test", name "IG-Skool Test" on the phone. Never submit it for review.
#   production  reads ig-skool-production.env, EAS environment "production", profile
#               "production", update channel "production", name "IG-Skool".
# The env file (next to this script or in ~/Downloads/ig-skool-<target>/) holds public values
# only: EXPO_PUBLIC_SUPABASE_URL, EXPO_PUBLIC_SUPABASE_ANON_KEY, EXPO_PUBLIC_WEB_URL, optional
# EXPO_PUBLIC_TURNSTILE_SITE_KEY, EXPO_PUBLIC_SENTRY_DSN and EAS_PROJECT_ID (written back after
# the first run).
set -euo pipefail

target="${1:-test}"
case "$target" in
  test) easenv=preview profile=test app_name='IG-Skool Test' ;;
  production) easenv=production profile=production app_name='IG-Skool' ;;
  *) echo "Use: bash iphone-testflight.sh [test|production]"; exit 1 ;;
esac

here=$(cd "$(dirname "$0")" && pwd)
find_env() { # target: the env file of that target, or nothing
  local f="$here/ig-skool-$1.env"
  [ -f "$f" ] || f="$HOME/Downloads/ig-skool-$1/ig-skool-$1.env"
  [ -f "$f" ] && echo "$f"
  return 0
}
envfile=$(find_env "$target")
[ -n "$envfile" ] || { echo "ig-skool-$target.env not found (see docs/TEST_ENVIRONMENT.md or docs/PRODUCTION_ENVIRONMENT.md)"; exit 1; }
set -a; . "$envfile"; set +a
: "${EXPO_PUBLIC_SUPABASE_URL:?missing in $envfile}" "${EXPO_PUBLIC_SUPABASE_ANON_KEY:?missing in $envfile}"

if [ "$target" = production ]; then
  : "${EXPO_PUBLIC_WEB_URL:?missing in $envfile: the stores need the privacy page of the web panel}"
  # Never a production build that points at the test project.
  testfile=$(find_env test)
  if [ -n "$testfile" ] && grep -qxF "EXPO_PUBLIC_SUPABASE_URL=$EXPO_PUBLIC_SUPABASE_URL" "$testfile"; then
    echo "ig-skool-production.env has the TEST project's address. Put the production project's address in it."
    exit 1
  fi
  read -r -p "This builds the app for real families, pointing at $EXPO_PUBLIC_SUPABASE_URL. Type production to go on: " answer
  [ "$answer" = production ] || { echo "Stopped; nothing was changed."; exit 1; }
fi

command -v node >/dev/null || { echo "Install Node 22 first: https://nodejs.org"; exit 1; }
command -v git >/dev/null || { echo "Install git first: xcode-select --install"; exit 1; }
eas() { npx --yes eas-cli@latest "$@"; }

# The repository: this checkout, or a fresh copy in ~/ig-skool-test-build.
root=$(git -C "$here" rev-parse --show-toplevel 2>/dev/null || true)
if [ -z "$root" ] || [ ! -f "$root/apps/mobile/eas.json" ]; then
  root="$HOME/ig-skool-test-build"
  if [ -d "$root/.git" ]; then git -C "$root" pull --ff-only; else
    git clone --depth 1 https://github.com/ahmedhisham1291/ig-skool.git "$root" ||
      { echo "GitHub refused the copy. While the repository is private, sign in first: gh auth login, then gh auth setup-git."; exit 1; }
  fi
fi
(cd "$root" && npx --yes pnpm@10.28.0 install --frozen-lockfile --filter '@ig-skool/mobile...' >/dev/null)
cd "$root/apps/mobile"

eas whoami >/dev/null 2>&1 || eas login

if [ -z "${EAS_PROJECT_ID:-}" ]; then
  out=$(eas init --non-interactive --force 2>&1 || true)
  echo "$out" | tail -5
  EAS_PROJECT_ID=$(grep -oE '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}' <<<"$out" | head -1)
  [ -n "$EAS_PROJECT_ID" ] || { echo "eas init gave no project id"; exit 1; }
  printf '\nEAS_PROJECT_ID=%s\n' "$EAS_PROJECT_ID" >>"$envfile"
fi
export EAS_PROJECT_ID

if [ -z "${EXPO_PUBLIC_WEB_URL:-}" ]; then
  read -r -p "Web panel address (like https://ig-skool.vercel.app), or Enter to skip: " EXPO_PUBLIC_WEB_URL
  EXPO_PUBLIC_WEB_URL="${EXPO_PUBLIC_WEB_URL%/}"
  [ -z "$EXPO_PUBLIC_WEB_URL" ] || printf 'EXPO_PUBLIC_WEB_URL=%s\n' "$EXPO_PUBLIC_WEB_URL" >>"$envfile"
fi
export EXPO_PUBLIC_WEB_URL
export APP_NAME="$app_name"

# The cloud build reads these from the EAS environment of the target, not from this Mac.
for name in EAS_PROJECT_ID APP_NAME EXPO_PUBLIC_SUPABASE_URL EXPO_PUBLIC_SUPABASE_ANON_KEY \
  EXPO_PUBLIC_WEB_URL EXPO_PUBLIC_TURNSTILE_SITE_KEY EXPO_PUBLIC_SENTRY_DSN; do
  value="${!name:-}"
  [ -n "$value" ] || continue
  eas env:set --environment "$easenv" --name "$name" --value "$value" \
    --visibility plaintext --non-interactive >/dev/null
  echo "EAS variable $name set ($easenv)"
done

# Asks for the Apple sign-in, makes the certificates and the App Store Connect app (first time),
# builds in the cloud and sends the build to TestFlight.
eas build --platform ios --profile "$profile" --auto-submit
