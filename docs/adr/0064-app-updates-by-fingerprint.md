# 0064. App fixes reach phones from GitHub, and an update goes only to builds of the same fingerprint

Status: accepted (W59)

## Context

JavaScript fixes to the phone app needed the owner's Mac (`eas update` by hand), while lessons
reach the phones by themselves. Over-the-air updates (EAS Update) can carry JavaScript only; an
update that reaches a build with other native code can crash it. With `runtimeVersion: appVersion`,
Expo's docs warn that forgetting to raise the version after a native change gives a runtime
mismatch: every build of that version would take the update.

## Decision

1. **Fingerprint runtime version.** `app.config.ts` uses `runtimeVersion: { policy: 'fingerprint' }`:
   the runtime version is a hash of the native side (native dependencies, native config, plugins,
   the app name and ids; `eas.json` and the version number are not part of it, Expo's default
   "balanced" preset). An update reaches only builds with the same hash. A forgotten version bump
   can no longer send an update to a build it does not fit. The cost: any native change needs a
   new build, which is what we want.
2. **A guard before every publish** (`scripts/app-update/release.sh`):
   - the merge's files are sorted by `native-changes.mjs` into none, JavaScript and native (with the
     reason in words); a native change is never published, the run summary says a build is needed;
   - for each platform, `eas fingerprint:generate` for the build profile and `eas build:list` for a
     finished build on the channel with that fingerprint; no such build, no publish. This also
     covers a JavaScript merge that follows an unbuilt native one.
3. **Test automatic, production by hand.** "App update" publishes to channel `test` (EAS environment
   `preview`) after every merge that touches the app. Production (channel `production`, EAS
   environment `production`) is `workflow_dispatch` from `main`, the typed word `production`, and
   the GitHub environment `production` (the owner's approval), as in 0060. Production also refuses
   an EAS environment whose Supabase address is the test one (compared by hash, never printed).
4. **One token.** Both channels belong to the one EAS project, so a separate production token would
   not separate anything; the repository secret `EXPO_TOKEN` (a robot user with the Developer role)
   serves both (an environment secret of the same name in `production` would replace it there), and
   the environment's approval is the production gate. A wrong token or one that cannot open the
   project stops the run with one plain line, and the action `check` tests the token without
   sending anything. This is unlike 0060's
   Supabase tokens, which reach different projects. The "App update" and "App build" workflows now
   also name the environment `production`.
5. **Builds without a Mac.** "App build" runs `eas build --platform ios --non-interactive --no-wait
   --auto-submit` with the iOS credentials stored in EAS and the app's App Store Connect API key.
   Submitting without questions needs `ascAppId`, which the run writes into its own copy of
   `eas.json` from the repository variable `ASC_APP_ID`. The Mac script stays for the case where
   EAS has no API key yet.
6. **Undo** is the same workflow with action `rollback`: `eas update:rollback` of the latest update
   of the channel (republishes the one before it, or the build's own code).
7. **An Android test app without a store** (W162). "App build" with platform `android` (target
   `test` only; production on Android stopped at once, there was no Play listing; since W172 it
   builds the store App Bundle, docs/adr/0101) runs
   `eas build --platform android --profile test-apk --non-interactive --no-wait` and submits
   nowhere. `test-apk` is a new profile that only extends `test` with `distribution: internal`
   and `android.buildType: apk`, so the store profile `test` can still make an AAB later and the
   APK keeps the test app's channel, EAS environment, variant, name and package
   (`com.igskool.app`, like the iPhone test app). Its fingerprint is the one `release.sh` works
   out for the profile `test` (only the profile's `env` enters it, and it is the same), so "App
   update" already sends each test update to Android too once that build exists. The first build
   makes the Android keystore by itself: Expo's internal distribution page says "Expo Build will
   generate a new Android keystore for signing the APK", and eas-cli 18.2.0 changed a missing
   keystore in `--non-interactive` mode from an error to "Auto-generate Android keystore"
   (`CreateKeystore` in 28.3.1 skips only the "provide your own" question). That keystore becomes
   the app's upload key for Google Play later. A Play-installed app will not install over this
   APK (Google re-signs store apps): uninstall it first then. The run summary links the build
   page on expo.dev (behind the Expo sign-in), never the artifact address, which works without a
   sign-in and would be public in this repository's run summary.
8. **The live Android app without a store** (W515). Platform `android-apk` with target `production`
   builds the profile `production-apk`, which only extends `production` with `distribution:
   internal` and `buildType: apk`, behind the same checks as the store build (CI, the production
   server, the word production, the GitHub environment). So the owner tests the live app on an
   Android phone before the Google Play listing exists.

## Consequences

- Builds made before this change (runtime `0.1.0`) receive no further updates; the owner installs
  one new test build.
- A changed app name or bundle id (in the EAS environment) changes the fingerprint: the update then
  waits for a new build instead of reaching a build with other values.
- Nothing here was run against Expo from this repository (no token); the commands and flags were
  read from Expo's docs and the `eas-cli` 28.3.1 help, and the script is tested with a fake `eas`.
