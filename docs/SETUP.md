# Setup a human must do

Accounts, keys and settings that coding agents cannot create. Each feature is switched by environment variables: with a variable missing the feature is off and everything else still runs. Put values in the `.env.example` files' real copies (`.env`, `.env.local`), in the Supabase project's secrets, or in the hosting provider. Never commit them.

## Needed for development

| What | Why | Where the values go |
| --- | --- | --- |
| Docker Desktop on the Mac | The local Supabase stack runs in Docker. | Nothing to store. |
| Xcode and Android Studio (or Expo Go on a phone) | Run the phone app in a simulator or emulator. | Nothing to store. |

## Needed before launch

| Account | Why | Environment variables |
| --- | --- | --- |
| Supabase (hosted project) | Database, auth, storage and Edge Functions in production. | `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY` |
| Mux | Lesson video upload and signed playback. Create an access token and a signing key, and a webhook pointing at the `mux-webhook` function. | `MUX_TOKEN_ID`, `MUX_TOKEN_SECRET`, `MUX_SIGNING_KEY_ID`, `MUX_SIGNING_PRIVATE_KEY`, `MUX_WEBHOOK_SECRET` |
| Resend | Email (teacher invites, weekly reports). Verify the sending domain. | `RESEND_API_KEY`, `EMAIL_FROM` |
| Sentry | Error monitoring for the apps and functions. | `SENTRY_DSN` |
| Twilio (Verify) with a WhatsApp Business sender | Sign-in codes on WhatsApp. Meta has to approve the business and the sender, which can take days: start early. Until it is connected, the authenticator app and the code in the parent's app are the second step. | `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_VERIFY_SERVICE_SID` |
| Cloudflare Turnstile | Bot protection on sign-up, sign-in and code requests. | `TURNSTILE_SECRET_KEY`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `EXPO_PUBLIC_TURNSTILE_SITE_KEY` |
| Expo (EAS) | Builds, store submission, updates, push notifications and Expo Observe. | Logged in with `eas login`; `EAS_PROJECT_ID` (see "Release" below). |
| Apple Developer Program | Publish the iPhone app; push notification key. | `APP_BUNDLE_ID` (default `com.igskool.app`) |
| Google Play Console | Publish the Android app. | `APP_BUNDLE_ID` |
| Web hosting (e.g. Vercel) | Host the web panel. | The `NEXT_PUBLIC_*` variables above. |
| A domain | Web panel address and email sending domain. | `EMAIL_FROM` |

Also choose the final app name and bundle identifier (`APP_NAME`, `APP_BUNDLE_ID`); "IG-Skool" and `com.igskool.app` are working values.

The full path to the stores, in order, with the time each step takes, is in [`RELEASE.md`](RELEASE.md).

A hosted test environment (one free Supabase project, the panel on Vercel, the iPhone app on TestFlight) and the owner's steps for it are in [`TEST_ENVIRONMENT.md`](TEST_ENVIRONMENT.md): it needs the repository secret `SUPABASE_ACCESS_TOKEN`.

Vercel preview deployments are off (W61): `apps/web/vercel.json` sets `git.deploymentEnabled` to `main` only, so pushes to other branches and pull requests create no Vercel deployment at all. Why: every pull request preview failed, and the failed previews used up the Hobby plan's 100 deployments a day, which also blocks production. To turn previews on again, delete the `"**": false` line (or the whole file). Before that, check in the Vercel dashboard: Settings, Environment Variables, that `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are ticked for Preview as well as Production (a missing value does not stop the build, but a malformed one does: `apps/web/src/lib/env.ts` throws "Invalid environment variables"); then open one failed preview deployment and read its build log.

The production environment (W54) is set up by the "Production environment" workflow from the GitHub environment `production`, which the owner creates by hand (Settings, Environments, New environment `production`, deployment branch `main`, required reviewer; while it is ticked, every production run, an app update started by hand included, waits for your approval). Its secrets: `SUPABASE_PRODUCTION_ACCESS_TOKEN` and `TURNSTILE_SECRET_KEY` (both required: the run refuses without them), `RESEND_API_KEY`, `EXPO_ACCESS_TOKEN`, the five `MUX_*`, later the four `TWILIO_*` (`TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_VERIFY_SERVICE_SID`, `TWILIO_VERIFY_RESET_SERVICE_SID`), optional `SUPABASE_PRODUCTION_DB_PASSWORD`; its variables: `EMAIL_FROM`, `SENTRY_DSN`, optional `SUPABASE_PRODUCTION_PROJECT_REF`, `WHATSAPP_COUNTRY_CODES` and `SIGN_IN_PROVIDERS` (`apple,google` turns those sign-ins on; unset keeps both off, docs/adr/0125). The steps, in order, are in [`PRODUCTION_ENVIRONMENT.md`](PRODUCTION_ENVIRONMENT.md). Automatic production deploys after each merge whose CI passed (docs/adr/0083, 0091) have been on since 21 December 2026: the repository variable `PRODUCTION_PANEL_URL` is set to `https://ig-skool.com`, and "Production follows CI" starts each deploy without waiting for an approval. On a new repository, or to turn them on again, they need six one-time steps, in its section "One-time steps for automatic deploys": untick the environment's required reviewer (after that nothing asks for approval: a production app update or lessons run started by hand goes out at once), add the Vercel Deployment Check `Production server holds this commit` to the `ig-skool` project, add a ruleset on `main` that requires the CI and CodeQL checks with branches up to date, check that backups (or point-in-time recovery) are on, and set the repository variable `PRODUCTION_PANEL_URL` last. The same variable makes lessons, videos, labs and app updates follow test to production (docs/adr/0121): nothing more to set up, and deleting it turns all of it off. App builds, store submissions and the ElevenLabs voice API stay by hand.

## Sign-in settings (W03)

`supabase/config.jsonc` holds the auth settings of the local stack and CI only. Never send it to a hosted project (`supabase config` with `push`): its values are local ones (a site address on this machine, the robot check off, 2 emails an hour), so the links in emails would break and the robot check would go off. The hosted projects get their auth settings from the "Test environment" and "Production environment" workflows: the shared list `AUTH_SETTINGS` and the email templates in `scripts/lib/hosted.sh`, and each project's own addresses, and in production the email service, Apple and Google, the robot check and leaked password protection, in `scripts/test-env/configure.sh` and `scripts/prod-env/configure.sh`. To change one of these, change it there and run the workflow; a change in the dashboard lasts until the next run. The list below says what must hold; the `SUPABASE_AUTH_*` names in it are environment variables that `config.jsonc` reads on the machine that runs the local stack, never Edge Function secrets, which may not start with `SUPABASE_`.

