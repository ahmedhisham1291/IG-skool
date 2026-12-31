# Architecture

How the code is organised, and how to make the common changes without touching unrelated code. The rules themselves are in [`CLAUDE.md`](../CLAUDE.md) ("Architecture rules", "Security rules"); this page shows where they live. Decisions and their reasons are in [`docs/adr/`](adr/).

## Folder map

```
apps/
  mobile/                    Expo phone app
    app/                     routes (Expo Router): compose screens, nothing else
    src/features/<name>/     one folder per feature (see below)
    src/ui/                  the UI kit: components and design tokens (theme.ts)
    src/lib/                 env.ts, logger.ts, errors.ts, the Supabase and query clients
    src/strings.ts           all user-facing text, error messages by code
  web/                       Next.js web panel
    src/app/                 routes (App Router): pages, layouts, route handlers
    src/features/<name>/     one folder per feature
    src/ui/                  the UI kit: shadcn/ui components (components.json points here)
    src/lib/                 env.ts, logger.ts, errors.ts, utils.ts, the Supabase clients
    src/strings.ts           all user-facing text, error messages by code
packages/shared/             pure TypeScript for apps and functions: AppError, feature switches,
                             env helpers, roles, database types, schemas, the marking engine,
                             the question pools, the lesson pack schema and course rules
supabase/                    migrations, seed.sql, pgTAP tests, Edge Functions (functions/_shared)
tooling/eslint-plugin/       the ESLint rules that enforce the layers below, with tests and fixtures
tooling/<name>/              the other checks and generators that CI and the workflows run:
                             content-check, content-publish, lesson-video, rich-video, labs,
                             diagrams, lesson-map, brand-guard, migration-order and more
content/                     lesson folders by year (docs/LESSON_PACK.md, docs/CONTENT_PIPELINE.md)
docs/                        work items, status, setup, design, this page, ADRs
```

A feature folder:

```
src/features/<name>/
  index.ts        the only file other code imports: export the screens and hooks others need
  model/          types, zod schemas, pure logic (no I/O)
  api/            typed data access on the Supabase client; the query-key factory (api/keys.ts)
  hooks/          TanStack Query hooks and small Zustand stores
  components/     presentational pieces of this feature
  screens/        whole screens; route files render these
```

## Layers

Imports point one way. A file may import from its own layer or a lower one, never a higher one.

| Layer | Where | May import |
| --- | --- | --- |
| routes | `apps/mobile/app/`, `apps/web/src/app/`, other files at the top of `src/` | a feature's `index.ts`, ui, lib, strings, shared |
| features | `src/features/<name>/` | its own inner files, another feature's `index.ts`, ui, lib, strings, shared |
| ui | `src/ui/` | lib, strings, shared |
| lib | `src/lib/` | strings, shared |
| strings | `src/strings.ts` | shared (types) |
| shared | `packages/shared/src/` | its own files and pure libraries (zod); no apps, React, React Native, Next, Expo, Supabase, Node built-ins or `fetch` |

Inside a feature the same idea holds: `model` < `api` < `hooks` < `components` < `screens` < `index.ts`. A file inside a feature never imports its own `index.ts` (that makes a cycle).

Data access: `@supabase/*`, the data-access modules and the global `fetch` are allowed only in `src/lib/` and in a feature's `api/`. Everything else gets data through hooks (the phone) or as props (the web). The data-access modules are `src/lib/supabase*` and everything in `src/lib/data/` in both apps, plus the ones an app names in its ESLint config (`dataModules`: the phone's `src/lib/db.ts` and `src/lib/functions.ts`). A new wrapper that hands out a client goes in `src/lib/data/` (W37). The panel's server readers, which read with their own client and return plain values (the signed-in staff member, the feature switches), are listed as `serverModules`: routes may import them as well, components, screens and hooks may not (ADR 0088).

Apps never import each other, never reach into `packages/shared/src/...` (import `@ig-skool/shared`), and never leave their folder with `../..`.

### How the rules are checked

The rules are code in [`tooling/eslint-plugin`](../tooling/eslint-plugin), used by each package's `eslint.config.mjs`:

- `@ig-skool/app-boundaries` in `apps/mobile` (routes in `app/`) and `apps/web` (routes in `src/app/`).
- `@ig-skool/shared-purity` in `packages/shared`.

