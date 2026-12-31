#!/usr/bin/env bash
# Sends a phone app fix to the phones with no Mac (docs/APP_UPDATES.md, docs/adr/0064). Run from
# the repository root by the "App update" and "App build" workflows:
#   release.sh update test|production   an over-the-air update (EAS Update) of the JavaScript
#   release.sh build test|production    a new iPhone build on EAS Build, sent to TestFlight
#   release.sh build test android       an Android APK of the test app on EAS Build, installed from
#                                       its expo.dev build page (no store, docs/adr/0064)
#   release.sh build production android an Android App Bundle of the store app on EAS Build, for
#                                       Google Play; sent nowhere (docs/RELEASE.md, docs/adr/0101)
#   release.sh build production android-apk  the same live app as an APK, installed from its
#                                       expo.dev build page (docs/adr/0064)
#   release.sh rollback test|production undo the latest update of that channel (or GROUP_ID)
#   release.sh check test|production    only checks the token, the project and the EAS values
# Environment: EXPO_TOKEN (the feature switch: empty means off), EAS_PROJECT_ID, CONFIRM (the
# word production for production), BASE_SHA and HEAD_SHA (update after a merge), MESSAGE,
# ASC_APP_ID (build), EAS_BIN (tests put a fake eas command there).
# The eas command is the one installed from the lockfile in eas-cli/ (docs/adr/0146), by a step
# that does not hold EXPO_TOKEN. This script never downloads it.
# A skip (feature off, nothing for the app, a new build needed) ends with exit 0; a refusal
# (no confirmation, missing or wrong EAS values) ends with exit 1 and one line saying what to do.
set -euo pipefail

action="${1:-}" target="${2:-}" platform_arg="${3:-ios}"
case "$target" in
  test) easenv=preview channel=test profile=test ;;
  production) easenv=production channel=production profile=production ;;
  *) echo "Use: release.sh update|build|rollback|check test|production"; exit 1 ;;
esac
case "$action" in
  update) title='App update' ;;
  build) title='App build' ;;
  rollback) title='App update rollback' ;;
  check) title='App update check' ;;
  *) echo "Use: release.sh update|build|rollback|check test|production"; exit 1 ;;
esac
case "$action $platform_arg" in
  *" ios" | "build android") ;;
  "build android-apk") [ "$target" = production ] || platform_arg=android ;;
  *) echo "Use: release.sh build test|production [ios|android|android-apk]"; exit 1 ;;
esac
# An installable APK of the same app, channel and EAS environment as the target's own profile.
apk_profile="$profile-apk"

here=$(cd "$(dirname "$0")" && pwd)
summary="${GITHUB_STEP_SUMMARY:-/dev/null}"
say() { printf '%s\n' "$@" | tee -a "$summary"; }
skip() { echo "::notice title=$title::$1"; say "**$title ($target): nothing was sent.** $1"; exit 0; }
refuse() { echo "::error title=$title::$1"; say "**$title ($target) stopped.** $1"; exit 1; }
eas_cmd=("$here/eas-cli/node_modules/.bin/eas")
if [ -n "${EAS_BIN:-}" ]; then read -ra eas_cmd <<<"$EAS_BIN"; fi
eas() { (cd apps/mobile && "${eas_cmd[@]}" "$@"); }

# 1. The switches. Without the token the feature is off and nothing fails.
[ -n "${EXPO_TOKEN:-}" ] || skip "The secret EXPO_TOKEN is not set (or not as a repository secret), so app updates are off (docs/APP_UPDATES.md, one-time steps)."
[ -n "${EAS_PROJECT_ID:-}" ] || skip "The repository variable EAS_PROJECT_ID is not set, so app updates are off (docs/APP_UPDATES.md, one-time steps)."
export EXPO_TOKEN EAS_PROJECT_ID
if [ "$target" = production ] && [ "${CONFIRM:-}" != production ]; then
  refuse "Type the word production in the confirm box."
fi
command -v "${eas_cmd[0]}" >/dev/null ||
  refuse "The Expo release tool is not installed. Install it first, without the token: pnpm --dir scripts/app-update/eas-cli install --frozen-lockfile (docs/adr/0146)."

