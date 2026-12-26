# Release

From "no accounts" to "in review" on the App Store and Google Play, in order. Each step says who does it, what it needs and how long it can take. Keys and settings for the backend services are in [`SETUP.md`](SETUP.md); this page links to it instead of repeating it. Store texts are in [`store/listing.md`](store/listing.md).

Nothing here creates an account or a build by itself: the owner does each step, signed in to their own accounts.

## What the repository already has

- `apps/mobile/app.config.ts`: the app name and bundle id from `APP_NAME` and `APP_BUNDLE_ID` (working values "IG-Skool" and `com.igskool.app`), the EAS project from `EAS_PROJECT_ID`, Android backup off, unused Android permissions blocked, the iOS export compliance answer (standard HTTPS only), and updates tied to the native side of each build (`runtimeVersion` policy `fingerprint`, docs/adr/0064). Development and preview builds get their own name and id (`IG-Skool (dev)`, `com.igskool.app.dev`; `.preview`), so they install beside the store app.
- `apps/mobile/eas.json`: five build profiles, each with its update channel and EAS environment: `development` (development client, internal), `preview` (internal, Android APK), `test` (the store app pointed at the test project, for TestFlight only, below), `test-apk` (the same test app as an installable Android APK, internal; W162) and `production` (store, build number raised by EAS). `eas submit` sends Android builds to the internal track as a draft.
- Icon, Android adaptive and themed icons, and splash in `apps/mobile/assets/images`, drawn from the arc mark in ink and brass by `pnpm --filter @ig-skool/mobile brand-assets` (needs `rsvg-convert`).
- The privacy policy and the terms at `<web panel>/privacy` and `<web panel>/terms`, public and in force (docs/adr/0059-legal-pages-in-force-without-review.md). The phone app links to them from sign-up and from the parent's Settings once `EXPO_PUBLIC_WEB_URL` is set; the web panel's sign-in links to them.
- Account deletion in the app: parent, Settings tab, "Delete family account", type DELETE, "Delete family account" (three taps and a word). One child: Family tab, the child, "Remove <name>" under Manage.
- A database test (`supabase/tests/130_review_demo.test.sql`) that proves the reviewer's path works on the demo data of `supabase/seed.sql`: the parent sees the child after the second step, the child reaches the published lessons with their quiz and exam, the teacher sees the child.

## The order at a glance

Start the slow steps first; they run in parallel with the rest.

| # | Step | Slow part |
| --- | --- | --- |
| 1 | Decide the name, company, domain and contact email; brief the lawyer | Lawyer review: weeks |
| 2 | D-U-N-S number for the company | Up to about 30 days |
| 3 | Apple Developer Program as an organisation | Days to weeks after D-U-N-S |
| 4 | Google Play developer account | Identity check: days |
| 5 | Backend accounts and keys (SETUP.md) | Meta approval of the WhatsApp sender in Twilio: days |
| 6 | Expo account, EAS project and credentials | Minutes |
| 7 | Production content and the review family | Recording lessons |
| 8 | Builds and internal testing | Hours |
| 9 | Google closed test (personal accounts only) | 14 days, then up to 7 days for production access |
| 10 | App Store listing, privacy answers, age rating, submit | Review: usually a day or two |
| 11 | Google Play listing, data safety, content rating, submit | Review: days |

## 1. Decisions and the lawyer

1. Final app name and bundle id. The bundle id cannot change after the first upload to either store. Letters, digits and dots only, for example `com.<company>.igskool`. Set them as `APP_NAME` and `APP_BUNDLE_ID` (step 6).
2. The company that publishes the app, its address, a domain for the web panel and email, and a contact email that is read (for example `privacy@<domain>`).
3. Give the lawyer: [`/privacy`](../apps/web/src/features/legal/model/privacy.ts) and [`/terms`](../apps/web/src/features/legal/model/terms.ts) (the words live in those two files), the guardian consent text (Settings in the web panel; the phone app shows that text), the privacy answers below, and this list of questions:
   - Egypt's Personal Data Protection Law (Law No. 151 of 2020) and its executive regulations (2025): whether they apply, any registration or licence with the Personal Data Protection Center, a data protection officer, the legal basis for each use of data, and the handling of children's data.
   - The laws of the other countries where the app will be offered (choose the countries in the stores to match).
   - The age from which a child may agree alone, and whether the guardian consent and the way a parent is identified are enough.
   - Transfers of data to the providers' countries (Supabase region, Mux, Twilio, Cloudflare, Resend, Expo, Sentry).
   - Retention periods, the limits of liability, the governing law, the app's name and listing (no exam board or syllabus is named in anything users or stores see; the final name is the owner's call), and the rules for children under 13 (Years 7 and 8 start at about 11).
