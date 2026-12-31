# How app fixes reach phones

Three kinds of change, three ways to the phones. None of them needs your Mac once the one-time
steps below are done.

| What changed | How it reaches the phones | When |
| --- | --- | --- |
| **Lessons** (`content/`) | The "Publish lessons" workflow puts them on the server. | Test: at once after the merge. Production: by itself after a green test run and CI (docs/adr/0121). |
| **The app's JavaScript** (screens, texts, fixes in `apps/mobile/src`, `packages/shared`, the bundled lesson labs) | The **"App update"** workflow sends an over-the-air update (EAS Update). | Test: by itself after every merge. Production: by itself after a green test update and CI, while automatic deploys are on (docs/adr/0121), or by hand; your approval is asked only while the environment `production` has a required reviewer (see "One-time steps"). |
| **The app's native side** (a new native library, `app.config.ts`: plugins, permissions, name, icon; an Expo SDK upgrade; `eas.json`) | Only a **new build** can carry it: the **"App build"** workflow (or the Mac script). | By hand. The "App update" run says when a build is needed and why. |

A phone checks for an update when the app starts, downloads it, and uses it from the next start.
So after an update: open the app, close it fully, open it again.

## Release order: server first, then app

The app and the server are updated separately, so for at least one release each Edge Function must
accept the app before it and the app after it. Functions refuse unknown fields (a security rule),
so an app that sends a new field needs a server that already knows it:

1. the server change merges and is deployed (test: "Deploy test server", by itself; production:
   "Production environment", by itself once CI has passed, docs/adr/0083 and 0091; automatic
   deploys are on since 21 December 2026, and with them off it is run by hand);
2. only then the app update or build that uses it goes out.

A server change that removes or renames something the app sends waits until every phone has the
app that no longer sends it.

**Server check.** "App update" and "App build" check this before they send anything
(`scripts/app-update/server-check.mjs`, docs/adr/0068, 0075): the server's commit is the head of
the latest successful run of "Deploy test server" (or "Test environment") for test, and of
"Production environment" for production, counting only runs whose deploy step ran (a green run
without the access token deployed nothing). The server holds a commit's server code when the
newest commit that touched each server path is in the deployed commit's history (no file lists,
so any number of lesson merges in between is fine). If server files (`supabase/functions/`,
`supabase/migrations/`, `packages/shared/src/`, `supabase/config.jsonc`) changed after it, the run
stops with what to run.
A test run waits, up to 15 minutes, only while a "Deploy test server" run is queued or in progress.
A production app run never waits for the server; "Publish lessons to production" and the "Production panel" check
(docs/adr/0083) wait only while a "Production environment" or "Production follows CI" run on
`main` is queued, waiting for approval or deploying (docs/adr/0091); the panel check first waits
for CI of its commit, whatever the commit changed, and is red unless CI passed.
Each look reads every deploy run once, so "deployed" and "still running" come from the same answer
(two reads once missed a deploy that finished between them: "App update" on d2e50ee, W110); and
when a running deploy has finished, it looks three more times, 5 seconds apart, before it says
"behind" (`server-check.settling`), because GitHub lists a finished run a few seconds late. The
generated lab list `packages/shared/src/labs/slugs.generated.ts` is not server code (the server
checks lab slugs by pattern only), so a lesson merge that adds a lab does not wait for a deploy.
When GitHub cannot be read the run stops and says so: start it again.

**CI check (production only).** Before the server check, a production update or build needs a green
CI of its commit (the job "CI passed for this commit", docs/adr/0091). A run started by "Production
follows test" passes in seconds. A run by hand while CI is still running stops after two minutes
with a red line: start it again once CI is green on the newest commit (Actions, CI). An update
stopped this way is also sent by itself when CI passes, while automatic deploys are on. The actions
`rollback` and `check` do not look at CI, so a bad update can be undone at any time.

## What the workflows do

**App update** (`.github/workflows/app-update.yml`, script `scripts/app-update/release.sh`):

- After a merge to `main` that touches the app (`apps/mobile`, `packages/shared`, the dependency
  files), it looks at what changed:
  - nothing that ships in the app (tests, docs): it does nothing;
  - something native: it sends **nothing** and the run summary says "a new build is needed" with
    the reason (for example "native package expo-camera was added");
  - only JavaScript: it works out the fingerprint of the app's native side and sends the update to
    the channel `test` only for platforms where a finished build on that channel has the **same
    fingerprint**. With no such build it sends nothing and says a new build is needed. So an update
    can never reach a build it does not fit (docs/adr/0064).
- The update is built with the values of the EAS environment `preview` (the test server) and named
  after the merged pull request's title.
