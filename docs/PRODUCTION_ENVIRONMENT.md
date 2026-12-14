# Production environment

The production environment is what real families use: its own Supabase project
(`ig-skool-production`), the web panel at **https://ig-skool.vercel.app**, the App Store build of
the phone app, and the lessons published to it. It is set up like the test environment
([`TEST_ENVIRONMENT.md`](TEST_ENVIRONMENT.md)): you create the accounts and paste keys, one workflow
does the rest, and it is safe to run again. It shares nothing with the test project: other project,
other secrets, other app settings. Why it is built this way: [`adr/0060`](adr/0060-separate-production-environment.md).

Each step below is marked **you** (only you can do it, signed in to your own accounts) or
**automatic** (a workflow or script does it). The publisher is vehiclecoders (Giza, Egypt,
info@vehiclecoders.com); emails go out from the domain vehiclecoders.com once you confirm it.

## Accounts and plans

Prices change: check each one on the provider's pricing page before you choose. Nothing here is
bought by the repository or by the workflows.

| Account | Needed for | Plan |
| --- | --- | --- |
| Supabase | The production project | **Paid plan (Pro or above), check the current price.** Production refuses to finish on the free plan: leaked password protection needs a paid plan, free projects pause after a week without use and have no daily backups. Point-in-time recovery is a paid add-on. The password lock hook needs the Team plan (optional). Billing is per organisation: a separate organisation for production keeps the free test project free. |
| Resend | The emails: sign-up codes, password reset, teacher invitations, weekly reports | Free tier to start, paid plan when the emails grow; check the current limits. Needs the domain vehiclecoders.com (you add DNS records where the domain is registered). |
| Vercel | The web panel | Vercel's free Hobby plan is for personal, non-commercial use; a business app needs a paid plan. Check the current terms and price. |
| Cloudflare | Turnstile, the robot check | Free plan. |
| Mux | Lesson videos | Pay as you go; check the current price (docs/CONTENT_PIPELINE.md, "What it costs", has the figures read in December 2026). |
| Expo (EAS) | App builds and updates | The free plan has a monthly build allowance; check the current limits. |
| Apple Developer Program | The App Store | Yearly membership (you have it). |
| Sentry | Error reports (optional) | Free tier; check the current limits. |
| Twilio | WhatsApp codes | **Not at launch.** Parents and staff use an authenticator app. |
| ElevenLabs | Narration | Not needed for production: the recordings are copied from the test project (step 12). |

## What works when a service is missing

Checked in the code (`supabase/functions/_shared/env.ts`, `second_step.ts`, the phone app's
`features/auth/model/route.ts` and `api/auth.ts`, `invite-teacher`), not assumed:

| Missing | What a real parent or staff member can and cannot do |
| --- | --- |
| **Resend** (email) | **A parent cannot finish signing up with an email and password.** Sign-up asks for the 6-digit code sent to the email address, and without your own email sender Supabase's built-in email delivers only to the members of your Supabase organisation (a few an hour). No password reset either, no teacher invitation (it is an email), no weekly report, no "your second step was reset" email. A parent **can** sign up with Apple or Google (once those are set up in Supabase, see step 15) because those addresses are already confirmed. So Resend is the first thing to set up. |
| **Twilio** (WhatsApp) | Nothing is lost at launch. WhatsApp is not offered; right after sign-up the app asks the parent to add an **authenticator app** (Google Authenticator, Microsoft Authenticator, 1Password...): scan a QR code, type the 6-digit code, done. Every later sign-in asks for a code from that app. This needs `SECOND_STEP_KEY`, which the workflow makes by itself. A parent who loses the phone with the authenticator asks you; an admin resets it in the panel after checking who they are. Children never need WhatsApp: they sign in with the 8-digit code from the parent's app. |
| **Turnstile** | Everything works, without a robot check on sign-up, sign-in and code requests. Abuse is limited only by the per-address limits. Set it up before launch. |
| **Mux** | Notes, quizzes and exams work, but no video plays, no lesson reaches "complete" (it needs 90% of the video), and "Publish lessons to production" keeps the lessons as drafts: production never publishes a lesson without its video. |
| **Sentry** | Everything works; errors are only in the Supabase logs and Expo's crash reports. |
| **Expo push** (`EXPO_ACCESS_TOKEN`) | Everything works; notifications stay in the in-app inbox, nothing pops up on the phone. |

## The steps, in order

### A. Email first

1. **You.** resend.com: sign up, Domains, Add domain, `vehiclecoders.com`. Resend shows DNS records
   (SPF, DKIM): add them where vehiclecoders.com is registered, then wait for "Verified". API Keys,
   Create API key, permission "Sending access", domain vehiclecoders.com. Copy the key. Choose the
   sender, for example `IG Skool <no-reply@vehiclecoders.com>`.