4. Done in W55 (ADR 0059): the owner decided to launch with the current texts without a lawyer's review. The publisher is filled in, the draft notice is gone, the `review` notes stay internal, and each `version` is its date. W173 (16 December 2026, ADR 0104) filled the governing law (Egypt, courts of Giza), rewrote the privacy policy to name only what the code collects at launch, and published guardian consent `2026-12-16`; the points a lawyer should confirm are in ADR 0104. Open legal questions, for whenever a lawyer looks at them: every question in point 3; the operator's full legal name and street address, and whether an individual may run the service on these words (the pages say "operated by Ahmed Hisham, an individual based in Giza, Egypt", docs/adr/0126); the regions where the data is kept (the pages say only that providers may keep it outside the user's country); how long backups keep deleted data (the pages say "when those backups expire"); and a data protection officer or a registration with the Personal Data Protection Center, if needed. If the consent text changes, publish it in Settings under a new version.

## 2 and 3. Apple Developer Program as an organisation

**Not needed now:** there is no registered company (docs/adr/0126), so the app goes out from the owner's personal account and the App Store shows the owner's own name. The steps below are only for a company founded later.

1. A legal entity (a company; not a trade name), a website on the company's domain, an email on that domain, and the authority to sign for the company.
2. A D-U-N-S number for the company. Check or request it on Apple's D-U-N-S lookup page (from the enrolment page); it is free and can take up to about 30 days. The name and address must match the company's registration exactly.
3. An Apple Account with two-factor authentication, then enrol at developer.apple.com, "Enroll", "Organization". Apple may phone to verify. The fee is yearly (99 USD at the time of writing).
4. In App Store Connect: Users and Access, add anyone who helps, with the least role they need.
5. Agreements, Tax and Banking: accept the Free Apps agreement (the paid one only when plans are added).

## 4. Google Play developer account

1. Create the account at play.google.com/console with a Google account kept for the business. Choose "Organization" if the company has a D-U-N-S number (step 2): organisation accounts do not need the closed test of step 9. A "Personal" account is quicker to open but needs it.
2. Pay the one-time registration fee, verify identity (and the organisation), and verify the contact phone and email. This can take a few days.

## 5. Backend accounts and keys

The production project, its secrets and its settings are set up by one workflow: follow [`PRODUCTION_ENVIRONMENT.md`](PRODUCTION_ENVIRONMENT.md) (it links back here for the store parts). The details of each service are in [`SETUP.md`](SETUP.md) from "Needed before launch" down: hosted Supabase (production project, sign-in settings, functions and secrets), Mux, Resend with the domain, Sentry, Twilio Verify and the WhatsApp sender (start early: Meta approves the business and the sender; the codes go through Twilio Verify and are checked by our own functions, so no Supabase phone-MFA add-on is needed), Cloudflare Turnstile, and hosting for the web panel on the domain. Publish the web panel before submitting: both stores check the privacy policy link.

The first release hides Apple and Google sign-in (docs/adr/0125). To offer them later they need their keys (SETUP.md, "Sign-in settings", step 4):

- Sign in with Apple: in the Apple developer account, an App ID with "Sign in with Apple" for the bundle id, a Services ID and a key; their values go to the Supabase Apple provider. The App Store requires Sign in with Apple wherever Google sign-in is offered (App Review Guideline 4.8); the app never shows Google without Apple on the iPhone.
- Google: an OAuth client in Google Cloud for the web flow, with the consent screen published, and its values in the Supabase Google provider.

## 6. Expo, EAS project and credentials

1. Create an Expo account (an organisation for the company is best), then on the computer: `npm install -g eas-cli`, `eas login`.
2. In `apps/mobile`: `eas init`. Because the config is dynamic, EAS prints the project id instead of writing it: put it in `apps/mobile/.env` as `EAS_PROJECT_ID=<id>`.
3. EAS environment variables (expo.dev, the project, Environment variables, or `eas env:create`), for each of `development`, `preview` and `production`, visibility "Plain text" or "Sensitive" (none of them is a secret; all end up in the app):
   `EAS_PROJECT_ID`, `APP_NAME`, `APP_BUNDLE_ID`, `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY` (the publishable key), `EXPO_PUBLIC_TURNSTILE_SITE_KEY`, `EXPO_PUBLIC_WEB_URL` (the web panel address; without it the privacy links are hidden). Use the production Supabase project only in `production`. Never set `EXPO_PUBLIC_GALLERY`. `APP_VARIANT` is set by `eas.json`.
4. Credentials: let EAS create and keep them (`eas credentials`): the iOS distribution certificate and provisioning profiles, the Android upload key, the Apple push key (APNs) and the Google service account key for FCM v1 (SETUP.md, "Notifications", step 1).
5. App Store Connect API key for `eas submit` (App Store Connect, Users and Access, Integrations), stored in EAS.

## 7. Production content and the review family

The seed file is for local and CI databases only and never runs in production. Reviewers sign in to the production app, so they need real accounts there:

1. Publish at least one chapter (section) with a few lessons, each with a ready video (Mux), notes and a quiz, and the chapter's exam, from the web panel or with "Publish lessons to production".
2. A reviewer cannot receive a WhatsApp code, and WhatsApp codes are off at launch. Turn on the review account switch (W28) **before** you create the review family: set the Edge Function secrets `REVIEW_ACCOUNT_EMAIL` (the email of the review parent you are about to create, one the owner reads, for example `review@<domain>`) and `REVIEW_ACCOUNT_CODE` (a fixed code of exactly 6 digits) with `supabase secrets set` (SETUP.md, "Release"). Only that account, and only while it is a parent, is then offered WhatsApp as its second step; no WhatsApp message is sent to it, and the fixed code is accepted to set it up and at every sign-in. With either secret unset the switch is off, and the account gets the authenticator app instead. Choose a fixed code that is not easy to guess and use it nowhere else.
3. Create the review family through the app itself, as a parent would: sign up with that same email and confirm it with the emailed code. On "Add your WhatsApp number" enter any phone number the owner holds (with a country code that `WHATSAPP_COUNTRY_CODES` allows, when it is set), tap "Send code" (no message is sent) and enter the fixed code.
4. Add one child (for example username `review_student`, first name "Sam"). Children have no password: they sign in with a one-time code from the parent's app (8 digits, 10 minutes, used once).
5. Sign in as the child once on a test phone with such a code, then watch part of a lesson and sit a quiz, so that the parent's screens show progress.
6. Walk the reviewer's path yourself on a phone that has never signed in: sign in as the review parent, tap "Send code" on the second step and enter the fixed code, open the child in the Family tab, tap "Code for a new device", then "Use on this phone" (or sign out, choose "Student" on the sign-in screen and enter that code). Then check every screen the reviewer will see: sign-up (privacy and terms links open), the parent's Family, Inbox and Settings tabs, the child's Learn, Progress, Inbox and Me tabs, a lesson video, a quiz and an exam with their results, and the delete family screen (do not finish it).
7. **After both stores approve the release, unset the review switch's secrets** (`supabase secrets unset REVIEW_ACCOUNT_EMAIL REVIEW_ACCOUNT_CODE`), so the fixed code stops working. Turn it on again, with a new fixed code, only while a new version is in review. Know what this costs: the review parent has no other second step, so while the secrets are unset nobody can sign in as it, and Google Play, which can check an app again at any time with the credentials given under "App access", then cannot get in. Whether to keep the switch on while the app is in the stores is the owner's choice (docs/REVIEW_LOG.md, O-29).

## 8. Builds and internal testing

From `apps/mobile`:

- `eas build --profile development --platform all`: development client for the team (installs as "IG-Skool (dev)").
- `eas build --profile preview --platform all`: internal builds of the store code for testers; check the icon, the splash, screenshot blocking and push on real phones (SETUP.md, "Phone app sign-in" step 4 and "Lesson player on a real phone").
- `eas build --profile test --platform ios`: the store app pointed at the test project (EAS environment `preview`, channel `test`, named "IG-Skool Test"; W54). For TestFlight testing only; never submit it for review.
- `eas build --profile test-apk --platform android`: the same test app as an Android APK, installed from its expo.dev build page (GitHub: "App build", target `test`, platform `android`; docs/APP_UPDATES.md).
- `eas build --profile production --platform all`, then `eas submit --profile production --platform ios` (goes to TestFlight) and `--platform android` (goes to the internal track as a draft).
- Fixes in JavaScript only go out as updates through the "App update" workflow (test after every merge, production by itself after test and CI once automatic deploys are on; [`APP_UPDATES.md`](APP_UPDATES.md)). They reach only builds with the same fingerprint. Anything native (a new library, a permission, the icon) needs a new build ("App build" workflow or the Mac script); raise `version` in `app.config.ts` for a store release.

### The Android store build and its first upload to Google Play (W172)

Everything in the code is ready for it; these are the owner's steps, in order, once the Google Play account (step 4) is open:

1. Firebase for Android push: [`SETUP.md`](SETUP.md), "Push on Android: the Firebase project" (about 15 minutes). This can wait: without it the app works and only push on Android is off, but a build made before it has no push, so it is quicker to do it first.
2. Build: GitHub, **Actions**, **App build**, **Run workflow**: branch `main`, target **`production`**, platform **`android`**, confirm **`production`**. Approve the run when GitHub asks (environment `production`). The run checks the production server and the EAS values, starts the build and says so in its summary; it submits nothing. The build takes about 15 to 45 minutes on expo.dev and is an App Bundle (`.aab`), the format Google Play takes. The first Android build makes the Android signing key on EAS by itself (the same key as the Android test app, since both use `com.igskool.app`).
3. expo.dev, the project, **Builds**, the new Android build: **Download** the `.aab` file.
4. Play Console, **Create app** (step 11 lists its answers), then **Testing**, **Internal testing**, **Create new release**. Google asks about app signing the first time: choose **Use Google-generated key** (Play App Signing; the EAS key becomes the upload key). Upload the `.aab`, give the release a name (for example `1.0.0 (1)`), **Next**, **Save and publish**.
5. **Testers** tab of Internal testing: add your own Google account (and the testers' accounts, up to 100), save, and open the "Join on the web" link on the Android phone. Install from Google Play. Uninstall "IG-Skool Test" first if the APK of the test app is on that phone with the same package (Android refuses to install one over the other).
6. Later builds: the same "App build" run, then upload the new `.aab` the same way (raise `version` in `app.config.ts` for a store release; EAS raises the build number by itself). Automatic uploads with `eas submit` need a Google service account key in EAS: add it only when wanted (Expo's "Submit to the Google Play Store" guide).
7. For the closed test (step 9) and production, promote the same release from Internal testing in Play Console.

Checked in the code on 16 December 2026, without building (no Android phone or build was used): target API 36 and minimum 24 come from React Native 0.88.1 (`gradle/libs.versions.toml`), which Expo SDK 58 uses; Google Play needs API 36 for new apps. `npx expo prebuild --platform android` (run locally and thrown away) gives `android:allowBackup="false"`, only the `igskool` scheme (no web links), and, with `GOOGLE_SERVICES_JSON` set, the Google services plugin and the file in the project; without it neither. Screenshot blocking on Android is the window's secure flag (`expo-screen-capture`), and React Native 0.88.1 copies that flag to the window of a sheet or dialog when it opens. Every outside link goes through `app/+native-intent.tsx` (`safeSystemPath`). The session is kept with `expo-secure-store`, whose values are encrypted with a key in the Android Keystore.

## 9. Google closed test (new personal accounts)

Personal developer accounts created after 13 November 2023 must run a closed test with at least 12 testers who stay opted in for at least 14 days in a row before production opens. Organisation accounts skip this step.

1. Play Console, Testing, Closed testing: create a track, upload the production build (or promote it from internal), add the testers' Google accounts by email list or Google Group, and share the opt-in link.
2. Recruit at least 12 real people (families who will use the app suit well; a tester who opts out and back in restarts their 14 days). Ask them to use it on several days and to send feedback.
3. After 14 days: Dashboard, "Apply for production". The form asks how testers were recruited and engaged, their feedback, the audience and value of the app, and what changed after the test. Google answers in about 7 days.

## 10. App Store: listing, privacy, age rating, review

The app record exists (App Store Connect app id 6847022331) and a first build is on TestFlight. Every field to fill in, in order, with the value to paste or the answer to choose (app information, price and availability, the age rating questionnaire and the Kids Category, App Privacy, export compliance, review account and notes, URLs, copyright, screenshots), is in [`store/app-store-checklist.md`](store/app-store-checklist.md), checked against Apple's pages on 14 December 2026. Its "Needs the owner" list at the top names what is still to decide.

In short: category Education, not the Kids Category; price free; rating 4+ from the questionnaire, no override; no data used for tracking; export compliance answered in the build (`usesNonExemptEncryption: false`); the review parent passes the second step with the review switch (step 7); screenshots in `store/screenshots/ios/`.

## 11. Google Play: listing, data safety, content rating, review

Every answer to type in Play Console (create app, countries, app content, content rating, target audience with the Families policy, Data safety, advertising id, account deletion) is in [`store/play-console.md`](store/play-console.md), written from the app as built at launch (W174). The audit of every outside service against Google's Families policy and Apple's rules for children is [`store/families-audit.md`](store/families-audit.md); read its "Open points" before ticking the Families policy declaration.

In short: name `IG-Skool`, Egypt only, Education, free, no ads, no advertising id; target ages 9–12, 13–15, 16–17 and 18 and over (so the Families policy applies); Data safety: collected, not shared, encrypted in transit, deletion in the app and at `/privacy#choices`.

### Submit

Release the production build on the closed testing track (step 9) and, once production access is granted, create a production release with the same build and the "What's new" text, choose countries, then "Send for review". The Publishing overview shows "In review".

## The rename to "IG-Skool" (W222, 26 December 2026)

The owner renamed the app to "IG-Skool" (a hyphen, two letters o). It was "IG Skoool" from 20 December (W196) and "IG Skool" before that. How each part reaches people:

- Texts inside the app (sign-in, settings, the authenticator label, notifications), the web panel, the legal pages, the emails and the guardian consent arrive with the next app update, panel deploy and server deploy that follow the merge. Nothing to do.
- The name under the home-screen icon is native: it changes only with the **next new build** (Actions, "App build"). An app update cannot change it. Production builds are named "IG-Skool", test builds "IG-Skool Test", development builds "IG-Skool (dev)".
- The store names are typed by the owner: App Store Connect, the app, App Information, Name `IG-Skool` (changeable only while a new version is being prepared or in review), and Play Console, Grow, Store presence, Main store listing, App name `IG-Skool`.
- expo.dev, project `ig-skool`, Environment variables: set `APP_NAME` to `IG-Skool Test` in **Preview**, and to `IG-Skool` in **Production** if it is set there (or delete it there: blank means "IG-Skool"). Do this just before starting the next build: the name is part of the fingerprint, so once it changes, app updates no longer reach the builds made with the old name.
- GitHub, Settings, Environments, `production`, variable `EMAIL_FROM`: `IG-Skool <no-reply@ig-skool.com>`, then run the "Production environment" workflow once (the domain ig-skool.com must show "Verified" in Resend first). It copies the sender to the server functions and sets the sender name and the email templates of Supabase Auth. The "Test environment" workflow, run once, sets the new templates on the test project.
- Authenticator apps keep the label "IG Skool" or "IG Skoool" for codes added before the rename; the codes still work. New sign-ups see "IG-Skool".
- Left as they were on purpose: the repository, package names, the bundle id `com.igskool.app`, the URL scheme `igskool`, the web address, the EAS project, the Supabase projects, the kids' internal address domain, environment variable names, buckets, files and folders, and the history in `docs/adr` and the merged migrations.

## Before every release

1. `version` in `apps/mobile/app.config.ts` raised for any native change; the build number is raised by EAS.
2. CI green on `main`; preview build checked on one iPhone and one Android phone.
3. The review family still signs in, and its lessons still play; turn the review switch on for the review and off after approval (step 7).
4. "What's new" written; privacy answers still true (a new data type or provider means new answers and a new privacy policy version).
