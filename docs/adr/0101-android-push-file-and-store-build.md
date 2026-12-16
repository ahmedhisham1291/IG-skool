# 0101 Android push from an EAS file variable, and the Android store build

- Status: accepted
- Date: 2026-12-16
- Work item: W172

## Context

Push on Android needs Firebase: the build must contain the project's `google-services.json`, and Expo needs the project's service account key to send (Expo, "FCM credentials"). The repository is public, so neither file is committed. Before this item `app.config.ts` set no `android.googleServicesFile`, so an Android build could never receive a push, and "App build" refused Android for production (W162, docs/adr/0064, point 7).

The runtime version of a build is its fingerprint (docs/adr/0064). When `android.googleServicesFile` is set, `@expo/fingerprint` 0.22 hashes that file's contents (an `expoConfigExternalFile` source), while it drops the path itself from the hashed config. On the build server the file comes from an EAS file variable; the "App update" run on GitHub does not have it (secret variables stay on Expo's servers). Hashed as it is, every Android build with push would have a fingerprint that no update made on GitHub matches, and Android would never get a JavaScript fix.

## Decision

- `app.config.ts` reads `GOOGLE_SERVICES_JSON`, the path EAS gives a file variable on the build server, and sets `android.googleServicesFile` only when it is the path of a `.json` file. Anything else counts as missing: the Android build works and push on Android is off. The owner uploads the file as an EAS file variable with visibility Secret, in the environments `production` and `preview` (docs/SETUP.md).
- `apps/mobile/fingerprint.config.js` leaves `**/google-services.json` out of the fingerprint. Measured on this commit with `npx fingerprint fingerprint:generate`: the iPhone and Android fingerprints are the same with no variable, with a file outside the project and with a path that does not exist, and the same as before the change, so builds already made keep receiving updates. Without the ignore rule the Android fingerprint changes as soon as the file is present. The file holds the Firebase project's public identifiers, not code, so an update never depends on it.
- `.gitignore` refuses `google-services.json` and Firebase service account keys.
- "App build" with target `production` and platform `android` builds the `production` profile (an App Bundle) after the typed confirmation and the approval of the `production` environment, like the iPhone production build, and submits nothing. Sending to Google Play from EAS (`eas submit`) needs a Google service account key in EAS, which the project does not have; the owner uploads the App Bundle in Play Console and chooses its track (docs/RELEASE.md). This replaces the refusal of W162.

## Consequences

- One Firebase project and one Android app (`com.igskool.app`) serve both the store app and the Android test app, which share the package.
- A build made before the variable exists has no push; the owner builds again after adding it. Nothing in the app tells it apart at run time: on such a build a parent can still allow notifications, nothing arrives, and the phone logs "Push token failed".
- `eas submit` for Android stays unused until the owner adds a Google service account key to EAS.
- Not proven here: no Android build was made and no Android phone was used. The Android manifest and Gradle files were checked with a local `expo prebuild` only.
