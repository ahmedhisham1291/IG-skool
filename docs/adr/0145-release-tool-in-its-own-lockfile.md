# 0145 The Expo release tool has its own lockfile

- Status: accepted
- Date: 2026-12-28
- Amends: 0064

## Context

`release.sh` ran `npx --yes eas-cli@28.3.1` in the step that holds `EXPO_TOKEN`. Only the top
version was pinned: about 550 packages under it were resolved anew on each run, most by a range, two
with install scripts, outside the frozen lockfile, the release age, the install script allowlist and
the audit. Updates are not signed, so one bad release of any of them could have taken the token and
sent JavaScript to every phone (review finding 14-C1).

## Decision

- **A folder of its own**, `scripts/app-update/eas-cli`: a `package.json` with the exact version, a
  `pnpm-lock.yaml`, and a `pnpm-workspace.yaml` that repeats the root's rules (release age, strict
  install scripts). A test keeps the rules equal. No package of it may run an install script.
- **Not in the workspace lockfile.** There, every CI job, the website's build and Expo's build
  servers would install 475 packages they never use, and each new version of the tool would touch
  `pnpm-lock.yaml`, which "App update" counts as a change of the phone app (it would send an update
  to every phone) and which can move versions the app itself shares with the tool. The price is a
  second lockfile that needs its own audit: the `supply-chain` job does it.
- **Installed without the token.** `.github/actions/release-tool` installs it frozen and asks for
  its version, in a step with no secret; the next step holds the token and only runs it.
  `release.sh` has no other way to get a tool: without it, it stops and says so. CI runs the same
  action on every push, so a lockfile that does not install is red before the merge.
- **Overrides for two packages with high advisories.** eas-cli, also in its latest version 28.5.0,
  pins `tar` 7.5.22 and `ws` 8.21.1. `tar` is raised over a major version, to 8: the only calls a
  build makes (pack the project, list the archive) were run with both versions, with the same
  options, and gave the same archive. `ws` 8.23 is the same major version, and only the simulator
  and log streaming use it, which `release.sh` does not. No advisory is ignored.

## Consequences

- The phone app does not notice: the fingerprint (the runtime version) is made from `apps/mobile`,
  its native packages and its config. It is the same with and without this folder, on both platforms.
- The version is raised by hand (docs/APP_UPDATES.md, "The Expo tool"). A new high advisory under
  the tool turns the `supply-chain` job red, for every branch, like one in the workspace.
- The tool itself still runs with the token. Signed updates or a protected channel would limit what
  a stolen token can do (docs/SECURITY_REVIEW.md, open for the owner).
- The Mac script (`scripts/test-env/iphone-testflight.sh`) still runs the latest version with `npx`,
  under the owner's own Expo sign-in; no workflow uses it.