# 2. After a merge: did anything that ships in the app change, and can an update carry it?
if [ "$action" = update ] && [ -n "${BASE_SHA:-}" ] && [ "${BASE_SHA//0/}" != "" ]; then
  head_sha="${HEAD_SHA:-HEAD}"
  git cat-file -e "$BASE_SHA^{commit}" 2>/dev/null || git fetch -q --depth=1 origin "$BASE_SHA"
  changes=$(node "$here/native-changes.mjs" "$BASE_SHA" "$head_sha")
  verdict=$(jq -r .verdict <<<"$changes")
  case "$verdict" in
    none) skip "This merge changed nothing that ships in the phone app." ;;
    native)
      say "**$title ($target): a new build is needed; no update was sent.** An over-the-air update can carry only JavaScript, and this merge changed the native side of the app:"
      jq -r '.reasons[] | "- " + .' <<<"$changes" | tee -a "$summary"
      say "Run Actions, \"App build\" (or the Mac script), then install the new build (TestFlight on iPhone; on Android, platform android, from its build page). Later JavaScript fixes reach that build by themselves."
      echo "::warning title=$title::A new build is needed: this merge changed the native side of the app (see the run summary)."
      exit 0
      ;;
  esac
fi

# The EAS environment holds the public values the app is built with, and production never holds
# the test project's address (docs/adr/0060).
env_check() { # target: the EAS_ENV_CHECK result of that target's EAS environment
  local env_name=preview
  [ "$1" = production ] && env_name=production
  eas env:exec "$env_name" "node $(printf '%q' "$here/check-eas-env.mjs") $1" --non-interactive |
    sed -n 's/^EAS_ENV_CHECK //p' | tail -1
}
# The token and the project come first: a wrong token stops with one plain line. The token itself
# is never printed (GitHub also masks it).
who=$(eas whoami --json 2>/dev/null || true)
case "$(jq -r '.status // empty' <<<"$who" 2>/dev/null || true)" in
  signed-in) ;;
  token-rejected) refuse "Expo refused EXPO_TOKEN (mistyped, expired or deleted). Make a new token (docs/APP_UPDATES.md, step 1) and replace the secret." ;;
  *) refuse "Could not check EXPO_TOKEN with Expo (Expo or the network did not answer). Run the workflow again later." ;;
esac
actor=$(jq -r '.actor.type // "account"' <<<"$who")
eas project:info >/dev/null 2>&1 ||
  refuse "EXPO_TOKEN works, but its $actor cannot open the EAS project in EAS_PROJECT_ID. Check that variable, and that the token belongs to the account that owns the project (docs/APP_UPDATES.md)."
# Any later Expo failure ends with what it most likely means; Expo's own message is above it.
trap 'echo "::error title=$title::An Expo command failed; its message is in the log above. If it says forbidden or permission, the token'"'"'s user or robot needs the Developer role on the project (Release Manager for a protected channel)."' ERR

# Check: say what works and what is missing; change nothing.
if [ "$action" = check ]; then
  say "**$title ($target):** EXPO_TOKEN works (a $actor token) and opens the EAS project. Nothing was sent."
  values=$(env_check "$target")
  missing=$(jq -r '.missing | join(", ")' <<<"${values:-{\}}" 2>/dev/null || true)
  if [ -z "$values" ]; then say "The EAS environment \"$easenv\" could not be read."
  elif [ -n "$missing" ]; then say "The EAS environment \"$easenv\" lacks $missing (docs/APP_UPDATES.md, step 4)."
  else say "The EAS environment \"$easenv\" has the values the app needs."; fi
  exit 0
fi

# Undo: the latest update of this channel's branch (or the group given, if it is on that branch)
# is replaced by the one before it, or by the code inside the build when there is none before.
if [ "$action" = rollback ]; then
  list=$(eas update:list --branch "$channel" --limit 50 --json --non-interactive)
  group="${GROUP_ID:-$(jq -r '.currentPage[0].group // empty' <<<"$list")}"
  [ -n "$group" ] || skip "The channel $channel has no update to undo."
  jq -e --arg g "$group" 'any(.currentPage[]; .group == $g)' <<<"$list" >/dev/null ||
    refuse "The update group $group is not one of the recent updates of the channel $channel."
  eas update:rollback "$group" --message "Undo $group" --non-interactive --json >/dev/null
  say "**$title ($target): done.** The update group \`$group\` was undone on the channel \`$channel\`. Phones go back to the update before it (or to the code inside their build) after the app is opened and closed again."
  exit 0
