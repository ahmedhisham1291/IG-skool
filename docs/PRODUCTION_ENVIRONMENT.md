# Production environment

The production environment is what real families use: its own Supabase project
(`ig-skool-production`), the website and web panel at **https://ig-skool.com**, the App Store build of
the phone app, and the lessons published to it. It is set up like the test environment
([`TEST_ENVIRONMENT.md`](TEST_ENVIRONMENT.md)): you create the accounts and paste keys, one workflow
does the rest, and it is safe to run again. It shares nothing with the test project: other project,
other secrets, other app settings. Why it is built this way: [`adr/0060`](adr/0060-separate-production-environment.md).

Each step below is marked **you** (only you can do it, signed in to your own accounts) or
**automatic** (a workflow or script does it). The publisher is Ahmed Hisham, an
individual (Giza, Egypt, support@ig-skool.com); emails go out from the domain ig-skool.com once you confirm it.

## Accounts and plans

Prices change: check each one on the provider's pricing page before you choose. Nothing here is
bought by the repository or by the workflows.

| Account | Needed for | Plan |
| --- | --- | --- |
| Supabase | The production project | **Paid plan (Pro or above), check the current price.** Production refuses to finish on the free plan: leaked password protection needs a paid plan, free projects pause after a week without use and have no daily backups. Point-in-time recovery is a paid add-on. The password lock hook needs the Team plan (optional). Billing is per organisation: a separate organisation for production keeps the free test project free. |
| Resend | The emails: sign-up codes, password reset, weekly reports | **Pro ($20 a month for 50,000 emails in December 2026) before the public launch**: the free plan stops at 100 emails a day, so the 101st parent of a day gets no code. Needs the domain ig-skool.com (you add DNS records where the domain is registered). |
| Vercel | The web panel | Vercel's free Hobby plan is for personal, non-commercial use; a business app needs a paid plan. Check the current terms and price. |
| Cloudflare | Turnstile, the robot check | Free plan. |
| Mux | Lesson videos | Pay as you go; check the current price (docs/CONTENT_PIPELINE.md, "What it costs", has the figures read in December 2026). |
| Expo (EAS) | App builds and updates | The free plan has a monthly build allowance; check the current limits. |
| Apple Developer Program | The App Store | Yearly membership (you have it). |
| Sentry | Error reports (optional) | Free tier; check the current limits. |
| Twilio | WhatsApp codes | **Not at launch.** Parents sign in with email and password, staff use an authenticator app. |
| ElevenLabs | Narration | Not needed for production: the recordings are copied from the test project (step 12). |

## What works when a service is missing

Checked in the code (`supabase/functions/_shared/env.ts`, `second_step.ts`, the phone app's
`features/auth/model/route.ts` and `api/auth.ts`, `invite-teacher`), not assumed:

| Missing | What a real parent or staff member can and cannot do |
| --- | --- |
| **Resend** (email) | **A parent cannot finish signing up with an email and password.** Sign-up asks for the 6-digit code sent to the email address, and without your own email sender Supabase's built-in email delivers only to the members of your Supabase organisation (a few an hour). No password reset either, no teacher invitation (it is an email), no weekly report, no "your second step was reset" email. A parent **can** sign up with Apple or Google (once those are set up in Supabase, see step 15) because those addresses are already confirmed. So Resend is the first thing to set up. |
| **Twilio** (WhatsApp) | Nothing is lost at launch. WhatsApp is not offered; parents sign up with a code by email and sign in with email and password only (docs/adr/0132). Staff add an **authenticator app** and give its code at every sign-in. This needs `SECOND_STEP_KEY`, which the workflow makes by itself. A staff member who loses the phone with the authenticator asks you; an admin resets it in the panel after checking who they are. Children never need WhatsApp: they sign in with the 8-digit code from the parent's app. |
| **Turnstile** | The workflow refuses to run (`prod-env.turnstile_secret_missing`): parents sign in with a password alone, so production is never set up without the robot check (docs/adr/0132). |
| **Mux** | Notes, quizzes and chapter exams work, but no video plays, and "Publish lessons to production" keeps the lessons as drafts: production never publishes a lesson without its video. |
| **Sentry** | Everything works; errors are only in the Supabase logs and Expo's crash reports. |
| **Expo push** (`EXPO_ACCESS_TOKEN`) | Everything works; notifications stay in the in-app inbox, nothing pops up on the phone. |