### B. The project and its secrets on GitHub

2. **You.** Supabase dashboard, New organisation (for example `vehiclecoders`), choose the **paid
   plan** (check the current price). New project in it: name **`ig-skool-production`** exactly,
   region Frankfurt (Central EU), a strong database password kept in your password manager. Wait
   until it is active.
3. **You.** Supabase, your avatar, Access Tokens, Generate new token, name `github production`.
   Copy it. (A token reaches every project you can open; keeping it only in the production
   environment means only the production workflows ever hold it.)
4. **You.** GitHub, the repository, Settings, Environments, **New environment**, name
   `production`, Configure environment:
   - "Deployment branches and tags": "Selected branches and tags", Add rule, `main`.
   - "Required reviewers": tick it and add yourself (each production run then waits for your
     "Approve and deploy").
   - **Environment secrets**, Add environment secret, one by one:
     `SUPABASE_PRODUCTION_ACCESS_TOKEN` (step 3), `RESEND_API_KEY` (step 1).
   - **Environment variables**, Add environment variable: `EMAIL_FROM` = `IG Skool <no-reply@vehiclecoders.com>`.
   - Only if the project is not named `ig-skool-production`: the variable
     `SUPABASE_PRODUCTION_PROJECT_REF` = the reference id (Project Settings, General).

### C. The robot check and the web panel

5. **You.** dash.cloudflare.com, Turnstile, Add widget: name "IG Skool", hostname
   `ig-skool.vercel.app`, mode "Managed". Copy the site key and the secret key. Add the secret key
   to the GitHub environment `production` as the secret `TURNSTILE_SECRET_KEY`.
6. **You.** Vercel, the panel at https://ig-skool.vercel.app.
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
   `main`): `confirm` = `production`, `panel_url` = `https://ig-skool.vercel.app`, `admin_email` =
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
8. **You.** Open the invitation email, set a password (10 characters or more), sign in at
   https://ig-skool.vercel.app/sign-in, add an authenticator app. You are the admin.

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
    recording get a video with captions and no voice. Later lesson changes reach production only
    when you run this workflow again: merging never publishes to production.

### G. The phone app

13. **You.** Make `ig-skool-production.env` in `~/Downloads/ig-skool-production/` (next to
    `iphone-testflight.sh`), with public values only:

    ```
    EXPO_PUBLIC_SUPABASE_URL=https://<reference id>.supabase.co
    EXPO_PUBLIC_SUPABASE_ANON_KEY=<production publishable key>
    EXPO_PUBLIC_WEB_URL=https://ig-skool.vercel.app
    EXPO_PUBLIC_TURNSTILE_SITE_KEY=<site key of step 5>
    EAS_PROJECT_ID=<the same line as in ig-skool-test.env>
    ```

14. **You, then automatic.** Mac, Terminal: `bash ~/Downloads/ig-skool-production/iphone-testflight.sh production`,
    type `production` when asked. It refuses an address that is the test project's, sets the EAS
    environment `production`, and builds the profile `production` (update channel `production`)
    and sends it to TestFlight. The app is the same App Store app as the test builds:
    bundle id **`com.igskool.app`** (the default in `apps/mobile/app.config.ts`, fixed by the first
    TestFlight upload). Test builds are named "IG Skool Test" on the phone: never submit those for
    review. Instead of the Mac, the "App build" workflow (target `production`, confirm `production`) can
    make this build once its one-time steps are done. JavaScript-only fixes later: the "App update"
    workflow by hand, target `production` ([`APP_UPDATES.md`](APP_UPDATES.md), "How app fixes reach phones").

### H. Sign-in with Apple and Google, and the store review

15. **You.** Supabase, production project, Authentication, Sign In / Providers: Apple and Google
    with their keys ([`RELEASE.md`](RELEASE.md), step 5). The App Store requires Sign in with
    Apple wherever Google is offered. Until they are on, those buttons answer with an error.
16. **You.** The review family and the review switch: [`RELEASE.md`](RELEASE.md), step 7. With no
    Twilio, the review parent passes the WhatsApp step only through the switch: Supabase,
    Edge Functions, Secrets, add `REVIEW_ACCOUNT_EMAIL` and `REVIEW_ACCOUNT_CODE` while the app is
    in review; delete both when it is approved. The production workflow's summary says when the
    switch is still on.

## Test and production

Everything the test project relaxes is strict in production:

