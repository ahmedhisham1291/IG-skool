#!/usr/bin/env bash
# Builds the iPhone app against the hosted test project and sends it to TestFlight
# (docs/TEST_ENVIRONMENT.md). Run on a Mac in Terminal: bash iphone-testflight.sh
# It asks for your Expo and Apple sign-ins itself; nothing you type is stored by this script.
#
# Reads ig-skool-test.env next to this script or in ~/Downloads/ig-skool-test/ (public values
# only: EXPO_PUBLIC_SUPABASE_URL, EXPO_PUBLIC_SUPABASE_ANON_KEY, optional EXPO_PUBLIC_WEB_URL
# and EAS_PROJECT_ID), and writes EAS_PROJECT_ID back to it after the first run.
set -euo pipefail

here=$(cd "$(dirname "$0")" && pwd)
envfile="$here/ig-skool-test.env"
[ -f "$envfile" ] || envfile="$HOME/Downloads/ig-skool-test/ig-skool-test.env"
[ -f "$envfile" ] || { echo "ig-skool-test.env not found (see docs/TEST_ENVIRONMENT.md)"; exit 1; }
set -a; . "$envfile"; set +a
: "${EXPO_PUBLIC_SUPABASE_URL:?missing in $envfile}" "${EXPO_PUBLIC_SUPABASE_ANON_KEY:?missing in $envfile}"

command -v node >/dev/null || { echo "Install Node 22 first: https://nodejs.org"; exit 1; }
command -v git >/dev/null || { echo "Install git first: xcode-select --install"; exit 1; }
eas() { npx --yes eas-cli@latest "$@"; }

# The repository: this checkout, or a fresh copy in ~/ig-skool-test-build.
root=$(git -C "$here" rev-parse --show-toplevel 2>/dev/null || true)
if [ -z "$root" ] || [ ! -f "$root/apps/mobile/eas.json" ]; then
  root="$HOME/ig-skool-test-build"
  if [ -d "$root/.git" ]; then git -C "$root" pull --ff-only; else
    git clone --depth 1 https://github.com/ahmedhisham1291/ig-skool.git "$root"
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

# The cloud build reads these from the EAS "production" environment, not from this Mac.
for name in EAS_PROJECT_ID EXPO_PUBLIC_SUPABASE_URL EXPO_PUBLIC_SUPABASE_ANON_KEY EXPO_PUBLIC_WEB_URL; do
  value="${!name:-}"
  [ -n "$value" ] || continue
  eas env:set --environment production --name "$name" --value "$value" \
    --visibility plaintext --non-interactive >/dev/null
  echo "EAS variable $name set"
done

# Asks for the Apple sign-in, makes the certificates and the App Store Connect app, builds in
# the cloud and sends the build to TestFlight.
eas build --platform ios --profile production --auto-submit