## The steps, in order

### A. Email first

1. **You.** resend.com: sign up, Domains, Add domain, `ig-skool.com`. Resend shows DNS records
   (SPF, DKIM): add them where the DNS of ig-skool.com is kept, then wait for "Verified". API Keys,
   Create API key, permission "Sending access", domain ig-skool.com. Copy the key. Choose the
   sender, for example `IG-Skool <no-reply@ig-skool.com>`.

### B. The project and its secrets on GitHub

2. **You.** Supabase dashboard, New organisation (for example `ig-skool`), choose the **paid
   plan** (check the current price). New project in it: name **`ig-skool-production`** exactly,
   region Frankfurt (Central EU), a strong database password kept in your password manager. Wait
   until it is active.
3. **You.** Supabase, your avatar, Access Tokens, Generate new token, name `github production`.
   Copy it. (A token reaches every project you can open; keeping it only in the production
   environment means only the production workflows ever hold it.)
4. **You.** GitHub, the repository, Settings, Environments, **New environment**, name
   `production`, Configure environment:
   - "Deployment branches and tags": "Selected branches and tags", Add rule, `main`.
   - "Required reviewers": tick it and add yourself for now (each production run then waits for
     your "Approve and deploy"). Untick it when you turn on automatic deploys ("One-time steps for
     automatic deploys" below says why).
   - **Environment secrets**, Add environment secret, one by one:
     `SUPABASE_PRODUCTION_ACCESS_TOKEN` (step 3), `RESEND_API_KEY` (step 1).
   - **Environment variables**, Add environment variable: `EMAIL_FROM` = `IG-Skool <no-reply@ig-skool.com>`.
   - Only if the project is not named `ig-skool-production`: the variable
     `SUPABASE_PRODUCTION_PROJECT_REF` = the reference id (Project Settings, General).

### C. The robot check and the web panel

5. **You.** dash.cloudflare.com, Turnstile, the widget "IG-Skool production"
   (it exists since 26 December 2026; its site key is in [`SETUP.md`](SETUP.md), "CAPTCHA"), the
   panel's domain among its hostnames, mode "Managed". Once the panel and an app build carry the
   site key, add the secret key to the GitHub environment `production` as the secret
   `TURNSTILE_SECRET_KEY`: the next run of the workflow, an automatic one included, switches the
   check on.
6. **You.** Vercel, the project `ig-skool`: the panel at https://ig-skool.com.
   - If that project today points at the **test** project, first give test its own panel: Add New,
     Project, import `ig-skool` again, name `ig-skool-test`, Root Directory `apps/web`, the test
     project's `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`; deploy, and run the
     "Test environment" workflow once with its address as `panel_url`.
   - Then in the `ig-skool` project: Settings, Environment Variables, set
     `NEXT_PUBLIC_SUPABASE_URL` (the production address, `https://<reference id>.supabase.co`),
     `NEXT_PUBLIC_SUPABASE_ANON_KEY` (production's publishable key: Project Settings, API Keys),
     `NEXT_PUBLIC_TURNSTILE_SITE_KEY` (step 5). Leave `WEB_GALLERY` empty. Deployments, the latest,
     Redeploy.

### D. The one run

7. **You, then automatic.** GitHub, Actions, **"Production environment"**, Run workflow (branch
   `main`): `confirm` = `production`, `panel_url` = `https://ig-skool.com`, `admin_email` =
   the email you will sign in to the panel with. Approve the run when GitHub asks (step 4). It
   takes about 5 to 10 minutes and does, each part only when needed:
   - applies every migration (tables, security rules, storage buckets, scheduled jobs, the guardian
     consent text, `free_period` on) and deploys every Edge Function;
   - makes `SECOND_STEP_KEY` (authenticator apps) and `CRON_SECRET` (scheduled jobs) on the runner
     and stores them; nobody sees them, and a second run keeps them;
   - sets the keys you gave (Resend, Turnstile, and later Mux, Sentry, Expo push) as function
     secrets; `SENTRY_ENVIRONMENT=production`; video uploads only from the panel's address;
   - sets the sign-in rules: the strict values listed under "Test and production" below, Resend
     as the email sender, the email templates, the robot check;
   - marks the project as production, so the test workflows refuse it;
   - invites `admin_email` and makes it the admin. **No demo lessons and no demo users.**
   The run summary (Actions, the run, Summary) lists what is still off. A red run ends with one
   line saying what to do; fix it and run again.
8. **You.** Open the invitation email, set a password (8 characters or more, with a capital letter and a special character, typed twice), sign in at
   https://ig-skool.com/sign-in, add an authenticator app. You are the admin.

### E. Video

9. **You.** mux.com: a **new environment** "Production" (never the test one: the webhook removes
   assets no lesson points at). In it: an access token with Mux Video read and write, a video
   signing key, and Settings, Webhooks, `https://<reference id>.supabase.co/functions/v1/mux-webhook`
   (details: [`SETUP.md`](SETUP.md), "Video with Mux", steps 2, 3 and 5). Add the five values to
   the GitHub environment `production` as secrets: `MUX_TOKEN_ID`, `MUX_TOKEN_SECRET`,
   `MUX_SIGNING_KEY_ID`, `MUX_SIGNING_PRIVATE_KEY` (as Mux shows it), `MUX_WEBHOOK_SECRET`.
10. **You, then automatic.** Run "Production environment" again (same inputs). It sets the Mux keys.
11. Optional, **you**: Sentry (SETUP.md, "Monitoring", step 1): its DSN as the environment
    **variable** `SENTRY_DSN` (a DSN is not secret) and on Vercel as `SENTRY_DSN`. Expo push: an
    Expo access token as the environment secret `EXPO_ACCESS_TOKEN`, plus the Apple push key in
    EAS (SETUP.md, "Notifications", step 1). Run the workflow again after adding them.

### F. Lessons

12. **You, then automatic.** GitHub, Actions, **"Publish lessons to production"**, Run workflow
    (branch `main`): `confirm` = `production`, leave the rest. First tick "Only say what a run
    would do" once to read the plan in the summary; then run it for real. It:
    - copies every narration recording the test project keeps
      (reading only) into production's private `narration` bucket, so the same voice is used and
      **no ElevenLabs credit is spent** (a recording is found by the lesson folder and the hash of
      its script, so it fits as long as the script did not change since it was recorded);
    - imports each pack, renders the video (reused from the cache when the test run already made
      it), uploads it to the production Mux, and publishes each lesson once its video is ready.
    Untick "copy narration" to skip the copy (the test token is then not used); lessons without a
    recording get a video with captions and no voice. Later lesson changes reach production by
    themselves while automatic deploys are on, as they are since 21 December 2026 ("What follows
    test by itself" below); with them off, run this workflow again.

### G. The phone app

13. **You.** Make `ig-skool-production.env` in `~/Downloads/ig-skool-production/` (next to
    `iphone-testflight.sh`), with public values only:

    ```
    EXPO_PUBLIC_SUPABASE_URL=https://<reference id>.supabase.co
    EXPO_PUBLIC_SUPABASE_ANON_KEY=<production publishable key>
    EXPO_PUBLIC_WEB_URL=https://ig-skool.com
    EXPO_PUBLIC_TURNSTILE_SITE_KEY=<site key of step 5>
    EAS_PROJECT_ID=<the same line as in ig-skool-test.env>
    ```

14. **You, then automatic.** Mac, Terminal: `bash ~/Downloads/ig-skool-production/iphone-testflight.sh production`,
    type `production` when asked. It refuses an address that is the test project's, sets the EAS
    environment `production`, and builds the profile `production` (update channel `production`)
    and sends it to TestFlight. The app is the same App Store app as the test builds:
    bundle id **`com.igskool.app`** (the default in `apps/mobile/app.config.ts`, fixed by the first
    TestFlight upload). Test builds are named "IG-Skool Test" on the phone: never submit those for
    review. Instead of the Mac, the "App build" workflow (target `production`, confirm `production`) can
    make this build once its one-time steps are done. JavaScript-only fixes later go out by
    themselves while automatic deploys are on (since 21 December 2026), or with "App update" by hand, target `production` ([`APP_UPDATES.md`](APP_UPDATES.md), "How app fixes reach phones").

### H. Sign-in with Apple and Google, and the store review

15. **You.** Supabase, production project, Authentication, Sign In / Providers: Apple and Google
    with their keys ([`RELEASE.md`](RELEASE.md), step 5). The App Store requires Sign in with
    Apple wherever Google is offered. Optional: the first release hides both buttons and keeps both
    providers off; turn them on together as [`adr/0125`](adr/0125-first-store-release.md) says.
16. **You.** The review family: [`RELEASE.md`](RELEASE.md), step 7. No review switch is needed: the
    review parent signs in with email and password. Leave `REVIEW_ACCOUNT_EMAIL` and
    `REVIEW_ACCOUNT_CODE` unset. The production workflow's summary says when the switch is on.

## One-time steps for automatic deploys

**Automatic deploys are on since 21 December 2026.** The variable of step 6,
`PRODUCTION_PANEL_URL`, is set to `https://ig-skool.com`: you do not need to add it again. The
steps stay here for a new repository, or to turn automatic deploys on again after you turned them
off. The variable does not show whether steps 2 to 5 are done: if you are not sure about one, open
the page it names and look.

With these steps done, every merge to `main` keeps production up to date by itself: when CI has
passed on the newest commit of `main` and that commit holds server code production does not run
yet, "Production follows CI" starts "Production environment", which updates the production server
(migrations, then functions, the same script as a run by hand), and the panel at
https://ig-skool.com switches to the new version only after that, so the panel never runs
ahead of its server. A merge that changes only the website or the panel also goes live only after CI
has passed for it, about 12 minutes after the merge. Why it is
built this way: [`adr/0083`](adr/0083-production-follows-main.md) and
[`adr/0091`](adr/0091-production-deploys-only-after-ci.md).

**What follows test by itself.** The same switch also covers lessons (with their videos and labs)
and app updates ([`adr/0121`](adr/0121-production-follows-test.md)). "Production follows test"
starts the production run once all of this is true for the newest commit of `main`: the newest
test run after a merge is green and holds every change, CI passed, and the production server holds
the commit.

| | Test | Production |
| --- | --- | --- |
| Server, settings, panel | By itself | By itself, after CI |
| Lessons, videos, labs | By itself | By itself, after a green "Publish lessons" and CI |
| App fixes (JavaScript) | By itself | By itself, after a green "App update" and CI; nothing is sent until a production build exists that can run them |
| App builds, TestFlight, store submissions | By hand | By hand (they cost money or need a store review) |
| ElevenLabs voice API | By hand | By hand (it spends credits) |

When "Publish lessons" (test) is red, production gets no lessons until a later test run is green;
that run then brings everything that is missing. When the production run itself is red, it is not
repeated for the same commit: the next merge whose CI passes tries again, or start it by hand. Each
"Production follows test" run says in its summary what it started, or why it started nothing.
After you undo a production app update by hand, it is not sent again until the app changes again.

**Runs by hand need a green CI too** (since 28 December 2026). "App update" and "App build" for
production and "Publish lessons to production", a dry run included, first ask whether CI passed for
the newest commit of `main`. While CI is red or still running they stop within about two minutes and
send nothing; start them again once it is green (Actions, CI). Undoing an app update (`rollback`)
and the token check (`check`) do not ask.

**What this means, in plain words.** After the last step, every change to the database that is
merged into `main` reaches the production database by itself, with real families' data in it, and
no person approves it. One thing stands in between: CI (the automatic tests) must have passed for
that exact commit. A commit whose CI failed is never deployed (the "Production follows CI" run is
red); a commit whose CI was cancelled because a newer merge came in right after it is carried by
the next commit whose CI passes, even when that next commit changes no server file. What does not
stand in between: `main` is not protected, so a pull request can be merged while its checks are
still red or running. Its own CI then runs again on `main`, and production waits for that run, but
a mistake the tests do not catch still goes out. Changes to the website and the web panel alone wait
for CI in the same way (since 28 December 2026; before, they went live within minutes, tested or
not): the check that Vercel waits for turns green only after CI passed for that commit. Step 4
closes the first gap; nothing replaces a backup (step 5).

On a new repository, do them after step 8 above, in this order. Until step 6 is done, nothing happens by itself: after
each merge, CI runs, then a green "Production follows CI" run says that automatic deploys are off,
and each merge leaves a green "Production panel" run with the same note.

1. Check that your first run of "Production environment" (step 7 above) is green.
2. GitHub, the repository, **Settings**, **Environments**, `production`. Under "Deployment
   protection rules", untick **Required reviewers**, then click **Save protection rules**. Leave
   "Deployment branches and tags" on `main`.
3. Vercel, the project **`ig-skool`** (not `ig-skool-test`), **Settings**, **Build and
   Deployment**, the section **Deployment Checks**, click **Add Checks**. Choose **GitHub**, search
   for `Production server holds this commit`, select it and add it.
4. A rule on `main` (strongly advised; only you can make it, it is a repository setting). GitHub,
   the repository, **Settings**, **Rules**, **Rulesets**, **New ruleset**, **New branch ruleset**.
   Ruleset name: `main`. Enforcement status: **Active**. Under "Target branches", **Add target**,
   **Include default branch**. Under "Rules", tick **Restrict deletions**, **Block force pushes**,
   **Require a pull request before merging** (leave "Required approvals" at 0, so the agents can
   still merge alone) and **Require status checks to pass**; inside it tick **Require branches to
   be up to date before merging**, then **Add checks** and add each of: `checks`, `web-build`,
   `mobile-bundle`, `db`, `e2e (turnstile off)`, `e2e (turnstile on)`, `functions`, `secrets`,
   `content-pipeline`, `supply-chain`, `code scan`, `codeql (actions)`, `codeql (javascript-typescript)`
   (leave the last two out while the repository is private).
   Click **Create**. What it changes: GitHub refuses to merge a pull request until all those
   checks are green on its newest commit and that commit contains everything on `main`. The
   agents merge through GitHub's REST interface, which then answers "405" or "409" when a check is
   red, still running, or `main` moved on; their instructions (CLAUDE.md, "How to work") already
   say to rebase on `main`, wait for green and merge again, so they only wait longer when several
   merge at the same time. Dependabot's pull requests wait for the same checks. If a check is
   renamed in `ci.yml` later, change this list too, or merges will wait for a check that never
   comes.
5. A backup you can return to: Supabase dashboard, the production project, **Database**,
   **Backups**: daily backups must be listed (paid plan), and turn on **Point in time recovery**
   if losing up to a day of answers is not acceptable ("Before you invite real families" below).
   From the next step on, a bad migration reaches real data with nobody in between.
6. GitHub, the repository, **Settings**, **Secrets and variables**, **Actions**, the
   **Variables** tab, **New repository variable**. Name: `PRODUCTION_PANEL_URL`. Value:
   `https://ig-skool.com` (no slash at the end). Click **Add variable**. This turns
   automatic deploys on. (Done here: on since 21 December 2026.)

**How to see that it works.** After the next merge that changes server code, once its CI is green
(about half an hour): GitHub, **Actions**, "Production follows CI" shows a green run that says
"production is updated now", "Production environment" shows the run it started, green with its
"deploy" job ticked, and "Production panel" for the same commit is green right after it. In Vercel, `ig-skool`,
**Deployments**: the newest production deployment becomes **Current** only once that check has
passed. After a merge that changes only lessons, the website or the panel, "Production panel" is
green right after CI, about 12 minutes after the merge, and the new version is live. When merges
follow each other quickly, it takes longer (CI on `main` tests one merge at a time), and a merge in
between shows a cancelled "Production panel": the next one brings its changes.

**About step 2 (the approval).** With "Required reviewers" ticked, every automatic run stops and
waits for your "Approve and deploy" in GitHub, and the new panel waits with it: nothing breaks, but
nothing happens by itself either, and after 45 minutes of waiting for it "Production panel" turns
red (that version of the panel is then skipped; the next merge brings it). Unticking it is what makes production
automatic. What it costs: the runs you start by hand ("Publish lessons to production", and
"App update" or "App build" with target `production`) no longer wait for your click either. They
still run only from `main` and only after someone types `production`, and only people who can
merge to this repository can start them.

**When CI fails or a production deploy fails.** The panel stays on the version that matches the
server (families see no broken pages). After a failed CI, "Production panel" is red too and that
version of the website is skipped, also when the merge changed only the website; the next merge whose
CI passes brings it. A failed CI that holds a server change back makes the
"Production follows CI" run red; a failed deploy makes the "Production environment" run red with
one line saying what to do. The morning and night reviews read both. The next merge whose CI
passes tries again, or start "Production environment" by hand (branch `main`). **To turn
automatic deploys off**, delete the variable `PRODUCTION_PANEL_URL` (step 6): merges then send
nothing to the server, no lessons and no app updates, and the panel check passes at once, so the panel follows `main` as before.

## Test and production

Everything the test project relaxes is strict in production:

| Setting | Test | Production |
| --- | --- | --- |
| Supabase plan | Free (pauses after a week, no backups) | Paid (required by the workflow); daily backups; PITR add-on recommended |
| Demo content | Year 7 demo lessons from `seed.sql` | None; the workflow refuses a project with the seed's demo users |
| Redirect addresses | The panel with a wildcard (`<panel>/**`) | Exactly `<panel>/auth/confirm` and `igskool://auth/callback` |
| Leaked password protection | Off (needs a paid plan) | On; the run fails if it is refused |
| CAPTCHA | Off | Always on: the workflow needs `TURNSTILE_SECRET_KEY` |
| Email | Supabase's built-in email (organisation members only) | Resend over SMTP, own templates, 500 auth emails an hour, one a minute per address |
| Email codes (sign-up, password reset) | 6 digits, valid 10 minutes, sent by our own function (needs Resend); Auth's own codes have 10 digits and reach nobody (docs/adr/0136) | The same, both set by the workflow |
| Email confirmation, anonymous users, account linking | Supabase defaults | Set explicitly: confirmation required, anonymous sign-in off, manual linking off, email change confirmed on both addresses, current password needed to change it |
| IP forwarding for kid sign-in | Turned on by hand | Turned on by the workflow |
| Password lock hook | Not set | Asked for; reported (not fatal) when the plan refuses it (Team plan) |
| `WHATSAPP_MOCK_CODE` | Never set | Removed if present |
| Mux upload origin | `*` | The panel's address only |
| Sentry environment | n/a | `production` |
| Lesson publishing | On every merge; `PUBLISH_WITHOUT_VIDEO` may publish without video | By itself after a green test run and CI while automatic deploys are on (since 21 December 2026), or by hand with a typed confirmation; never without a ready video |
| Who can run it | Anyone who can run workflows, any branch | `main` only (environment rules); after the one-time steps for automatic deploys also, by itself, every merge that changes server code once CI has passed for that commit |
| Web panel goes live | On every merge | On every merge, once CI has passed for it and the production server holds its server code (Vercel Deployment Checks) |
| Phone app | EAS `preview`, profile `test`, channel `test`, "IG-Skool Test" | EAS `production`, profile `production`, channel `production`, "IG-Skool" |
| Web panel | `ig-skool-test` on Vercel | `ig-skool` on Vercel, https://ig-skool.com |

## Before you invite real families

- [ ] Supabase: paid plan active; Database, Backups shows daily backups; decide on point-in-time
      recovery (paid add-on) and turn it on if losing up to a day of answers is not acceptable.
      Run the restore drill in [`OPERATIONS.md`](OPERATIONS.md) once and fill in its log.
- [ ] Load test: run `tooling/load-test` (README there) against a **staging** project made the
      same way (another paid project, never production and never the free test project), and
      read the numbers it asks you to watch.
- [ ] Resend domain verified; sign up once yourself as a parent with a fresh email and receive the
      code; reset that password once.
- [ ] Turnstile on (the workflow refuses to run without its secret).
- [ ] Session limits (the workflow does not set them; Pro plan): Supabase dashboard,
      Authentication, Sessions: set "Time-box user sessions" (for example 30 days) and
      "Inactivity timeout" (for example 14 days), then Save.
- [ ] Mux on; each Year 8 lesson plays in the production app.
- [ ] Review switch off: no `REVIEW_ACCOUNT_EMAIL` / `REVIEW_ACCOUNT_CODE` in Edge Functions,
      Secrets (not needed at launch, step 16).
- [ ] Legal pages final at https://ig-skool.com/privacy and `/terms` (no draft notice), and
      the guardian consent text published in the panel, Settings.
- [ ] Uptime checks on `https://ig-skool.com/api/health` and
      `https://<reference id>.supabase.co/functions/v1/health` (SETUP.md, "Monitoring", step 3).
- [ ] `free_period` is on (panel, Settings) and `feature.whatsapp_codes` stays off until Twilio and
      the WhatsApp sender are approved.

## Run it again

**Automatic deploys are on (since 21 December 2026)**, so you do not need to run it after a merge: once
CI has passed on the newest commit of `main`, a commit that changes server code (`supabase/`,
`packages/shared/`, the deploy scripts) is deployed by itself, with no person approving it, and
the panel waits for it. Run it by hand only after you add or change a key in the `production`
environment (Mux, Sentry, Expo push...), or to start again after a red run. **With automatic
deploys off**, the production server is updated only when you run it by hand: run it after new work
lands on `main`, and the panel goes first by itself (below).

Every run, by hand or by itself, first waits for CI of its commit (the newest on `main` when you
start it; up to 80 minutes while CI is still running) and changes nothing on production unless CI
passed; the line in red then says so. Wait for CI to be green on the newest commit (Actions, CI)
and start it again.

When a run is red at the step "functions", the migrations are already applied: the production
database has the new schema while the old functions still run, and pages that need the new
functions may fail. The run already tried the functions a second time. Start a new run soon (Run
workflow, branch `main`); if it is red again at the same step, report it to the developers.

When server code changed, the server goes first, then the app: a production "App update" or
"App build" refuses while the production server is behind (docs/APP_UPDATES.md, "Release order").
It keeps the generated secrets, the admin and every setting an admin changed in the panel
(`free_period` and the feature switches, docs/OPERATIONS.md "Turn a feature off").
Without automatic deploys, run "Publish lessons to production" when lessons changed; it waits while a production deploy is
running, and refuses while the production server is behind the lessons' commit and says to run
"Production environment" first.

A run you start by hand while an automatic run is waiting may be replaced by a newer automatic run
and show as "Cancelled" (GitHub keeps one waiting run): start it again.

Always start a **new** run (Run workflow, branch `main`), never "Re-run" an old one: a re-run uses
the old run's commit, and the script refuses it when the server already runs newer server code
(docs/adr/0075). Re-running a red "Production panel" run changes nothing by itself, but do it
only for the newest commit on `main`: when it turns green, Vercel may publish that commit's build.

**Without the one-time steps, the web panel goes first by itself.** Vercel deploys the production
panel (https://ig-skool.com) on every merge to `main` (`apps/web/vercel.json`), but the
production server moves only when you run "Production environment". So after a merge that changes
`supabase/` or `packages/shared/`, the panel already runs the new code while the server does not,
and the panel pages that need the new database functions or tables fail (saving a quiz, for
example) until you run it. This happened on the test site on 14 December (#85, #86, #87). The
one-time steps for automatic deploys end this: Vercel's Deployment Check holds each new panel until
"Production panel" has seen CI pass for it and its server code on the production server.