- **Production**: "Production follows test" starts it by itself while automatic deploys are on
  ([`PRODUCTION_ENVIRONMENT.md`](PRODUCTION_ENVIRONMENT.md), "What follows test by itself"); while no
  production build can run the code it sends nothing and says so. By hand: Actions, "App update", Run workflow, branch `main`, action `update`, target
  `production`, confirm `production`. While the environment `production` has you as required
  reviewer, GitHub then waits for your "Approve and deploy"; without it the update goes out at once. It checks the
  same fingerprint rule against production builds, and refuses if the EAS environment `production`
  holds the test server's address.

**App build** (`.github/workflows/app-build.yml`): Actions, "App build", Run workflow, branch
`main`, target `test` (or `production` with confirm `production`, and your approval while one is asked). It starts
`eas build --platform ios --non-interactive --auto-submit` on EAS with the credentials already
stored in the EAS project; the build takes 20 to 60 minutes on expo.dev and goes to TestFlight by
itself. Apple emails you when it is ready to test. With platform `android` and target `test` it
builds an Android APK of the same test app instead and sends it nowhere: see "Try the app on an
Android phone" below. With platform `android` and target `production` it builds the store app as
an App Bundle for Google Play and sends it nowhere ([`RELEASE.md`](RELEASE.md), "The Android store
build and its first upload to Google Play").

Both are off while the secret `EXPO_TOKEN` is missing: the run is green and says so.

**The Expo tool.** Both workflows run `eas-cli` from its own lockfile, `scripts/app-update/eas-cli`,
installed in a step that does not hold `EXPO_TOKEN` (docs/adr/0146). To move to a newer version:

1. in that folder set the exact version in `package.json`, look whether the overrides in its
   `pnpm-workspace.yaml` are still needed, and run `pnpm install`; a package with a new install
   script stops the install until it is reviewed there;
2. `pnpm audit --audit-level high` and `node_modules/.bin/eas --version` in the same folder, then
   the pull request;
3. after the merge: Actions, "App update", action `check`, target `test` (it sends nothing).

The tool is no part of the app: its folder changes neither the fingerprint nor what an update holds.

## The one-time steps, in order

1. **Expo access token** (expo.dev, phone browser is fine). Your account, Settings, **Access
   tokens**. Best: under "Robot users", **Add robot**, name `github`, role **Developer** (Expo's
   role that may make builds, publish updates and use the stored credentials; nothing more is
   needed), then create a token for it. If your account offers no robot users, create a
   **personal access token** on the same page instead. Copy the token; it is shown once.
2. **GitHub, the repository, Settings, Secrets and variables, Actions, New repository secret**:
   name `EXPO_TOKEN`, paste the token. It must be a **repository secret** (the list "Repository
   secrets" on that page): the automatic test updates cannot see a secret kept only in the
   environment `production`. Production runs read this same repository secret; the environment
   `production` needs **no copy of its own** (if it has one, that copy is used for production
   instead, so keep both the same or delete the environment copy). If you added `EXPO_TOKEN`
   before these steps existed, check where it is and that it is a robot or personal access token
   as in step 1.
3. Same page, **Variables** tab, New repository variable: `EAS_PROJECT_ID` = the line
   `EAS_PROJECT_ID=...` of your `ig-skool-test.env` (also shown as "ID" on the project page on
   expo.dev). It is public, not secret. If you saved it under the Secrets tab instead, that works
   too: the workflows read the variable first, then a repository secret of the same name.
4. expo.dev, the project `ig-skool`, **Environment variables**: the environment **Preview** must
   hold the test values: `EAS_PROJECT_ID`, `APP_NAME` = `IG-Skool Test`,
   `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` of the test project, and if you
   have them `EXPO_PUBLIC_WEB_URL`, `EXPO_PUBLIC_TURNSTILE_SITE_KEY`, `EXPO_PUBLIC_SENTRY_DSN`
   (visibility "Plain text"). Your first build (14 December) was made before the test and
   production split, so today these test values sit in **Production**: add them to Preview. Later,
   production step 13/14 puts the production project's values in Production
   ([`PRODUCTION_ENVIRONMENT.md`](PRODUCTION_ENVIRONMENT.md)). Running the Mac script for the test
   build once does this step by itself.
   **Check it** (sends nothing): Actions, "App update", Run workflow, action `check`, target
   `test`. The summary says whether Expo accepts the token, whether it opens the project, and
   which values step 4 still lacks. A wrong token ends red with one line ("Expo refused
   EXPO_TOKEN..."); the token itself is never shown.
5. For builds without the Mac: GitHub, Variables tab, `ASC_APP_ID` = App Store Connect, IG-Skool,
   App Information, **Apple ID** (a number). Not secret.
6. **One new test build**: Actions, "App build", Run workflow, target `test`. When the TestFlight
   email arrives, install **IG-Skool Test** from TestFlight. It is the same App Store app as your
   current build, so it replaces it on the phone.
   - If that run stops with "App Store Connect API Keys cannot be set up in --non-interactive
     mode", EAS has no App Store Connect key for the app yet. Make the build once with the Mac
     script instead (`bash ~/Downloads/ig-skool-test/iphone-testflight.sh`, answer yes to the App
     Store Connect key); after that the "App build" workflow works without the Mac.
   Until that build exists, every app merge ends green with "a new build is needed" and sends
   nothing: that is expected.
7. From then on every merge that changes the app's JavaScript reaches your phone by itself.

Production needs nothing more: the production job runs in the GitHub environment `production`
and uses the same `EXPO_TOKEN`. While that environment has you as required reviewer
([`PRODUCTION_ENVIRONMENT.md`](PRODUCTION_ENVIRONMENT.md) step 4), it asks for your approval.
Once the one-time steps for automatic deploys are done (they untick Required reviewers), nothing
asks: a production app update goes out by itself after a green test update and CI, or as soon as
someone starts the workflow from `main` with target `production` and types `production`. `EXPO_TOKEN` is a repository secret, so any workflow
in this repository can read it, and updates are not code-signed. Open, for you to decide
([`SECURITY_REVIEW.md`](SECURITY_REVIEW.md), "Before launch"): on expo.dev protect the channel
`production` (`eas channel:protect production`; the robot then needs the role **Release
Manager** to publish there), keep a separate production token as a secret of the environment
`production` only, or sign updates (code signing).

### Your current build (build 1, 14 December)

It was built with the `production` profile, so it listens on the channel `production` with the old
runtime version `0.1.0`, while it talks to the test server. It will **never** receive an update
from these workflows: test updates go to the channel `test`, and every update now carries the
fingerprint runtime version, which build 1 does not have. That is safe (it cannot get a production
update meant for real families), but it means: install the new test build (step 6) to get the
automatic fixes. Never submit a build named "IG-Skool Test" for App Store review.

## Try the app on an Android phone

No Google Play account is needed: the test app is built as an APK that installs straight from
expo.dev. It is the same app as "IG-Skool Test" on the iPhone: the same test server, the same
accounts, the same fixes.

1. GitHub (phone browser is fine), the repository, **Actions**, **App build**, **Run workflow**:
   branch `main`, target **`test`**, platform **`android`**. Leave confirm empty. Run.
2. Wait for the green tick (a few minutes), open the run, and read its summary: it has a link to
   the build's page on expo.dev. The build itself then takes about 15 to 45 minutes there.
3. On the Android phone, open that link and sign in to expo.dev if it asks (the page is private to
   your Expo account). When the build shows as finished, tap **Install** (or scan the page's QR
   code with the phone's camera).
4. Android asks whether your browser may install apps ("Install unknown apps"): allow it for this
   browser, go back, and install **IG-Skool Test**. If Google Play Protect warns that it does not
   know the app, choose to install anyway: the app is yours and not in the store yet.
5. Sign in with the same accounts as on the iPhone test app: your parent account on the test
   server ([`TEST_ENVIRONMENT.md`](TEST_ENVIRONMENT.md), step 9), then a child with "Code for a
   new device".

Nothing else is needed the first time: the first Android build makes the app's Android signing key
on EAS by itself and keeps it there for every later build (and, later, for Google Play).

Afterwards:

- **JavaScript fixes** reach the Android app by themselves after each merge, like the iPhone app
  ("App update" sends each update to every platform that has a build of the same native side):
  open the app, close it fully, open it again.
- **A new build** is needed only when "App update" says so (a native change): run step 1 again and
  install the new APK over the old one; the app keeps its sign-in.
- Screenshots and screen recording are blocked in the app on purpose (kids' videos and exams): the
  screen shows black in a screenshot. That is not a fault.
- Notifications on Android need the Firebase project and its two files in EAS ([`SETUP.md`](SETUP.md),
  "Push on Android: the Firebase project"); until then no push arrives on Android, and a build
  made before them needs to be built again.
- Anyone signed in to your Expo account can open the build page; the link alone is not enough. The
  run summary never shows the APK file's own address.

### The live app on an Android phone, without Google Play

The same run with target **`production`**, platform **`android-apk`** and confirm **`production`**
makes the live app as an APK (profile `production-apk`: the store app in another file format, same
live server, same channel `production`). Install it from its build page as in steps 2 to 4 above.
Uninstall "IG-Skool Test" first, and uninstall this APK before you install the app from Google
Play later: the three share one package. It gets the production updates by itself. Google Play
takes only the App Bundle of platform `android`.

## Undo a bad update

**Actions, "App update", Run workflow**, action **`rollback`**, target `test` (or `production`,
with confirm `production`, and your approval while one is asked). It undoes the latest update of that channel: the
phones go back to the update before it, or to the code inside their build when there is none
before (`eas update:rollback`). Leave "group" empty; to undo a particular update, paste its
"Update group" from the summary of the run that sent it (only an update of that channel is
accepted, and Expo allows undoing only the latest update of its runtime). As with an update,
phones switch after the app is opened and closed again. Then fix the code and merge; the next
update replaces the rollback.