fi

check_eas_env() {
  local check test_check test_url missing
  check=$(env_check "$target")
  [ -n "$check" ] || refuse "Could not read the EAS environment \"$easenv\". Check that EXPO_TOKEN may open the project EAS_PROJECT_ID."
  missing=$(jq -r '.missing | join(", ")' <<<"$check")
  [ -z "$missing" ] || refuse "The EAS environment \"$easenv\" lacks $missing. Add them on expo.dev (the project, Environment variables, \"$easenv\"), as docs/APP_UPDATES.md says."
  if [ "$target" = production ]; then
    test_check=$(env_check test)
    test_url=$(jq -r '.supabase // empty' <<<"${test_check:-{\}}")
    [ -n "$test_url" ] || refuse "The EAS environment \"preview\" (test) has no EXPO_PUBLIC_SUPABASE_URL, so production cannot be told apart from test. Set the test values first."
    [ "$test_url" != "$(jq -r .supabase <<<"$check")" ] || refuse "The EAS environment \"production\" holds the TEST project's address. Put the production project's values there (docs/PRODUCTION_ENVIRONMENT.md, step 13)."
  fi
}

# 4a. An Android APK (the test app, or the live app with android-apk) for internal distribution,
#     sent nowhere. The first build makes
#     the Android keystore and keeps it on EAS by itself (eas-cli 18.2.0 and later). The summary
#     links the build page on expo.dev (it needs a sign-in to the Expo account), never the APK
#     file itself: the run summary of this public repository can be read by anyone.
if [ "$action" = build ] && { [ "$platform_arg" = android-apk ] || [ "$platform_arg $target" = "android test" ]; }; then
  check_eas_env
  app_name="IG-Skool Test" note=()
  if [ "$target" = production ]; then
    app_name=IG-Skool
    note=("" "This is the live app: real accounts, the live server. Uninstall **IG-Skool Test** from the phone first; the two share one package.")
  fi
  out=$(eas build --platform android --profile "$apk_profile" --non-interactive --no-wait --json)
  id=$(jq -r '.[0].id // empty' <<<"$out")
  owner=$(jq -r '.[0].app.ownerAccount.name // empty' <<<"$out")
  slug=$(jq -r '.[0].app.slug // empty' <<<"$out")
  page="https://expo.dev (your project, Builds)"
  if [[ "$id" =~ ^[A-Za-z0-9-]+$ && "$owner" =~ ^[A-Za-z0-9_.-]+$ && "$slug" =~ ^[A-Za-z0-9_.-]+$ ]]; then
    page="https://expo.dev/accounts/$owner/projects/$slug/builds/$id"
  fi
  echo "::notice title=$title::The Android $target build started. When it is finished, open $page on the Android phone and tap Install."
  say "**$title ($target): the Android build started** (profile \`$apk_profile\`, channel \`$channel\`, build ${id:-unknown})." \
    "" \
    "It takes about 15 to 45 minutes on expo.dev. Then, on the Android phone:" \
    "" \
    "1. Open $page and sign in to expo.dev if it asks." \
    "2. When the page says the build is finished, tap **Install** (or scan the page's QR code with the phone's camera)." \
    "3. Allow installing apps from your browser when Android asks, then install **$app_name**." \
    "${note[@]}" \
    "" \
    "Later JavaScript fixes reach this app by themselves (\"App update\"): open the app, close it fully, open it again."
  exit 0
fi

