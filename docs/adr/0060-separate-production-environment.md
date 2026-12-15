# 0060. A separate production environment, kept apart by GitHub environment and by a mark in the project

Status: accepted (W54)

## Context

Until W54 everything hosted (the web panel on Vercel, the TestFlight build, the "Publish lessons"
workflow) pointed at one free test project (`ig-skool-test`), and the test setup relaxes settings
for convenience: demo lessons, a wildcard redirect address, no leaked password protection, no
CAPTCHA, Supabase's own email. The App Store release needs a production project that real families
use, which none of the test tooling may change by accident.

## Decision

1. **Secrets in a GitHub environment, with their own names.** Every production value lives in the
   GitHub environment `production`. Only two workflows name it: "Production environment" and
   "Publish lessons to production". The access token is `SUPABASE_PRODUCTION_ACCESS_TOKEN`, not
   `SUPABASE_ACCESS_TOKEN`: an environment secret with a repository secret's name would silently
   fall back to the test token when the owner forgets to add it. The project is
   `ig-skool-production` or the environment variable `SUPABASE_PRODUCTION_PROJECT_REF`. The
   environment's protection rules (only `main`, the owner as required reviewer) are set by the
   owner in the repository settings (docs/PRODUCTION_ENVIRONMENT.md); this repository cannot set
   them. The service keys keep the names of CLAUDE.md (`RESEND_API_KEY`, `MUX_TOKEN_ID`...): they
   exist only in that environment.
2. **A mark in the project.** The production workflow writes `app_settings`
   `deployment.environment = "production"` (not public). The test workflow and a test publishing
   run refuse a project with that mark (or named `ig-skool-production`); the production workflow
   refuses the test project by name, by `SUPABASE_TEST_PROJECT_REF`, by a `test` mark, and a
   project holding the seed's demo users; a production publishing run needs the mark. So a wrong
   reference id stops the run instead of loading demo lessons into production or relaxing its
   settings.
3. **Typed confirmation, never on push.** Both production workflows are `workflow_dispatch` only,
   run only from `main`, and stop unless the `confirm` input is the word `production`. A merge
   publishes lessons to the test project only. (Amended by 0083: once the owner sets the
   repository variable `PRODUCTION_PANEL_URL`, a merge that changes server code also starts
   "Production environment"; lessons and app releases to production stay by hand.)
4. **One shared script library.** `scripts/lib/hosted.sh` holds what both environments do the same
   way (Management API, migrations, functions, generated secrets, templates, the admin);
   `scripts/test-env/configure.sh` and `scripts/prod-env/configure.sh` hold only their
   differences. The publishing steps are one composite action (`.github/actions/publish-lessons`)
   used by both publishing workflows.
5. **Narration is copied, not recorded again.** Kept recordings live in each project's private
   `narration` bucket under `<lesson>/<hash of the text>.mp3`. The production publishing run first
   copies the ones production lacks from the test project (read only), so the same hash finds the
   same recording, and the render cache (by hash, shared by both workflows) makes the same video.
6. **The phone app: one store app, two EAS environments.** The bundle id stays `com.igskool.app`
   (the default of `app.config.ts`, fixed by the first TestFlight upload). The test build moves to
   the EAS environment `preview`, the new profile `test` (update channel `test`, name
   "IG Skool Test"); EAS environment `production` and channel `production` hold only production
   values. Custom EAS environments need a paid Expo plan, so the built-in `preview` carries test.

## Consequences

- The owner adds the `production` environment and its secrets by hand once; until then the
  production workflows fail at their first step and nothing else changes.
- The test TestFlight build made before W54 sits on channel `production`; once production updates
  are published it follows them. Install a new test build (`bash iphone-testflight.sh`).
- The copy step gives the production job the test token (read use only). Unticking
  `copy_narration` removes it.