They run in `pnpm lint`, so the CI `checks` job fails on a violation. Test files (`*.test.*`, `__tests__/`, `__mocks__/`) and config files may import across layers, but not into another app. `tooling/eslint-plugin/test/` has rule tests and fixtures: files with known violations that are linted with each package's real config, so the test fails if a config stops enforcing the rules. The error message of each rule says what to do instead.

## Environment and feature switches

- Each app reads environment variables in one place: `src/lib/env.ts`. It lists every variable by name (Expo and Next.js only inline `EXPO_PUBLIC_*` and `NEXT_PUBLIC_*` written out in full), validates them with zod, and exposes `env` with one group per outside service, such as `env.supabase` and `env.turnstile`. A group is `null` when any of its variables is missing: that feature is off. A malformed value (a URL that is not one) throws at start-up with the variable's name and never its value. Other code reads `env`, never `process.env`. The functions get their own `env.ts` in `supabase/functions/_shared` (W03), built on the same helpers.
- `presentValue` and `serviceConfig` in `packages/shared` do the "blank means missing" and "all or nothing" parts, so the apps and the functions agree.
- Feature switches are `app_settings` rows with keys `feature.<name>` and a JSON boolean. `packages/shared` lists every switch with its default in `FEATURE_DEFAULTS`, and `readFeatureSwitches(rows)` turns the rows into a typed object. `isFeatureOn(switches, name, { requires: env.x !== null })` is the single check: a feature is on only when its switch is on and its service is configured. A feature that is off shows no entry point.

## Errors

- `AppError` in `packages/shared` has a `code` from `ERROR_CODES` and the matching HTTP status.
- Functions answer failures with `toErrorBody(error)`: `{ error: { code, message } }`. Anything that is not an `AppError` becomes `internal` with no details.
- Apps read a failed answer with `fromFailedAnswer` (a function that is missing or down is `unavailable`) and turn any thrown value into an `AppError` with `toAppError`.
- Screens show the words of `strings.errors[code]` with a short code for support ([`ERROR_CODES.md`](ERROR_CODES.md), [`adr/0138`](adr/0138-error-codes-people-can-read-out.md)): `showError(error)` on the phone, `failureOf(error)` in a server action and `shownFailure(result)` on the page. A fault on our side goes to `logger.error` once, with the reference the person sees. Never show `error.message` to a user.

## Supply chain

- `pnpm install --frozen-lockfile` in CI. pnpm waits a day after a version is published before installing it (`minimumReleaseAge` in `pnpm-workspace.yaml`); an exact version may be listed in `minimumReleaseAgeExclude` only with a reason.
- Install scripts run only for packages listed as `true` under `allowBuilds`; with `strictDepBuilds` any new package with a build script fails the install until someone reviews it and adds a line.
- The `supply-chain` job checks that every GitHub Action is pinned to a full commit SHA (the tag goes in a comment) and runs `pnpm audit --audit-level high`. An advisory with no fix may go in `auditConfig.ignoreGhsas` with a comment giving the reason and the review date.
  When only a transitive package has the fix, it goes in `overrides` in `pnpm-workspace.yaml` with its advisory, the reason and the review date.
- The Expo release tool (`eas-cli`) is not a workspace package: it has its own lockfile in `scripts/app-update/eas-cli` with the same rules, audited by the same job (docs/adr/0146).
- Workflows declare `permissions: contents: read` and widen it per job only when needed; checkouts do not keep credentials.
- Two code scans run on every pull request and weekly: `code scan` (Semgrep, `tooling/code-scan/run.sh`; it also runs on your own machine) and, only while the repository is public, CodeQL (docs/adr/0180). CodeQL scans JavaScript, TypeScript and the workflows. A new high alert fails the `CodeQL` check: fix the code, never dismiss or exclude the alert. The code-scanning alerts API answers 403 in the agents' workspace, so read the findings from the check run's annotations: find the id with `gh api repos/ahmedhisham1291/ig-skool/commits/<sha>/check-runs --jq '.check_runs[] | "\(.id) \(.name) \(.conclusion)"'`, then `gh api repos/ahmedhisham1291/ig-skool/check-runs/<id>/annotations`.
- Dependabot opens grouped updates weekly, at most 5 pull requests at a time, after a 3-day cooldown.

## Recipes

### Add a feature