# 4b. An Android store build: an App Bundle of the production profile, sent nowhere. Google Play
#     uploads need a Google service account key in EAS, which the project does not have; the
#     owner uploads the file in Play Console and chooses its track (docs/RELEASE.md). Push on
#     Android needs the EAS file variable GOOGLE_SERVICES_JSON (docs/SETUP.md); without it the
#     build works and Android push is off.
if [ "$action" = build ] && [ "$platform_arg" = android ]; then
  check_eas_env
  out=$(eas build --platform android --profile "$profile" --non-interactive --no-wait --json)
  id=$(jq -r '.[0].id // empty' <<<"$out")
  say "**$title ($target): the Android store build started** (profile \`$profile\`, channel \`$channel\`, build ${id:-unknown}, an App Bundle for Google Play)." \
    "" \
    "It takes about 15 to 45 minutes on expo.dev and is sent nowhere. When it is finished, download the .aab file from its build page on expo.dev (your project, Builds) and upload it in Play Console, Testing, Internal testing (docs/RELEASE.md, Google Play)."
  exit 0
fi

# 4c. A build: on EAS, sent to TestFlight. ascAppId is needed to submit without questions; it is
#     written into the runner's copy of eas.json only (eas.json is not part of the fingerprint).
if [ "$action" = build ]; then
  [ -n "${ASC_APP_ID:-}" ] || skip "The repository variable ASC_APP_ID (the app's Apple ID in App Store Connect) is not set, so builds from GitHub are off (docs/APP_UPDATES.md)."
  [[ "$ASC_APP_ID" =~ ^[0-9]+$ ]] || refuse "ASC_APP_ID must be the number shown as Apple ID in App Store Connect, App Information."
  check_eas_env
  jq --arg id "$ASC_APP_ID" '.submit.production.ios.ascAppId = $id | .submit.test.ios.ascAppId = $id' \
    apps/mobile/eas.json >apps/mobile/eas.json.new
  mv apps/mobile/eas.json.new apps/mobile/eas.json
  out=$(eas build --platform ios --profile "$profile" --non-interactive --no-wait --auto-submit --json)
  id=$(jq -r '.[0].id // empty' <<<"$out")
  say "**$title ($target): the iPhone build started** (profile \`$profile\`, channel \`$channel\`, build ${id:-unknown})." \
    "It takes 20 to 60 minutes on expo.dev, then goes to TestFlight by itself; Apple emails when it is ready to test."
  exit 0
fi

# 4d. An update goes only to builds that can run it: for each platform, a finished build on this
#     channel must have the fingerprint of this code (the runtime version, docs/adr/0064).
platforms=()
for platform in ios android; do
  hash=$(eas fingerprint:generate --build-profile "$profile" --platform "$platform" --json --non-interactive | jq -r '.hash // empty')
  [ -n "$hash" ] || refuse "Could not work out the fingerprint for $platform."
  count=$(eas build:list --channel "$channel" --platform "$platform" --status finished \
    --fingerprint-hash "$hash" --limit 1 --json --non-interactive | jq 'length')
  if [ "$count" -gt 0 ]; then platforms+=("$platform"); fi
done
if [ "${#platforms[@]}" -eq 0 ]; then
  say "**$title ($target): a new build is needed; no update was sent.** No build on the channel \`$channel\` has the native side of this code (its fingerprint), so no phone could run the update. This happens after a native change, or before the first build of this kind." \
    "Run Actions, \"App build\" with target $target (or the Mac script), then install the new build (TestFlight on iPhone; on Android, platform android, from its build page)."
  echo "::warning title=$title::No $target build can run this code; a new build is needed (see the run summary)."
  exit 0
fi
check_eas_env
[ "${#platforms[@]}" -eq 2 ] && platform=all || platform="${platforms[0]}"

message="${MESSAGE:-$(git log -1 --format=%s)}"
message="${message:0:200}"
out=$(eas update --channel "$channel" --environment "$easenv" --platform "$platform" \
  --message "$message" --non-interactive --json)
group=$(jq -r '.[0].group // empty' <<<"$out")
say "**$title ($target): sent** to the channel \`$channel\` ($platform): \"$message\"." \
  "Phones get it the next time the app is opened and closed again (it loads on start and applies on the next start)." \
  "Update group: \`${group:-unknown}\`. To undo it: Actions, \"App update\", Run workflow, action \`rollback\`, target \`$target\` (docs/APP_UPDATES.md)."