1. Email: confirmations on, with the templates in `supabase/templates/` (`no_code.html` for every email of Auth but the invitation: our function `email-code` sends the 6-digit codes, docs/adr/0136, and needs `RESEND_API_KEY` and `EMAIL_FROM` as function secrets); minimum password length 8; refresh token rotation on; turn on leaked password protection (Pro plan).
2. Supabase's own MFA stays off: Authentication, Multi-Factor, TOTP and phone, "Enroll" and "Verify" both off (`supabase/config.jsonc` and `scripts/prod-env/configure.sh` do the same). The adults' second step is our own, in Edge Functions (docs/adr/0026-own-second-step.md): set it up as "Sign-in hardening (W24)" below says.
3. No SMS provider, no phone add-on and no SMS hook in Supabase: phone sign-in stays off, and WhatsApp codes go from our functions to Twilio Verify (the `TWILIO_*` function secrets, "Sign-in hardening (W24)", step 3).
4. Apple and Google sign-in: create the keys, then set `SUPABASE_AUTH_EXTERNAL_APPLE_CLIENT_ID`, `SUPABASE_AUTH_EXTERNAL_APPLE_SECRET`, `SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID`, `SUPABASE_AUTH_EXTERNAL_GOOGLE_SECRET` and `SUPABASE_AUTH_EXTERNAL_APPLE_ENABLED=true`, `SUPABASE_AUTH_EXTERNAL_GOOGLE_ENABLED=true` for the local stack. Hosted: the keys go into the dashboard, and in production the variable `SIGN_IN_PROVIDERS` turns the buttons' providers on (docs/adr/0125).
5. CAPTCHA: with the Turnstile key, set `TURNSTILE_SECRET_KEY` and `SUPABASE_AUTH_CAPTCHA_ENABLED=true` for the local stack. Hosted: "Sign-in hardening (W24)", step 6.
6. Site URL: the web panel address. Teacher invites from `invite-teacher` link there, so the web panel's set-password page must live under it.
7. Edge Function secrets: `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_VERIFY_SERVICE_SID` (WhatsApp codes for adults; kid codes are shown in the parent's app only), `RESEND_API_KEY`, `EMAIL_FROM` (the email after `reset-two-step`). `SUPABASE_URL`, `SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY` are provided by Supabase: do not create them as secrets (the dashboard refuses any secret name that starts with `SUPABASE_`).

## Parents on the web (W235)

The public front page, parent accounts and the parent area (docs/adr/0122) are off until you switch them on. In the web hosting (Vercel, Settings, Environment Variables, Production):

1. Set `PARENT_WEB` to `on`, then redeploy the latest production deployment. To close it again, remove the variable and redeploy. Admins are not affected either way. To let admins invite parents (docs/adr/0130), also turn on "Parent invitations" in the panel's Settings after this step, and turn it off before you close the area.
2. Optional, once the app is in a store: `APP_STORE_URL` (`https://apps.apple.com/...`) and `PLAY_STORE_URL` (`https://play.google.com/...`). Each shows its button on the front page; an address on another host stops the build.

## Web panel (W05)

1. Hosting: set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` at build time (they are inlined). Leave `WEB_GALLERY` empty in production; `WEB_GALLERY=on` serves the development gallery at `/gallery`. Serve the panel over HTTPS only (cookies are `secure`, HSTS is sent).
2. Invite email: the panel reads invite and reset links at `/auth/confirm` with a token hash. In the dashboard (Authentication, Email templates, Invite user), make the link `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=invite`. Add `<panel address>/auth/confirm` to the redirect URLs. The local stack uses the same link (`supabase/templates/invite.html`, set in `supabase/config.jsonc` by W24); paste that file's content into the dashboard template.
3. Staff second step (W28): the authenticator app needs the function secret `SECOND_STEP_KEY` ("Sign-in hardening", step 3). WhatsApp appears on the panel only when the Twilio secrets are set and the "WhatsApp codes" switch (panel, Settings, Features) is on; turn it on once Twilio Verify and the WhatsApp sender work, and only after the privacy policy and the store answers have changed ("Sign-in hardening", step 3, item 2).
4. CAPTCHA: the panel's sign-in sends a Turnstile pass since W24; see "Sign-in hardening (W24)" below.
5. The first admin: invite or create the account, set `profiles.role` to `admin`, then sign in at `/sign-in`; the panel asks the admin to add an authenticator app before anything else.
6. Auth limits and the panel (review C-1): the panel signs staff in, checks invite and reset links and refreshes sessions from its own server, so Supabase Auth counts every staff member as the panel host's one address. In the dashboard (Authentication, Rate Limits) check the limit for sign-ups and sign-ins (the workflows set the ones for token verifications and token refreshes; do not raise the first of these, docs/adr/0136). If staff see "too many requests" in the panel, raise it for the size of the staff (Turnstile and the password lock per account stay in front). WhatsApp codes for staff are not limited by the panel's address (ADR 0051), and staff can always enrol the authenticator app, which sends nothing.
7. Staff way in (review of 14 Dec, E-2 and E-5): the invite link now opens a page with a "Choose a password" button, so a mail scanner that fetches the link no longer uses it up; nothing changes in the invite template's link. Admins invite teachers from People ("Invite a teacher"), only while `feature.teachers` is on (off since docs/adr/0124). Staff who lost the link or forgot the password use "Forgot password?" on `/sign-in`: `email-code` sends the 6-digit reset code, as it does for parents (`RESEND_API_KEY` and `EMAIL_FROM` as function secrets). The "Test environment" and "Production environment" workflows set the Auth templates; by hand (Authentication, Email templates), paste `supabase/templates/invite.html` for Invite user and `no_code.html` for all the others. Before launch, set up custom SMTP (Authentication, Emails, SMTP settings, for example with Resend): Supabase's built-in sender is for testing only (a few emails an hour for the whole project, and it may send only to the project team's addresses), and the invitations of staff and parents go through it; the 6-digit codes do not. In Rate Limits, also check "emails sent" next to the three limits of step 6.

## Sign-in hardening (W24)

Do these in order. Until each is done, the part it switches stays off and everything else works: no WhatsApp codes (authenticator app and the device code in the parent's app instead), no Turnstile.

### 1. Twilio Verify service (W28: our own second step, no monthly fee)

Since W28 the adults' second step runs in our own Edge Functions (docs/adr/0026-own-second-step.md). Supabase phone MFA and its paid add-on are not used; Twilio Verify is paid per verification only.

1. Create a Twilio account (a paid account: trial accounts only send to verified numbers). Note the Account SID and Auth Token (Console, Account info).
2. Verify, Services, Create: name it "IG-Skool", code length 6, code expiry 10 minutes. Keep Fraud Guard on. Note the Service SID (`VA...`).
3. Channels of the service: turn **SMS off** and leave only WhatsApp on. Our functions ask only for `Channel=whatsapp`, but Twilio documents that a WhatsApp verification falls back to SMS when the SMS channel is enabled. With SMS off no SMS can be sent. Turn SMS on only if the owner decides to pay for SMS codes.
4. Geo permissions (Verify, Settings, Geo permissions): allow only the countries you serve. Our function secret `WHATSAPP_COUNTRY_CODES` (step 3 below) refuses other numbers before Twilio is asked.
4a. Create a **second** Verify service the same way (steps 2 and 3), named for example "IG-Skool password reset", with the same WhatsApp sender. Its SID is the secret `TWILIO_VERIFY_RESET_SERVICE_SID`. Without it, wrong codes typed into a password reset, which anyone who knows the number can do, spend the code a parent is signing in with. The message itself cannot say which code it is: Twilio offers its own texts for SMS and voice only.
5. Our own limits come first (one code a minute, 3 in 15 minutes and 10 a day per number, 5 a day for resets, plus per user and per client address, and the lock after 5 wrong codes); Twilio's own per-number limits and its 5 checks per code stay behind them.

### 2. The WhatsApp sender and its approval by Meta

1. You need a Meta Business account (business.facebook.com) with the business verified: legal name, address and a document. Meta's review takes from a day to a few weeks: start first.
2. Twilio Console, Messaging, Senders, WhatsApp senders: connect the Meta Business account with Twilio's embedded sign-up and register a phone number that is not already on WhatsApp. Pick the display name "IG-Skool" (Meta reviews it too).
3. When the sender is approved, open the Verify service, WhatsApp channel, and select this sender. Verify uses its own pre-approved authentication template; no template of ours is needed.
4. Test: Verify, Services, the service, "Try it": send to your own WhatsApp.

### 3. Edge Function secrets of the second step, and Supabase settings

1. Supabase MFA stays **off**: Authentication, Multi-Factor: TOTP and phone "Enroll" and "Verify" off (config.jsonc does the same locally). No phone add-on, no SMS provider in Supabase.
2. Function secrets for WhatsApp: `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_VERIFY_SERVICE_SID`, `TWILIO_VERIFY_RESET_SERVICE_SID` (step 1, 4a); optionally `WHATSAPP_COUNTRY_CODES`, comma-separated calling codes such as `20,971,966` (unset accepts every country). Before the switch is turned on, and before the Twilio secrets are set on production, these must come first: a new privacy policy version that describes WhatsApp codes and phone numbers is published and parents are told (the policy promises this before the option is offered; "Legal pages" below), and the phone-number answers are changed in `docs/store/play-console.md` ("Data safety"), in `docs/store/app-store-checklist.md` (section 4) and in Play Console and App Store Connect. Then an admin turns the switch on in the web panel: Settings, Features, tick "WhatsApp codes", Save settings (no SQL needed). The other switches are in docs/OPERATIONS.md, "Turn a feature off".
3. Function secret for the authenticator app: `SECOND_STEP_KEY`, 32 random bytes in base64, made once with `openssl rand -base64 32`. It encrypts the authenticator secrets (AES-256-GCM). Keep a copy in the password manager: if it is lost or changed, every authenticator app must be set up again (an admin uses `reset-two-step`). While it is missing the authenticator app is not offered. With neither WhatsApp nor this key no adult can finish signing in, and the functions log `env.no_second_step_available` at start-up.
3a. `TRIAL_MEMORY_KEY` is not used any more (the free week is cancelled, adr 0127). If it is set on a project, delete it (Edge Functions, Secrets).
3b. Web payments (payments stage P3, W142, adr 0085): nothing to set up yet. The server side of the web route (`billing-intent`, `web-checkout`, `web-change-plan`, `web-cancel`, `web-billing-webhook`) is deployed but answers `not_configured` while `WEB_PAYMENT_PROVIDER` is unset, which is how it must stay on the test and the production project for now. Only the mock provider exists, and the functions refuse it on a hosted project. Before payments can go live a human must: open a Paymob merchant account (company papers) and answer the questions of section 6.1 of the payments design in Paymob's sandbox (plan change by API, a one-off charge on the saved card, Apple Pay behind a subscription, who holds the Apple Pay merchant id); then an agent builds the Paymob adapter and its secrets (`PAYMOB_SECRET_KEY`, `PAYMOB_HMAC_SECRET`, the integration ids) are set as function secrets, with `WEB_PAYMENT_RETURN_ORIGIN` set to the web panel's address and the webhook address `<project>/functions/v1/web-billing-webhook` entered in Paymob. At the switch (P9) the six Pro plans must also be made active (`plans.active`), as `billing-intent` sells only active plans.
4. Never set `WHATSAPP_MOCK_CODE` or `EMAIL_MOCK_URL` on the hosted project (local stack and CI only; the functions refuse it unless Supabase is reached over the local address).
5. Deploy the new functions: `supabase functions deploy two-step-state two-step-whatsapp two-step-app two-step-verify reset-two-step phone-sign-in whatsapp-reset change-email`.
5b. Before parents are let in with a password alone (docs/adr/0132): Turnstile must be on (step 6 below). The "Production environment" workflow refuses to run without its secret. The lock of an account after 10 wrong passwords needs Supabase's Team plan (step 5 of the list below), so without that plan Turnstile is the main guard against guessing. `RESEND_API_KEY` and `EMAIL_FROM` must be set, or nobody can confirm an email and no parent hears of a new device.
5a. When Twilio is ready, turn on **both** switches, "WhatsApp codes" and "Second step for parents" (panel, Settings, Features): with only the first, parents still sign in by password alone and see no WhatsApp. The WhatsApp switch turns on more than the second step (docs/adr/0131): the number at sign-up, sign-in with the number, the reset code on WhatsApp and the change of the account's email. `RESEND_API_KEY` and `EMAIL_FROM` must be set first: the notices of a changed password, number or email, and the code to a new email, go out through Resend. Also first:
   - `TURNSTILE_SECRET_KEY`: never turn WhatsApp on without Turnstile. Resets by WhatsApp are refused while it is missing.
   - `TWILIO_VERIFY_RESET_SERVICE_SID` (step 1, 4a).
   - `AUTH_FORWARDING_KEY` with IP address forwarding on (item 6 below, "Kid sign-in at scale"): sign-in with the number reaches Auth from the function, so without it all parents share Auth's limit of sign-ins per address (30 in 5 minutes by default). Visitors of the website still share the website server's address: raise "sign-ups and sign-ins" in Authentication, Rate Limits, for them.
   - Authentication, Email: **Secure email change** stays on, and the **Phone** provider stays off. The environment workflows set both; do not change them by hand. With either one wrong, a password alone could take an account (docs/adr/0131).

   After turning it on, try once with your own account: sign in with the number, reset the password on WhatsApp, and check that the notice arrives by email.
6. Store review switch: see "Release" below (`REVIEW_ACCOUNT_EMAIL`, `REVIEW_ACCOUNT_CODE`).
3. Passwords: minimum length 8, required characters left empty (docs/adr/0123), "Prevent use of leaked passwords" on (Pro plan), "Require current password when updating" on, "Secure password change" on.
4. Email: one email per minute per address (rate limits, and Email "Minimum interval" 60 seconds); OTP expiry 600 seconds (codes last 10 minutes); OTP length 10, the most Auth allows: nobody types these codes, ours have 6 digits and lock after 3 wrong ones (docs/adr/0136). The environment workflows set it. Templates as in `supabase/templates/` (`invite.html`, and `no_code.html` for all others).
5. Locks: wrong second-step codes are counted by our own functions (5 wrong codes lock that method for 10 minutes and sign the session out) and need no plan. Wrong passwords still need Auth's hook (Team plan or above): Auth Hooks, add a Postgres "Password verification attempt" hook on `public.hook_password_verification_attempt`; it locks a password after 10 wrong tries for 15 minutes, and a completed password reset by email lifts the lock at once (a database trigger, adr 0050; nothing to set up). On the Pro plan this hook is not offered; Supabase's own per-IP limits and Turnstile then carry the load. The old "MFA verification attempt" hook is gone (W28): remove it if it was added.
6. CAPTCHA (Cloudflare Turnstile):
   1. Cloudflare dashboard, Turnstile, Add widget: name "IG-Skool", hostname the web panel's domain (the phone app's widget is served from the panel too), mode "Non-interactive" on production, the owner's choice ("Managed" shows the phone app a box to tick; in "Non-interactive" a doubted person is refused, RC-101; docs/adr/0150, addendum). Note the site key and the secret key.
   2. Supabase, Authentication, Attack protection: CAPTCHA on, provider Turnstile, the secret key.
   3. Edge Function secret `TURNSTILE_SECRET_KEY` (kid sign-in and every WhatsApp code send of the second step).
   4. Web hosting: `NEXT_PUBLIC_TURNSTILE_SITE_KEY` (build time).
   5. Phone app: `EXPO_PUBLIC_TURNSTILE_SITE_KEY` and `EXPO_PUBLIC_WEB_URL` (the panel address; the app shows `<panel>/captcha` in a WebView). Both are needed, or the app sends no pass.
   Turn CAPTCHA on in Supabase only after the panel and an app build with the site key are live, or sign-in fails with "could not check that you are not a robot".
   The two widgets exist since 26 December 2026 (site keys are public; read each secret key in Cloudflare, Turnstile, the widget, and never write it in this repository):

   | Widget | Site key | For |
   |---|---|---|
   | "IG-Skool test" | `0x4AAAAAAHChJSqx-UEk2c5z` | the test project, its panel, expo.dev **Preview** |
   | "IG-Skool production" | `0x4AAAAAAHChJgqHWlqf2fvf` | the production project, its panel, expo.dev **Production** |

   The order, for test first and then for production:
   1. Site key into the panel (`NEXT_PUBLIC_TURNSTILE_SITE_KEY`, then redeploy) and into expo.dev (`EXPO_PUBLIC_TURNSTILE_SITE_KEY`, with `EXPO_PUBLIC_WEB_URL`), then a new app build, installed by everyone who signs in.
   2. Secret key next. Test: the Edge Function secret `TURNSTILE_SECRET_KEY` in Supabase. Production: the secret `TURNSTILE_SECRET_KEY` of the GitHub environment `production`; the "Production environment" workflow copies it to the functions **and switches CAPTCHA on in the same run**, also when a merge starts that run. So add it only when step 1 is live for families. From this step the functions already ask for the check.
   3. CAPTCHA on, last. Test: Supabase, Authentication, Attack protection. Production: done by that workflow run.
7. Edge Functions import `packages/shared` through a copy under `supabase/functions/_vendor` that `pnpm functions:sync` makes (W23). Run it before `supabase functions serve`, and deploy with `pnpm functions:deploy` (W37), which runs it and checks the copy; wherever this file says `supabase functions deploy`, use `pnpm functions:deploy` with the same arguments. See "Deploying the Edge Functions" below.
8. Locally: `SUPABASE_AUTH_CAPTCHA_ENABLED=true TURNSTILE_SECRET_KEY=<secret> supabase start`, and put `TURNSTILE_SECRET_KEY` in `supabase/functions/.env`. Cloudflare's test keys (site key `1x00000000000000000000AA`, secret `1x0000000000000000000000000000000AA`) always pass; CI uses them.

## Kid sign-in by code (W27)

Kids have no password; they sign in with the 8-digit code from the parent's app (docs/adr/0025-kid-sign-in-by-code.md). No new secret is needed.

1. Auth rate limit for token verifications (Authentication, Rate Limits): keep 30 per 5 minutes per address. The environment workflows set it (`rate_limit_verify`), because it is the only brake on guessing the codes of Auth itself (docs/adr/0136); a higher value typed in the dashboard goes at the next deploy. Every kid sign-in is one verification made by `kid-sign-in`. It counts under the kid's own address only while the address is forwarded: `security_sb_forwarded_for_enabled` (the production workflow sets it) and a secret API key (`AUTH_FORWARDING_KEY`, or the platform's own `SUPABASE_SECRET_KEYS`). Without both, all kids share 30 sign-ins per 5 minutes: fix the forwarding, do not raise the limit. Our own limits stay in front (60 calls and 20 wrong codes an hour per client address, 300 calls and 100 wrong codes an hour per network (IPv6 /48, IPv4 /24), 5 wrong codes in 15 minutes per device). Set `WHATSAPP_COUNTRY_CODES` (for example `20`) and limit Twilio Verify's Geo permissions to the same countries before launch.

   Auth limits, token refreshes (review of 14 Dec night, docs/adr/0077): a kid's access token lasts one hour, so nearly every app start begins with a token refresh, and Supabase Auth counts refreshes per client address: by default 150 per 5 minutes with bursts of 30 ([docs](https://supabase.com/docs/guides/auth/rate-limits)). A school whose classes share one Wi-Fi address reaches that when a few classes open the app at the start of a lesson. The "Test environment" and "Production environment" workflows now set `rate_limit_token_refresh` to 1800 per 5 minutes: about 1,000 phones opening in the same 5 minutes plus the hourly refreshes of 2,000 open phones, with room to spare. Your only step: run both workflows again. The same Auth limit counts password sign-ins at `/auth/v1/token`, so one address may also try more passwords; Turnstile, the leaked-password check and the per-account lock stay in front. The panel refreshes staff sessions from its own address and gains from the same number. The phone keeps a kid signed in when a refresh is refused for load and tries again a minute or more later.
2. Deploy `kid-sign-in` without the gateway's JWT check: `supabase functions deploy kid-sign-in --no-verify-jwt` (config.jsonc sets `verify_jwt: false` for it). It checks Turnstile with the `TURNSTILE_SECRET_KEY` secret of W24 when that is set.
3. The key of the code hashes is derived from `SUPABASE_SERVICE_ROLE_KEY`. Rotating that key ends the codes that are live at that moment (10 minutes at most); parents make new ones.
4. Alerting: the function logs `kid-sign-in.wrong_codes_high` once an hour when more than 500 wrong codes arrive in total. Send that event to whoever watches the logs (Sentry or a log drain).
5. No Send Email hook is needed for kids, and do not add one (docs/SECURITY_REVIEW.md, A-15). A hook that drops a kid's email still answers success, so Auth keeps the code; a hook that refuses takes over every Auth email. Kid addresses are random (W29), so no one can name one to Auth's `/otp` or `/recover` in the first place.
6. Kid sign-in at scale (W36): Auth counts `/verify` per client address, and every kid sign-in reaches Auth from the function. Supabase's supported fix is IP forwarding ([docs](https://supabase.com/docs/guides/auth/rate-limits/ip-forwarding)): in Authentication, Rate Limits, turn on **Enable IP address forwarding**; in Project Settings, API Keys, create a secret key (`sb_secret_...`) for the functions and set it as the Edge Function secret `AUTH_FORWARDING_KEY` (Supabase refuses secret names that start with `SUPABASE_`). Without `AUTH_FORWARDING_KEY` the functions use the `default` key of `SUPABASE_SECRET_KEYS`, which Supabase provides to Edge Functions on projects that have the new API keys ([docs](https://supabase.com/docs/guides/functions/secrets)); check it is listed in Edge Functions, Secrets. `kid-sign-in` then sends the kid's address in `sb-forwarded-for`, so the limit counts each kid's address. Legacy `service_role` and publishable keys are refused for forwarding. Until both are done, all kids and parents who sign in through our functions share the 30 checks of step 1: do both before families come, and leave the limit at 30. A hosted project without a usable key logs `env.no_auth_forwarding_key` (none found) or `env.secret_key_not_a_secret_key` (a key of the wrong kind) when a function starts.

## Phone app sign-in (W04)

1. Apple and Google on the phone: add `igskool://auth/callback` to Authentication, URL Configuration, Redirect URLs (and to `additional_redirect_urls` for a local stack that uses them). The app accepts only that exact address back from the browser.
2. The phone app needs only `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` (the publishable key) in `apps/mobile/.env`. Without them it opens on the welcome screen with a "not connected" note and every sign-in answers "not set up yet".
3. The WhatsApp choice shows only when `two-step-state` says it is offered: the Twilio secrets are set and the "WhatsApp codes" switch is on (panel, Settings, Features), which an admin sets once Twilio and the WhatsApp sender work and the privacy policy and the store answers have changed ("Sign-in hardening", step 3, item 2). Until then parents and staff add an authenticator app (which needs `SECOND_STEP_KEY`).
4. Screenshot blocking, the app switcher blur and one device per kid only show on a real build (a development build or TestFlight); check them once on an iPhone and an Android phone before launch.
5. `EXPO_PUBLIC_GALLERY` stays empty in every real build. It is set to `1` only by `pnpm screenshots`.

## Video with Mux (W07)

Until all five `MUX_*` secrets are set, `playback-token`, `mux-upload-url` and `mux-webhook` answer `not_configured` and everything else works.

1. Create a Mux account and one **environment per Supabase project** (for example "Development" and "Production"). Do not share an environment between projects: the webhook removes assets of this app that no lesson points at any more.
2. In that environment, Settings > Access Tokens: create a token with **Mux Video** read and write (Mux Data is not needed). Its id and secret are `MUX_TOKEN_ID` and `MUX_TOKEN_SECRET`.
3. Settings > Signing Keys: create a **video** signing key. Its id is `MUX_SIGNING_KEY_ID`; the private key Mux shows once, base64 encoded, is `MUX_SIGNING_PRIVATE_KEY` (paste it as it is).
4. Deploy the functions, with `mux-webhook` without the JWT check: `supabase functions deploy mux-webhook --no-verify-jwt` (the local stack reads this from `config.jsonc`), and `supabase functions deploy playback-token mux-upload-url`.
5. Settings > Webhooks: add `https://<project ref>.supabase.co/functions/v1/mux-webhook` for the same environment. Its signing secret is `MUX_WEBHOOK_SECRET`.
6. Set the secrets on the Supabase project: `supabase secrets set MUX_TOKEN_ID=... MUX_TOKEN_SECRET=... MUX_SIGNING_KEY_ID=... MUX_SIGNING_PRIVATE_KEY=... MUX_WEBHOOK_SECRET=...`, and `MUX_UPLOAD_CORS_ORIGIN=https://<web panel address>` so only the web panel can upload (default `*`).
7. Check: upload a short video from the lesson editor, see the status turn ready (the webhook delivered `video.asset.ready`; Mux lists deliveries under Webhooks), then play the lesson in the phone app.

The web panel's Content-Security-Policy already allows `https://*.mux.com` (upload and stream) and `https://image.mux.com` (thumbnails). The editor's preview plays HLS natively: use Safari, or Chrome or Edge 142 or later.

Videos are created with a **signed** playback policy only, so a stream needs a token from `playback-token` (2 hours). No DRM. Caption files go to the private `captions` Storage bucket (created by the migration); Mux fetches them through a 10-minute signed link.

## Notifications and the weekly report (W18)

Inbox rows are written as soon as the schedule below runs; pushes and emails need their keys. Each part is off while its values are missing.

1. Push: in the Expo account, turn on enhanced push security (Project settings, Credentials) and create an access token. Set it as the Edge Function secret `EXPO_ACCESS_TOKEN`. Without it no push is sent. Upload the Apple push key (APNs) and the Firebase (FCM v1) credentials to EAS, or Expo cannot deliver to the phones (Android: "Push on Android: the Firebase project" below).
2. Email: `RESEND_API_KEY` and `EMAIL_FROM` (see above) also send the weekly report to parents.
3. Scheduler secret: make a long random value (for example `openssl rand -hex 32`). Set it as the Edge Function secret `CRON_SECRET`, and store the same value in Vault, with the project address, in the SQL editor:
   `select vault.create_secret('<the value>', 'cron_secret'); select vault.create_secret('https://<project ref>.supabase.co', 'project_url');`
   Until both Vault secrets exist the schedules call nothing; until `CRON_SECRET` is set the functions refuse every call.
4. Deploy `send-notification` and `weekly-report` with JWT verification off (`supabase/config.jsonc` says so; with the CLI, `supabase functions deploy send-notification --no-verify-jwt`, the same for `weekly-report`). They check the scheduler secret themselves.
5. The migration enables `pg_cron` and `pg_net` and creates two jobs (Integrations, Cron): `send-notification` every minute (it calls the function only when there is work) and `weekly-report` every 5 minutes on Sundays from 15:00 to 18:59 UTC (every 10 before W36); the function works only from 18:00 to 20:59 Cairo time, so summer time needs no change. To test the report by hand: `select net.http_post(url := '<project url>/functions/v1/weekly-report', headers := jsonb_build_object('authorization', 'Bearer <cron secret>', 'content-type', 'application/json'), body := '{"force": true}'::jsonb);` (each parent still gets one report per week).
6. Note that `pg_net` keeps the request, with the secret header, in `net.http_request_queue` for a short time; only database roles that can log in can read it.
7. Weekly report size (W36): each run emails up to `weekly_report.batch_size` parents (app_settings, default 100, at most 400). The three hours of the window hold 36 runs: 3,600 families at 100, 10,800 at 300. Raise it in the SQL Editor with `insert into public.app_settings (key, value) values ('weekly_report.batch_size', '300') on conflict (key) do update set value = excluded.value;` (no migration creates this row, so a plain update would change nothing) when the families grow; Resend's team rate limit and the Edge Function wall-clock limit cap it.

### Push on Android: the Firebase project (W172)

Without these steps the Android app still builds and works; only push on Android is off (a parent may allow notifications, but nothing arrives). Nothing here is ever committed: the repository is public, and `google-services.json` and the service account key stay out of it (`.gitignore` covers both).

1. Firebase: open console.firebase.google.com with the Google account kept for the business, **Create a project**, name it `IG-Skool`. Turn Google Analytics **off** (the app has no analytics; children use it).
2. In the project: the Android icon (**Add app**, Android). Android package name: `com.igskool.app` (the store app and the Android test app use the same one; if you ever change `APP_BUNDLE_ID`, add that package too). Nickname `IG-Skool`. Leave the SHA-1 empty. **Register app**, then **Download google-services.json** and keep the file on your computer. Skip the remaining steps of the wizard (the build does them).
3. The key Expo sends pushes with: the gear, **Project settings**, **Service accounts**, **Generate new private key**, **Generate key**. A JSON file downloads. It is a secret: never email it or put it in the repository.
4. expo.dev, the project, **Project settings**, **Credentials**, **Android**, `com.igskool.app`, **Service credentials**, **FCM V1 service account key**, **Add a service account key**, upload the JSON from step 3, **Save**. Then delete that file from your computer (Expo keeps it; a new one can be made in step 3).
5. expo.dev, the project, **Environment variables**, **Add variables**: name `GOOGLE_SERVICES_JSON`, type **File**, upload the `google-services.json` from step 2, visibility **Secret**, environments **production** and **preview** (the test app). Save. (With the command line instead: `eas env:set --name GOOGLE_SERVICES_JSON --type file --value ./google-services.json --visibility secret --environment production`, and again with `--environment preview`.)
6. Nothing else: `app.config.ts` reads `GOOGLE_SERVICES_JSON` on the build server and adds the file to the Android build. The next Android build ("App build", platform android) has push. A build made before these steps has no push: build again. Updates are not affected: the file is left out of the fingerprint (`fingerprint.config.js`, docs/adr/0101), so JavaScript fixes still reach builds with and without it.
7. Check on a real Android phone (13 or later) with the new build: step 11 below.

### Push on the phone and the parent's area (W14, W18 phone part)

7. EAS project id: run `eas init` in `apps/mobile` once (with the owner's Expo account) and set the id it prints as `EAS_PROJECT_ID` (see "Release" below); `app.config.ts` puts it in `expo.extra.eas.projectId`, which `getExpoPushTokenAsync` needs. Without it the app treats push as unavailable: no offer, no token, and the push switch reads "Not available on this device"; the inbox and every other screen still work.
8. A development or store build is needed: push does not work in Expo Go or on a simulator without push support. The `expo-notifications` config plugin is in `app.config.ts`.
9. Legal pages: the parent's Settings links to `<EXPO_PUBLIC_WEB_URL>/privacy` and `<EXPO_PUBLIC_WEB_URL>/terms`. Publish those two pages on the web panel before launch; while `EXPO_PUBLIC_WEB_URL` is empty the links are hidden.
10. The guardian consent words are not in the app: it shows the text published in the panel (Settings, Guardian consent; see W19 item 1 below). Without that text, or offline, the app offers no way to add a child.
11. Check on a real iPhone and a real Android phone (13 or later), signed in as a parent and as a kid:
    - The app never asks for notifications at the first launch. A parent who adds a child sees the app's own sheet ("Turn on notifications"); only "Turn on" shows the system dialog. A person who said "Not now" is asked again on a later day, after 14 days, and never after the third "Not now". Android 13 shows its system dialog only after the app has created its notification channel, which it does just before asking.
    - After allowing, the token is registered: a row appears in `push_tokens` for that user and platform. Signing out removes it.
    - Send a test push (finish an exam as the kid): the parent's phone shows it; tapping it with the app closed and with the app in the background opens the child's review of that exam, and the inbox row is read. The kid's phone opens the exam result. A push that arrives while the app is open shows as a banner and the Inbox tab badge goes up.
    - Turn notifications off in the phone's settings: the Settings switch reads "Off in your phone settings" with "Open settings", which opens the app's page in the phone's settings.
    - The push switch off stops pushes (inbox rows still arrive); the weekly email switch shows for parents only.
    - "Code for a new device": the 8-digit code shows with its countdown; "Share code" opens the phone's share sheet; the kid signs in on a second phone with the code only, which signs the first phone out and puts "signed in on a new device" in the parent's inbox; "Use on this phone" signs the parent out and the kid in; "Sign out this device" on the child's page signs the kid's phone out.

## Attachments (W16)

Nothing to create: the migration makes the private `attachments` bucket (PDF, PNG and JPEG, 20 MB at most) and no key is needed.

1. Deploy the `attachment-url` function with the others.
2. In the Supabase dashboard, Storage > Settings: keep the global upload limit at 20 MB or more, or the bucket's limit cannot be reached.
3. Check: add a PDF to a lesson for a class from the web panel, open it as a kid of that class in the phone app, then remove it and see the file gone from the bucket.

The web panel sends a file from the browser straight to its signed upload link on the Supabase origin, which the panel's Content-Security-Policy already allows: nothing to set up.

Files whose lesson, class or kid is deleted lose their row with it (cascade) but stay in the bucket, unreachable, until `storage-cleanup` removes them ("Security pass (W20)", step 1).

## People, reports and settings (W19)

1. Read the default guardian consent text in the panel (Settings, Guardian consent) and have it checked by whoever is responsible for privacy. Replace it with the approved words and a new version before launch; each kid's consent stores the version the parent accepted.
   Since W38 this text is the only one: the phone app shows it, `create-kid` accepts only its current version, and every version you publish is kept with its words (`consent_texts`, ADR 0033). Changed words need a version never used before; a parent who is adding a child while you publish reads the new words again.
2. Check the exam defaults (30 minutes, 2 attempts) and the free period switch in Settings.
3. Resending a teacher invite uses the Supabase invite email: keep the invite template and its link to `/auth/confirm` as set for W05 (`supabase/templates/invite.html`).

## Security pass (W20)

See `docs/SECURITY_REVIEW.md` for the full list before launch. The steps that need you:

1. Deploy `storage-cleanup` with JWT verification off, like the other scheduled functions: `supabase functions deploy storage-cleanup --no-verify-jwt`. It uses the same `CRON_SECRET` and Vault secrets as the notifications above; the `housekeeping` cron job (every 10 minutes) calls it only when files wait or a video upload has had no asset for 75 minutes; it then asks Mux about that upload with the same Mux variables as the video functions (nothing new to set). Without them it asks Mux nothing and settles nothing, so while such an upload exists the cron job still calls `storage-cleanup` every 10 minutes.
2. Authentication, Sessions (Pro plan): set a time box (for example 30 days) and an inactivity timeout (for example 14 days) for sessions. A signed-out or revoked session already stops working at once.
3. Authentication, JWT Keys: use asymmetric signing keys (the default for new projects) and never publish the legacy JWT secret or the service role key.
4. App integrity (later): to turn on App Attest and Play Integrity, enable App Attest for the bundle id in the Apple developer account and link a Google Cloud project to the app in the Play Console (App integrity). Then a work item adds `@expo/app-integrity` and server-side verification (docs/adr/0023).
5. Run `pnpm audit` and read `docs/DATA_MAP.md` with whoever answers the store privacy questions.

## Deploying the Edge Functions (W23)

The functions import `packages/shared`. So that everything a function needs lies under `supabase/functions` (the folder the Supabase CLI mounts and uploads), `pnpm functions:sync` copies `packages/shared/src` to `supabase/functions/_vendor/shared` (git ignores the copy), and `supabase/functions/deno.json` maps `@ig-skool/shared` there; `supabase/config.jsonc` names that file as every function's import map. CI proves on every push that each function resolves inside the folder and bundles into one file (`pnpm functions:check`, the `functions` job).

1. From the repository root: `pnpm install`.
2. `supabase link --project-ref <ref>` once, then `pnpm functions:deploy` (every function; the JWT settings come from `config.jsonc`), or some of them: `pnpm functions:deploy <name> <name>`. Other arguments go to the CLI as they are, for example `pnpm functions:deploy --project-ref <ref> --use-api`.
3. Deploy only this way (W37): the script runs `pnpm functions:sync` itself and refuses to deploy when the copy under `_vendor` differs from `packages/shared/src` (a hash of every file). A plain `supabase functions deploy` can upload a stale copy. The Test environment workflow (`scripts/test-env/configure.sh`) uses the same script.
4. The new `image-url` function (signed links to question pictures and pictures in lesson notes) needs no secret of its own.

## Pictures, reorder, reports and attachments (W23)

1. Apply the migrations: they add the private `lesson-images` bucket (PNG, JPEG or WebP up to 2 MB), `reorder_content()` and `admin_question_misses()`. Nothing to set by hand.
2. The panel shows pictures through signed Supabase Storage links, which the panel's Content-Security-Policy already allows (`img-src` names the Supabase origin).

## Repository settings (optional)

- Branch protection on `main` that requires the CI jobs `checks`, `web-build`, `mobile-bundle`, `db`, `functions`, `secrets` and `supply-chain`, and the `CodeQL` checks. Agents do not change repository settings.
- Security settings: turn on private vulnerability reporting (Settings, Security, "Private vulnerability reporting"; it is off today, so `SECURITY.md` also gives the email address), Dependabot alerts and Dependabot security updates. `.github/dependabot.yml` already limits version updates to 5 open pull requests a week.

## Lesson player on a real phone (W08)

The player cannot run in CI or in the gallery (it shows a still there). Before launch, on one iPhone and one Android phone with a development build or TestFlight, a kid account and a lesson with a ready Mux video (see "Video with Mux" above):

1. The video plays, pauses and seeks with the native controls; Speed cycles 1×, 1.25×, 1.5×, 2×, 0.75×; the captions button appears when the lesson has a captions track and switches it on and off.
2. The username floats over the video, moves every 10 seconds, never covers the controls along the bottom edge, and is still there in full screen.
3. Full screen (our own, the native one is off) fills the phone in landscape with the phone held sideways, the native controls respond to touches there, and the close button returns to the lesson.
4. Leave a lesson at about 3:00 and open it again: it resumes at about 2:57. Within a minute of playing, the Learn tab's Continue card shows the new position.
5. Play past 90% and submit the lesson's quiz: the lesson shows "Lesson complete" with the arc closing once and a success haptic.
6. Leave the app in the background for more than 2 hours on a lesson, come back and play: the video plays (new tokens are fetched before the old ones expire).
7. Screenshots and screen recording show a blank or blocked video on both phones, and picture-in-picture does not start when leaving the app.

## Teacher mode and files on a real phone (W17, W16 on the phone)

Skip the teacher steps while `feature.teachers` is off (docs/adr/0124).

Nothing to create: it uses the `attachment-url` function and the progress functions that are already merged. The file picker and the in-app viewer cannot run in CI or in the gallery (the gallery uses a stand-in), so before launch, on one iPhone and one Android phone with a development build (the new `expo-document-picker` module needs one; Expo Go is not enough), a teacher account in a class with a kid, and that kid's account:

1. Teacher, Classes tab: the summary and every class appear; a class opens with its kids, its lessons and its files; a kid opens with lessons, attempts and files; a submitted attempt opens its review with the worked solutions (teachers always see them; a kid and a parent only after the exam's last attempt or a full-marks attempt, W32).
2. "Add a file for this class": Choose file opens the system picker showing PDFs and images only (Files, iCloud Drive or Google Drive, Photos on Android through the picker). Pick a PDF of a few MB, choose a lesson, add a note, and Add file: a toast says "File added" and the class's Files tab lists it. Repeat with a JPEG from the camera roll and with a PNG.
3. Pick a file over 20 MB, and a PDF renamed to `.png`: each is refused with its message and nothing is uploaded. Add a link typed as `desmos.com/calculator`: it is saved as `https://desmos.com/calculator`.
4. Kid, in the lesson's Files tab: the class file and a file sent to that kid appear, a file sent to another kid does not. A PDF and an image open in the in-app viewer (Safari View Controller on iPhone, Custom Tabs on Android) and show the file itself, not a download prompt; Close returns to the lesson. A link opens in the browser.
5. Open a file, wait more than 5 minutes, reload it in the viewer: it is refused (the signed link expired). Tap the row again: it opens (a new link is asked for every time).
6. Android: check that Chrome shows PDFs in Custom Tabs on the test phone. If it downloads them instead, note the Chrome version: the fallback is a PDF viewer in the app (not built).

## Release (W22)

The steps, in order, are in [`RELEASE.md`](RELEASE.md). The values it needs:

| Value | Where it goes |
| --- | --- |
| `APP_NAME`, `APP_BUNDLE_ID` | `apps/mobile/.env` and the EAS environment variables of `preview` and `production`. Blank means "IG-Skool" and `com.igskool.app`. The bundle id cannot change after the first store upload. |
| `EAS_PROJECT_ID` | Printed by `eas init`. `apps/mobile/.env` and the EAS environment variables of every environment. Without it updates are off and push is unavailable. |
| `APP_VARIANT` | Set by each profile in `apps/mobile/eas.json`; leave it out of `.env` (blank means `production`). |
| `EXPO_PUBLIC_*` | The EAS environment variables of each environment (the build does not read `.env` files from the computer). |
| App Store Connect API key, Apple push key, Android upload key, FCM v1 service account | Kept by EAS (`eas credentials`); never in the repository. |
| `REVIEW_ACCOUNT_EMAIL`, `REVIEW_ACCOUNT_CODE` | Not needed at launch: leave both unset (parents have no second step, docs/adr/0132). They matter only when `feature.parent_second_step` and WhatsApp codes are on: then Edge Function secrets (`supabase secrets set ...`), only while a version is in store review (W28). The email of the review parent and a fixed code of exactly 6 digits. Only when both are set, and only for that account while it is a `parent`, the WhatsApp step sends nothing and accepts that code (each use is written to `audit_log`; 5 wrong codes still lock). Staff and every other account are never affected. Unset both (`supabase secrets unset REVIEW_ACCOUNT_EMAIL REVIEW_ACCOUNT_CODE`) as soon as the stores approve. |

The Android icons, the splash, the favicon and the Google Play pictures are made by `pnpm --filter @ig-skool/mobile brand-assets` (needs `rsvg-convert` from librsvg) from the three iOS icons and the flat mark. Run it again only if the mark changes. The new mark (W432) needs a new build of both apps, and the new app icon and feature graphic from `docs/store/graphics` uploaded in Google Play.

### App Store page (W53)

Follow [`store/app-store-checklist.md`](store/app-store-checklist.md) in App Store Connect; it pastes the texts and uploads the pictures from `docs/store/`. What only you can do:

1. Read "Needs the owner" at the top of the checklist: everything there is decided, and it says what needs your hands (the review contact phone, for example, is typed only in App Store Connect).
2. iPad support is on (docs/adr/0106): upload the iPad pictures too. Submit only a production build of version 1.0.0, never a 0.1.0 one.
3. In production: `SECOND_STEP_KEY` set, the Twilio variables unset (no WhatsApp codes at launch), then create the review family (RELEASE.md, step 7). No review switch is needed: the review parent signs in with email and password. Leave `REVIEW_ACCOUNT_EMAIL` and `REVIEW_ACCOUNT_CODE` unset.
4. Resend: move to the **Pro** plan (resend.com, Settings, Billing; $20 a month for 50,000 emails in December 2026) before the public launch. The free plan stops at 100 emails a day, and every email sign-up and password reset is one email. The production script allows 500 sign-in emails an hour.
5. Later, only if you want "Continue with Apple" and "Continue with Google" back: the steps are in [`adr/0125`](adr/0125-first-store-release.md).
6. If the screens change, make new pictures with `pnpm --filter @ig-skool/mobile screenshots --store` (written to `docs/store/screenshots/ios/`).

## Legal pages (W22)

`/privacy` and `/terms` on the web panel are the texts the app launches with: the owner decided that no lawyer reviews them now (W55, [ADR 0059](adr/0059-legal-pages-in-force-without-review.md)). The words are in `apps/web/src/features/legal/model/privacy.ts` and `terms.ts`; the operator is Ahmed Hisham, an individual based in Giza, Egypt, and the address is `support@ig-skool.com`; both are in `publisher` in `apps/web/src/strings.ts` (docs/adr/0126). **Before launch, make that address receive mail** (Email Routing is already on for ig-skool.com in Cloudflare: under Email, Email Routing, Routing rules, check that `support@ig-skool.com` forwards to a confirmed inbox you read), then send it a test email. It receives privacy and deletion requests. The `review(...)` notes in those files are internal and never shown; the open legal questions are listed in [`RELEASE.md`](RELEASE.md), step 1.

No placeholder is left: W173 filled the governing law (Egypt, the courts of Giza) on the owner's decision of 16 December 2026 (ADR 0104). The tests fail if a placeholder comes back without being listed in `PLACEHOLDERS`.

When the words change, change that document's `version` to the date of the change. Other values the pages state come from the code: deletion in the app is immediate, and audit records are kept two years (`retention.audit_log_days`, 730 by default); if you change that setting, change the privacy policy with it. The policy also says that WhatsApp codes, Expo Observe and error reports from children's phones are off at launch: before you set the Twilio variables or turn Observe on (`APP_OBSERVE`), publish a new policy version and tell parents first. The default guardian consent is version `2026-12-26-5` (built up by the migrations; the last is `20261227010000_admin_family_accounts.sql`). Read it in the panel, Settings, Guardian consent. If a project shows an admin's own older text, ask the team for the current words. Never copy the words of an older migration. The phone app links to the pages only when `EXPO_PUBLIC_WEB_URL` is set.

## Accessibility check on a real phone (W25)

Large text and the screen reader were checked in code and tests only (see `docs/DESIGN_REVIEW.md`). Before launch, on one iPhone and one Android phone:

1. Set the largest text size (iOS: Display & Brightness, Text Size, with Larger Accessibility Sizes; Android: Font size at its maximum) and walk the kid flow: Learn, a lesson, its quiz, an exam, Progress. Nothing should clip or overlap; maths should grow with the text.
2. Turn on VoiceOver or TalkBack and do the same flow. Every control should say what it is and what it does.
3. Turn on Reduce Motion (iOS) or Remove animations (Android): the arc and the sheets should fade instead of drawing and sliding.

## Monitoring, uptime and operations (W21)

Everything runs without these; each step turns one part on. Day-to-day operation is in [`OPERATIONS.md`](OPERATIONS.md).

1. **Sentry.** Create one Sentry project (platform "Other"). In its settings: Security & Privacy, turn on "Prevent storing of IP addresses" and keep "Data scrubber" and "Use default scrubbers" on; do not enable Session Replay or User Feedback. Copy its DSN to `SENTRY_DSN` for the functions (`supabase secrets set SENTRY_DSN=...`, optional `SENTRY_ENVIRONMENT`), to `SENTRY_DSN` on the web host, and to `EXPO_PUBLIC_SENTRY_DSN` in the EAS environment of the phone app (the same value; a DSN is public). Before setting it in production, accept Sentry's data processing agreement (its terms forbid personal data without one, and data of children at all): the phone app sends events only while an adult is signed in (W174, adr 0105).
2. **Expo Observe.** Off since W174 (adr 0105): children use the app, and Expo's privacy policy says it does not knowingly collect data from children. It runs only in a build made with `APP_OBSERVE=on` in the EAS environment (and an EAS project id). Leave it unset for store builds; before turning it on anywhere children use the app, change the privacy policy, the App Store and Play answers (docs/store) and re-check docs/store/families-audit.md. Even with it on, the app measures only an adult's session: the build never grants consent, and the app grants it once a parent, teacher, editor or admin is signed in and revokes it (deleting what was collected) for a kid or a signed-out phone (adr 0105, addendum). A parent who signs in after a kid in the same launch is measured from the next launch.
3. **Uptime monitor.** In any uptime service (for example Better Stack or UptimeRobot, free tier), add two checks every minute: `https://<web panel>/api/health` and `https://<project ref>.supabase.co/functions/v1/health` (deploy the `health` function with the others; it needs no JWT, `config.jsonc` says so). Alert by email after two failures.
4. **Backups.** Before launch, choose the Supabase plan and decide on point-in-time recovery, then run the first restore drill in `OPERATIONS.md` and fill in its log.
5. **Maestro.** To run the phone flows, install Maestro and follow "End-to-end flows" in `OPERATIONS.md`.

## Lesson videos (W42)

The videos render from `video/scenes.js` without any account; see [`tooling/lesson-video/README.md`](../tooling/lesson-video/README.md). To finish a lesson video:

1. Record the narration of `video/script.md` as one `audio.mp3` per lesson (kept out of git) and note where each scene's narration starts and ends in `video/timings.json`.
2. Render with `node render.mjs <lesson-dir> --audio audio.mp3 --timings timings.json` (needs `ffmpeg` and a Chromium for Playwright) and upload the MP4 and `video/captions.vtt` in the admin video page.

The "Publish lessons" workflow (W48) now does all of this by itself; the steps above are only for
a video made by hand. See docs/CONTENT_PIPELINE.md.

## Publishing lessons automatically (W48)

1. Mux on the Supabase project: "Video with Mux" above, steps 1 to 6 (the five `MUX_*` secrets go in
   the Supabase dashboard, the project, Edge Functions, Secrets; not in GitHub).
2. ElevenLabs: create an API key (Text to Speech and Voices read; set a monthly credit limit), add
   the library voice "Sattar - Warm Egyptian explainer" to My voices, and add the key as the GitHub
   repository secret `ELEVENLABS_API_KEY`. Without it the videos have captions but no voice.
3. Optional: the repository variable `PUBLISH_WITHOUT_VIDEO` = `true` publishes lessons while Mux is
   not set up (default: they wait as drafts).
4. Actions, "Publish lessons", Run workflow on `main`. After that every merge that changes
   `content/**` publishes by itself.

## App fixes without the Mac (W59)

The "App update" and "App build" workflows ([`APP_UPDATES.md`](APP_UPDATES.md), one-time steps):
the repository secret `EXPO_TOKEN` (an Expo robot user with the Developer role, or a personal
access token; a repository secret, which production runs read too), the repository variables
`EAS_PROJECT_ID` and, for builds, `ASC_APP_ID` (the app's Apple ID in App Store Connect), and the
test values in the EAS environment `preview`. Then one new test build ("App build", target
`test`), installed from TestFlight. Actions, "App update", action `check` tests the token without
sending anything.

## Sign the over-the-air updates (W492)

Code signing stops anyone who can publish an update — a leaked `EXPO_TOKEN`, a compromised Expo
account — from pushing code the app will run: the app verifies every update against a certificate
embedded in the build (docs/adr/0179). The code supports it already; signing turns on only once the
certificate is in place. One-time steps, on a trusted machine:

1. Generate the key pair and certificate from `apps/mobile`:
   `npx expo-updates codesigning:generate --key-output-directory keys --certificate-output-directory certs --certificate-validity-duration-years 10 --certificate-common-name "IG-Skool"`.
   This writes `keys/private-key.pem`, `keys/public-key.pem` and `certs/certificate.pem`.
2. Commit **only** `apps/mobile/certs/certificate.pem` (it is public). The `keys/` folder and any
   `*private-key*.pem` are git-ignored; never commit the private key.
3. Store `keys/private-key.pem` where the release owner keeps signing material (a password manager
   or an EAS secret). Losing it means no more signed updates for this certificate; leaking it
   reopens the hole.
4. Set the build variable `CODE_SIGNING_CERTIFICATE=./certs/certificate.pem` in the EAS environments
   that ship updates (`preview` and `production`). With it blank, updates stay unsigned.
5. Sign every publish: run `eas update` with `--private-key-path keys/private-key.pem`, or store the
   key as an EAS secret so EAS signs. The key id is `main` and the algorithm `rsa-v1_5-sha256`
   (`codeSigningMetadata` in `app.config.ts`); keep them in step if you rotate the key.
6. The certificate is part of the fingerprint, so **run a new "App build"** (iOS and Android) and
   release it. Only builds that carry the certificate verify updates; installs from before keep
   accepting unsigned updates until they are replaced by the new store release.

To rotate the key later, repeat steps 1–3 with a new certificate, commit it, and ship a new build.

## Tablets (W175)

The app runs on iPads and Android tablets (owner's decision, 16 December 2026; ADR 0106). Checked without a device: unit tests of the width rule and of the video and screen columns at tablet sizes, and web renders of the six store screens at iPad 13-inch (upright and turned), iPad 11-inch, a 10-inch Android tablet turned and an iPad in split view (`pnpm --filter @ig-skool/mobile screenshots --tablet`, pictures in `apps/mobile/.screenshots/tablet/`). Still to check on a real iPad and a real Android tablet (Android 16 or later), signed in as a kid and as a parent:

- Turn the tablet while a lesson plays, and use split view or Stage Manager: the video stays centred, no wider than half the screen's height allows, and keeps playing; the username stays over the picture; full screen fills the screen.
- The mini player (scroll the notes down) sits in a corner of the content and can be tapped back.
- Exam with the maths keypad, turned: the question scrolls above the keypad, the timer keeps counting.
- A quiz with the maths keypad in Slide Over (320 points): all six columns of both pages lie inside the window and every key can be tapped.
- A lab, a PDF a teacher added, the sign-in code boxes and the Turnstile check at tablet width.
- Screenshots and screen recording are blocked, and push notifications arrive.
- Android: `screenOrientation="portrait"` is ignored on tablets by Android 16 for apps that target API 36, so the app also turns there.

## The name "IG-Skool" (W222)

The app is now called "IG-Skool" (owner's decision, 26 December 2026; before that "IG Skoool"). The steps and what each one changes are in [`RELEASE.md`](RELEASE.md), "The rename to IG-Skool". In short:

1. expo.dev, project `ig-skool`, Environment variables: `APP_NAME` = `IG-Skool Test` in Preview; in Production `IG-Skool` or deleted. Change it just before the next build: builds with the old name get no more app updates after it.
2. GitHub, Settings, Environments, `production`, variable `EMAIL_FROM` = `IG-Skool <no-reply@ig-skool.com>` (ig-skool.com "Verified" in Resend first), then run the "Production environment" workflow once, and the "Test environment" workflow once.
3. The next "App build" carries the new name under the home-screen icon; an app update cannot change it.
4. Supabase, the test project, wherever its sender was typed by hand: Edge Functions, Secrets, `EMAIL_FROM`, and Authentication, Emails, SMTP settings (sender email `no-reply@ig-skool.com`, sender name `IG-Skool`).
5. Type the name `IG-Skool` in App Store Connect (App Information, Name) and Play Console (Main store listing, App name).