1. Create `src/features/<name>/` with the folders you need and an `index.ts` that exports only what routes or other features use.
2. Put types and zod schemas in `model/`, data access in `api/` (with `api/keys.ts` for query keys), hooks in `hooks/`, and screens in `screens/`.
3. Add the route file that renders the screen (`app/...` on the phone, `src/app/...` on the web). It imports from `@/features/<name>` only.
4. Add its text to `strings.ts`. If it can be switched off, add a line to `FEATURE_DEFAULTS` and hide its entry point when `isFeatureOn` is false.
5. Tests next to the code: logic in `model/`, hooks and screens with Testing Library.

### Add a screen to the phone gallery and the screenshots

1. Split the screen into a `XView` that takes plain props (state, callbacks, `initial` values, `validateOnMount` for error states) and a `XScreen` that wires the hooks to it.
2. List its states in the feature's `screens/gallery.tsx` as `GalleryEntry` objects (`id`, `title`, `group`, `render`) with mock data only, export the list from the feature's `index.ts`, and add it to `apps/mobile/src/gallery.ts`. Kit components go in `src/ui/gallery/kit.tsx`.
3. `pnpm --filter @ig-skool/mobile screenshots` exports the app for the web with the gallery on and writes `apps/mobile/.screenshots/png/<id>.png` at 390 by 844 (`-- <id> ...` for some, `--no-export` to reuse the last export). CI uploads them as the `mobile-screenshots` artifact. Look at each picture next to `docs/DESIGN.md`; put the main ones in `docs/screenshots/mobile/`.
4. `src/__tests__/gallery.test.tsx` renders every entry, so a broken state fails the tests.

### Add a screen to the web gallery

1. List its states in the feature's `screens/gallery.tsx` as entries made with `galleryEntry(id, render)` from `src/ui/gallery/entry.ts`, with mock data in `model/gallery-mocks.ts` and mock server actions in `api/mock-actions.ts` (they call `guardGallery()` from `src/lib/gallery.ts`). Export the list from the feature's `index.ts` and add it to `apps/web/src/gallery.ts`; add the title to `strings.gallery.screens`.
2. The panel frame (`PanelShell`) and the mock users, `mockSignOut` and `mockDone` come from `@/features/panel`. Kit demos live in `src/ui/gallery/`.
3. `src/gallery.test.ts` checks that every title in `strings.ts` has exactly one entry; `pnpm --filter @ig-skool/web screenshots` captures them.

### Add a lesson lab

1. Put the self-contained page at `content/<year>/<unit>/<lesson>/lab.html` (inline CSS and JS, no network, under 300 KB). It may send only `{"type":"lab-progress","done":n,"total":n}`.
2. Run `node tooling/labs/labs.mjs` and commit the three generated files it writes (docs/adr/0034). CI fails while they are out of date.
3. In the web panel, pick the lab (`y<year>-<lesson folder>`) in the lesson editor, or put `lesson.lab_slug` in the lesson pack.

### Remove a feature

1. Delete `src/features/<name>/` and its route files.
2. Delete its lines in the registries: `strings.ts`, `FEATURE_DEFAULTS`, navigation lists.
3. Run `pnpm lint typecheck test`: anything still importing it fails here. If other features break, they were using its `index.ts`; move what they need to `src/lib`, `src/ui` or `packages/shared`.
4. Data in the database stays until a migration removes it (forward-only).

### Add an Edge Function

1. `supabase/functions/<name>/` with `index.ts` (guard, parse, call, respond), `logic.ts` (pure, covered by tests) and `schema.ts` (zod, unknown fields refused).
2. Use the shared guard, `check_rate_limit()` and `toErrorBody` from `functions/_shared`. Take the caller's id from the session.
3. Deno tests for the happy path, bad input, the wrong role, another family's ids, a weak session, a repeated call and oversized input.
4. Call it from the app through a feature's `api/`, reading failures with `fromErrorBody`.

### Add a table

1. A new migration (never edit a merged one) with the table, its RLS policies (deny by default, `strong_session()` restrictive policy) and indexes.
2. pgTAP tests that prove who can and who cannot read and write it.
3. Regenerate the database types in `packages/shared` and use them in the feature's `api/`.

### Add an outside service

1. Add its variables to `CLAUDE.md`, the `.env.example` files and `docs/SETUP.md` (who creates the account, where the keys go).
2. Read them in the `env.ts` of the app or the functions as one `serviceConfig` group, so a missing variable turns the feature off there.
3. Put the service behind a small interface with a real and a mock implementation, chosen by that group. Tests use the mock.
4. If it ships a client SDK, record the choice in an ADR. No analytics or advertising SDKs.
