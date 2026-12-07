# 0022 Release config from the environment; legal pages as content on the web panel

- Status: accepted
- Date: 2026-12-07
- Work item: W22

## Context

The store name and bundle id are not final, and development, preview and store builds must install side by side. EAS needs a project id that only the owner can create. The privacy policy and terms must be public web pages (both stores ask for a URL), reachable from the app before sign-in, and will be rewritten by a lawyer.

## Decision

- `apps/mobile/app.config.ts` replaces `app.json`. A pure `buildConfig(vars)` reads `APP_NAME`, `APP_BUNDLE_ID`, `APP_VARIANT` and `EAS_PROJECT_ID`, refuses malformed values, and adds `.dev` or `.preview` to the id for those variants. Updates use the `appVersion` runtime policy and are off until the project id is set. `eas.json` has `development`, `preview` and `production` profiles, each with the update channel and EAS environment of the same name.
- `expo-updates`, `expo-splash-screen` and `expo-dev-client` are added: the stack names updates, the splash needs its config plugin, and the development profile needs the development client.
- The icon and splash are drawn from the arc mark by a script (`brand-assets`) from SVG, so the mark stays one definition.
- `/privacy` and `/terms` are server-rendered pages of a `legal` feature, open in the route guard. The documents are typed content in `features/legal/model/` (like lesson notes), not entries in `strings.ts`: a lawyer edits one file per document, each has a version, and placeholders such as `[Company name]` are listed once and checked by a test. Page chrome (draft notice, labels) stays in `strings.ts`.
- The phone app's legal link helpers moved to `src/lib/legal.ts`, shared by sign-up and Settings.

## Options considered

- Keep `app.json` and edit it by hand per build: no variants, and the name and id would be repeated.
- Legal documents in `strings.ts`: a 200-line block in a file every agent edits, with no place for review notes or versions.
- Host the legal pages elsewhere (a site builder): another account, and the app's design and CSP would not apply.

## Consequences

Store values live in EAS environment variables, not in the repository. Changing the legal words is a code change with tests and a new `version`. If the documents are later translated, they move to a per-language content folder next to the same model.
