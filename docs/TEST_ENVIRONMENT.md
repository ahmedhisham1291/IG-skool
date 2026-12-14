# Test environment

One hosted Supabase project (`ig-skool-test`, free plan, Frankfurt) with the schema, the Edge Functions and the demo lessons; the web panel on Vercel; the iPhone app through TestFlight. Mux, Twilio, Resend, Sentry and Turnstile stay off: the second step is the authenticator app, lessons have no video yet.

App fixes reach the phones without the Mac: [`APP_UPDATES.md`](APP_UPDATES.md), "How app fixes reach phones" (the "App update" and "App build" workflows).

Production is a separate project with its own workflow: [`PRODUCTION_ENVIRONMENT.md`](PRODUCTION_ENVIRONMENT.md). The test workflows refuse a project marked as production (docs/adr/0060).

No project value lives in this repository. The project address and the publishable key are in the Supabase dashboard (Project Settings, API Keys); they are public by design and end up in the app and the panel.

## What does what

- `.github/workflows/test-environment.yml`, started by hand (Actions, "Test environment", Run workflow), runs `scripts/test-env/configure.sh` with the repository secret `SUPABASE_ACCESS_TOKEN`, the only value it needs. It finds the project named `ig-skool-test` (or the optional repository variable `SUPABASE_TEST_PROJECT_REF`, the project's reference id), checks that the project is active and, each step only when needed:
  1. applies the migrations (`supabase db push --remote=<ref> --yes`, through the IPv4 pooler; the CLI signs in with a temporary role made through the token, or with the optional secret `SUPABASE_DB_PASSWORD`);
  2. copies `packages/shared` next to the functions and deploys every function, bundled by Supabase (`--use-api`, no Docker), `verify_jwt` from `config.jsonc`;
  3. makes `SECOND_STEP_KEY` and `CRON_SECRET` with `openssl` on the runner, sets them as function secrets (Management API) and puts the cron secret and the project address in Vault; nobody sees the values;
  4. sets the auth settings: site URL and redirect URLs from `panel_url`, codes valid 10 minutes, passwords of 10 characters or more, Supabase MFA off; then the email templates of `supabase/templates/`. Free projects made since June 2026 may not change templates while they use Supabase's own email: the workflow then says `templates_refused` and goes on, and the emails keep Supabase's default text until custom SMTP (Resend, SETUP.md) is set up;
  5. loads the demo lessons of `supabase/seed.sql` (the content part only: the seed's demo users have a published password and are never loaded);
  6. with `admin_email`, gives that account the admin role. When the account does not exist yet it sends an invitation, but only when the templates were set (the default invitation link does not open the panel); otherwise it stops and asks you to create the account in the dashboard first (step 4 below).
- Every failure ends with one line, "Test environment (step)", that says what to do. `DRY_RUN=1 bash scripts/test-env/configure.sh` prints every call instead of making it; CI runs it on every push, with shellcheck and actionlint.
- `scripts/test-env/iphone-testflight.sh`, run on a Mac: installs the phone app's packages, signs in to Expo, creates the EAS project, sets the EAS variables of the `preview` environment (since W54; `production` is for the production project only) with the app name "IG Skool Test", then runs `eas build --platform ios --profile test --auto-submit` (update channel `test`, the same store app `com.igskool.app`), which asks for the Apple sign-in, makes the certificates and the App Store Connect app, and sends the build to TestFlight. It reads the public values from `ig-skool-test.env` (`EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`, optional `EXPO_PUBLIC_WEB_URL`), next to the script or in `~/Downloads/ig-skool-test/`.

## The owner's steps, in order

0. Phone. Supabase dashboard, New project: name `ig-skool-test` exactly, free plan, region Frankfurt (Central EU), any strong database password (the workflow does not need it). Wait until it is active. If you already have it under another name, add a repository variable instead (GitHub, the repository, Settings, Secrets and variables, Actions, Variables tab, "New repository variable": name `SUPABASE_TEST_PROJECT_REF`, value the reference id from Project Settings, General).
1. Phone. Supabase dashboard, your avatar, Access Tokens, "Generate new token", name `github test env`. Copy it.
2. Phone browser (GitHub, desktop site). The repository, Settings, Secrets and variables, Actions, "New repository secret": name `SUPABASE_ACCESS_TOKEN`, paste the token.
3. Phone. vercel.com, continue with GitHub, Add New, Project, import `ig-skool`. Root Directory `apps/web`. Environment variables: `NEXT_PUBLIC_SUPABASE_URL` (the project address) and `NEXT_PUBLIC_SUPABASE_ANON_KEY` (the publishable key, Supabase, Project Settings, API Keys). Deploy, and note the address (for example `https://ig-skool-xxxx.vercel.app`).
4. Phone. Your admin account, before the run: Supabase dashboard, the project, Authentication, Users, "Add user", "Create new user": the email you sign in to Supabase with, a password of 10 characters or more, "Auto Confirm User" on. (This replaces the invitation email, which a new free project cannot send with a working link.)
5. Phone. GitHub, Actions, "Test environment", "Run workflow": `panel_url` the Vercel address alone (`https://...vercel.app`, nothing after it), `admin_email` the same email. Wait for the green tick (about 5 to 10 minutes). If it fails, open the run: the red line says what to do; fix that and run it again (it is safe to repeat).
6. The panel: sign in with that email and password, and add an authenticator app (scan the code). You are the admin.
7. Mac, Terminal: `bash ~/Downloads/ig-skool-test/iphone-testflight.sh`. Sign in to Expo and to Apple when asked (the Apple code comes to your iPhone), enter the panel address, answer yes to creating certificates and the App Store Connect key. The cloud build takes 20 to 60 minutes on the free plan.
8. Phone. When the email "is ready to test" arrives: App Store Connect, IG Skool, TestFlight, Internal Testing, add yourself to a group if you are not there. Install TestFlight from the App Store, then IG Skool from TestFlight.
9. A parent to try the app with: Supabase, Authentication, Users, "Add user", "Create new user", another address of yours (for example `you+parent@gmail.com`), a password, "Auto Confirm User" on. Sign in with it in the app, add the authenticator app, add a child with school year **Year 7** (the demo lessons are Year 7; a child of another year sees no lessons until that year has published content), accept the guardian consent text (the default draft from the migrations), and use "Code for a new device" for the child's sign-in.

## Limits of the test environment

- Supabase's built-in email sends only to the members of the Supabase organisation, about two emails an hour. That is why the admin email is your Supabase email and the parent is created in the dashboard. Sign-up from the app needs Resend (SETUP.md).
- No video (Mux), so no lesson reaches "complete"; notes, quizzes and exams work. No WhatsApp codes, no push (needs `EXPO_ACCESS_TOKEN` and the APNs key), no Sentry, no CAPTCHA (the `/captcha` page is not used while `EXPO_PUBLIC_TURNSTILE_SITE_KEY` is empty). `/privacy` and `/terms` open the drafts on the Vercel panel; without a panel address the links are hidden.
- Kid sign-in counts per client address only with IP forwarding (SETUP.md, step 6 of "Kid sign-in at scale"). "Enable IP address forwarding" is on; the functions use the `default` key of `SUPABASE_SECRET_KEYS` that Supabase provides, or the optional secret `AUTH_FORWARDING_KEY`. The workflow does not create a secret key: for a few testers the platform fallback is enough.
- The Year 8 lessons in `content/` are put on the project by the "Publish lessons" workflow (docs/CONTENT_PIPELINE.md): on every merge that changes them, or by hand (Actions, "Publish lessons", Run workflow). Give a test child Year 8 to see them.
- Leaked password protection, session time boxes and the password hook need paid plans; they are off here.
- A free project pauses after a week without use: Supabase dashboard, "Restore project".
- Run the workflow again after new work lands on `main`; it is safe to repeat. JavaScript fixes to the phone app reach the test build by themselves after each merge (the "App update" workflow); native changes need a new build: Actions, "App build", or the Mac script ([`APP_UPDATES.md`](APP_UPDATES.md)).
- A test build made before W54 sits on the update channel `production` with the old runtime version `0.1.0`, so it receives no updates at all (W59, docs/adr/0064): install a new test build (Actions, "App build", target `test`, or the Mac script; [`APP_UPDATES.md`](APP_UPDATES.md)) (it is named "IG Skool Test" on the phone). Never submit a test build for App Store review.