| Setting | Test | Production |
| --- | --- | --- |
| Supabase plan | Free (pauses after a week, no backups) | Paid (required by the workflow); daily backups; PITR add-on recommended |
| Demo content | Year 7 demo lessons from `seed.sql` | None; the workflow refuses a project with the seed's demo users |
| Redirect addresses | The panel with a wildcard (`<panel>/**`) | Exactly `<panel>/auth/confirm` and `igskool://auth/callback` |
| Leaked password protection | Off (needs a paid plan) | On; the run fails if it is refused |
| CAPTCHA | Off | On with Turnstile once `TURNSTILE_SECRET_KEY` is in the environment |
| Email | Supabase's built-in email (organisation members only) | Resend over SMTP, own templates, 100 auth emails an hour, one a minute per address |
| Email confirmation, anonymous users, account linking | Supabase defaults | Set explicitly: confirmation required, anonymous sign-in off, manual linking off, email change confirmed on both addresses, current password needed to change it |
| IP forwarding for kid sign-in | Turned on by hand | Turned on by the workflow |
| Password lock hook | Not set | Asked for; reported (not fatal) when the plan refuses it (Team plan) |
| `WHATSAPP_MOCK_CODE` | Never set | Removed if present |
| Mux upload origin | `*` | The panel's address only |
| Sentry environment | n/a | `production` |
| Lesson publishing | On every merge; `PUBLISH_WITHOUT_VIDEO` may publish without video | By hand only, typed confirmation; never without a ready video |
| Who can run it | Anyone who can run workflows, any branch | `main` only, with your approval (environment rules) |
| Phone app | EAS `preview`, profile `test`, channel `test`, "IG Skool Test" | EAS `production`, profile `production`, channel `production`, "IG Skool" |
| Web panel | `ig-skool-test` on Vercel | `ig-skool` on Vercel, https://ig-skool.vercel.app |

## Before you invite real families

- [ ] Supabase: paid plan active; Database, Backups shows daily backups; decide on point-in-time
      recovery (paid add-on) and turn it on if losing up to a day of answers is not acceptable.
      Run the restore drill in [`OPERATIONS.md`](OPERATIONS.md) once and fill in its log.
- [ ] Load test: run `tooling/load-test` (README there) against a **staging** project made the
      same way (another paid project, never production and never the free test project), and
      read the numbers it asks you to watch.
- [ ] Resend domain verified; sign up once yourself as a parent with a fresh email and receive the
      code; reset that password once.
- [ ] Turnstile on (the workflow summary no longer lists CAPTCHA).
- [ ] Session limits (the workflow does not set them; Pro plan): Supabase dashboard,
      Authentication, Sessions: set "Time-box user sessions" (for example 30 days) and
      "Inactivity timeout" (for example 14 days), then Save.
- [ ] Mux on; each Year 8 lesson plays in the production app.
- [ ] Review switch off: no `REVIEW_ACCOUNT_EMAIL` / `REVIEW_ACCOUNT_CODE` in Edge Functions,
      Secrets, once the stores approved.
- [ ] Legal pages final at https://ig-skool.vercel.app/privacy and `/terms` (no draft notice), and
      the guardian consent text published in the panel, Settings.
- [ ] Uptime checks on `https://ig-skool.vercel.app/api/health` and
      `https://<reference id>.supabase.co/functions/v1/health` (SETUP.md, "Monitoring", step 3).
- [ ] `free_period` is on (panel, Settings) and `feature.whatsapp_codes` stays off until Twilio and
      the WhatsApp sender are approved.

## Run it again

The production server is updated **only** by running "Production environment" by hand: nothing
deploys to it automatically (the test project follows `main` through "Deploy test server"). Run it
after new work lands on `main` (new migrations or functions), or after you add a key. When server
code changed (`supabase/`, `packages/shared/`), run it **before** a production "App update" or
"App build": the server goes first, then the app (docs/APP_UPDATES.md, "Release order"). It keeps the generated secrets, the admin and every setting an admin changed in the
panel (`free_period`) or in the SQL Editor (feature switches, docs/OPERATIONS.md "Turn a feature off"). Run "Publish lessons to production" when lessons changed;
it refuses while the production server is behind the lessons' commit and says to run "Production
environment" first.

Always start a **new** run (Run workflow, branch `main`), never "Re-run" an old one: a re-run uses
the old run's commit, and the script refuses it when the server already runs newer server code
(docs/adr/0075).

**The web panel goes first by itself.** Vercel deploys the production panel
(https://ig-skool.vercel.app) on every merge to `main` (`apps/web/vercel.json`), but the production
server moves only when you run "Production environment". So after a merge that changes `supabase/`
or `packages/shared/`, the panel already runs the new code while the server does not, and the
panel pages that need the new database functions or tables fail (saving a quiz, for example) until
you run it. This happened on the test site on 14 December (#85, #86, #87). What to do: after such
a merge, run "Production environment" (branch `main`) right away; the panel pages work again when
it is green.
