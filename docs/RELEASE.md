# Release

From "no accounts" to "in review" on the App Store and Google Play, in order. Each step says who does it, what it needs and how long it can take. Keys and settings for the backend services are in [`SETUP.md`](SETUP.md); this page links to it instead of repeating it. Store texts are in [`store/listing.md`](store/listing.md).

Nothing here creates an account or a build by itself: the owner does each step, signed in to their own accounts.

## What the repository already has

- `apps/mobile/app.config.ts`: the app name and bundle id from `APP_NAME` and `APP_BUNDLE_ID` (working values "IG Skool" and `com.igskool.app`), the EAS project from `EAS_PROJECT_ID`, Android backup off, unused Android permissions blocked, the iOS export compliance answer (standard HTTPS only), and updates tied to the store version (`runtimeVersion` policy `appVersion`). Development and preview builds get their own name and id (`IG Skool (dev)`, `com.igskool.app.dev`; `.preview`), so they install beside the store app.
- `apps/mobile/eas.json`: three build profiles, each with its update channel and EAS environment: `development` (development client, internal), `preview` (internal, Android APK) and `production` (store, build number raised by EAS). `eas submit` sends Android builds to the internal track as a draft.
- Icon, Android adaptive and themed icons, and splash in `apps/mobile/assets/images`, drawn from the arc mark in ink and brass by `pnpm --filter @ig-skool/mobile brand-assets` (needs `rsvg-convert`).
- The privacy policy and the terms at `<web panel>/privacy` and `<web panel>/terms`, public, marked as drafts. The phone app links to them from sign-up and from the parent's Settings once `EXPO_PUBLIC_WEB_URL` is set; the web panel's sign-in links to them.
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
4. Done in W55 (ADR 0059): the owner decided to launch with the current texts without a lawyer's review. The publisher is filled in, the draft notice is gone, the `review` notes stay internal, and each `version` is its date. Still open before the pages are complete: `[Country of law]` (SETUP.md, "Legal pages"). Open legal questions, for whenever a lawyer looks at them: every question in point 3; the publisher's full legal name, legal form, commercial registration and street address (the pages say "vehiclecoders, Giza, Egypt"); the regions where the data is kept (the pages say only that providers may keep it outside the user's country); how long backups keep deleted data (the pages say "when those backups expire"); and a data protection officer or a registration with the Personal Data Protection Center, if needed. If the consent text changes, publish it in Settings under a new version.

## 2 and 3. Apple Developer Program as an organisation

Apple lists the app under the name of the enrolled entity, so enrol the company, not a person.

1. A legal entity (a company; not a trade name), a website on the company's domain, an email on that domain, and the authority to sign for the company.
2. A D-U-N-S number for the company. Check or request it on Apple's D-U-N-S lookup page (from the enrolment page); it is free and can take up to about 30 days. The name and address must match the company's registration exactly.
3. An Apple Account with two-factor authentication, then enrol at developer.apple.com, "Enroll", "Organization". Apple may phone to verify. The fee is yearly (99 USD at the time of writing).
4. In App Store Connect: Users and Access, add anyone who helps, with the least role they need.
5. Agreements, Tax and Banking: accept the Free Apps agreement (the paid one only when plans are added).

## 4. Google Play developer account

1. Create the account at play.google.com/console with a Google account kept for the business. Choose "Organization" if the company has a D-U-N-S number (step 2): organisation accounts do not need the closed test of step 9. A "Personal" account is quicker to open but needs it.
2. Pay the one-time registration fee, verify identity (and the organisation), and verify the contact phone and email. This can take a few days.

## 5. Backend accounts and keys

Follow [`SETUP.md`](SETUP.md) from "Needed before launch" down: hosted Supabase (production project, sign-in settings, functions and secrets), Mux, Resend with the domain, Sentry, Twilio Verify and the WhatsApp sender (start early: Meta approves the business and the sender; the codes go through Twilio Verify and are checked by our own functions, so no Supabase phone-MFA add-on is needed), Cloudflare Turnstile, and hosting for the web panel on the domain. Publish the web panel before submitting: both stores check the privacy policy link.

For the stores, Apple and Google sign-in need their keys (SETUP.md, "Sign-in settings", step 4):

- Sign in with Apple: in the Apple developer account, an App ID with "Sign in with Apple" for the bundle id, a Services ID and a key; their values go to the Supabase Apple provider. The App Store requires Sign in with Apple wherever Google sign-in is offered (App Review Guideline 4.8); the app shows both on iPhone.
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

1. Publish at least one section with a few lessons, each with a ready video (Mux), notes, a quiz and an exam, from the web panel.
2. Create the review family through the app itself, as a parent would: sign up with an email the owner reads (for example `review@<domain>`), confirm it, and verify a WhatsApp number the owner holds as the second step.
3. Add one child (for example username `review_student`, first name "Sam"). Children have no password: they sign in with a one-time code from the parent's app (8 digits, 10 minutes, used once).
4. Sign in as the child once on a test phone with such a code, then watch part of a lesson and sit a quiz, so that the parent's screens show progress.
5. A reviewer cannot receive a WhatsApp code. Turn on the review account switch (W28): set the Edge Function secrets `REVIEW_ACCOUNT_EMAIL` (the review parent's email) and `REVIEW_ACCOUNT_CODE` (a fixed code of exactly 6 digits) with `supabase secrets set` (SETUP.md, "Release"). Only that account, and only while it is a parent, then passes the WhatsApp step with the fixed code; no WhatsApp message is sent to it. With either secret unset the switch is off. Choose a fixed code that is not easy to guess and use it nowhere else.
6. Walk the reviewer's path yourself on a phone that has never signed in: sign in as the review parent, tap "Send code" on the second step and enter the fixed code, open the child in the Family tab, tap "Code for a new device", then "Use on this phone" (or sign out, choose "Student" on the sign-in screen and enter that code). Then check every screen the reviewer will see: sign-up (privacy and terms links open), the parent's Family, Inbox and Settings tabs, the child's Learn, Progress, Inbox and Me tabs, a lesson video, a quiz and an exam with their results, and the delete family screen (do not finish it).
7. **After both stores approve the release, unset the review switch's secrets** (`supabase secrets unset REVIEW_ACCOUNT_EMAIL REVIEW_ACCOUNT_CODE`), so the fixed code stops working. Turn it on again, with a new fixed code, only while a new version is in review.

## 8. Builds and internal testing

From `apps/mobile`:

- `eas build --profile development --platform all`: development client for the team (installs as "IG Skool (dev)").
- `eas build --profile preview --platform all`: internal builds of the store code for testers; check the icon, the splash, screenshot blocking and push on real phones (SETUP.md, "Phone app sign-in" step 4 and "Lesson player on a real phone").
- `eas build --profile production --platform all`, then `eas submit --profile production --platform ios` (goes to TestFlight) and `--platform android` (goes to the internal track as a draft).
- Fixes in JavaScript only can go out as updates: `eas update --channel production --message "<what changed>"`. They reach only builds of the same app version. Anything native (a new library, a permission, the icon) needs a new build and a higher `version` in `app.config.ts`.

## 9. Google closed test (new personal accounts)

Personal developer accounts created after 13 November 2023 must run a closed test with at least 12 testers who stay opted in for at least 14 days in a row before production opens. Organisation accounts skip this step.

1. Play Console, Testing, Closed testing: create a track, upload the production build (or promote it from internal), add the testers' Google accounts by email list or Google Group, and share the opt-in link.
2. Recruit at least 12 real people (families who will use the app suit well; a tester who opts out and back in restarts their 14 days). Ask them to use it on several days and to send feedback.
3. After 14 days: Dashboard, "Apply for production". The form asks how testers were recruited and engaged, their feedback, the audience and value of the app, and what changed after the test. Google answers in about 7 days.

## 10. App Store: listing, privacy, age rating, review

App Store Connect, Apps, "+", New App: platform iOS, the name, primary language English (U.K.) or (U.S.), the bundle id, a SKU (any internal code).

### App information

- Category: Education. Not the Kids category.
- Privacy policy URL: `https://<web panel>/privacy`. Terms: Apple's standard licence is fine; add `https://<web panel>/terms` as the EULA link or in the description.
- Content rights: the app shows content the company owns or licensed.

### App privacy (the "nutrition label")

Data used to track you: none. No data is used for tracking or advertising, and no data broker receives any. For each type below, "Linked to the user: yes", "Used for tracking: no".

| Apple data type | What it is in IG Skool | Purpose |
| --- | --- | --- |
| Contact info, Email address | Parent's and teacher's sign-in email | App functionality |
| Contact info, Name | Parent's display name, child's first name | App functionality |
| Contact info, Phone number | Parent's WhatsApp number for sign-in codes (optional) | App functionality |
| Identifiers, User ID | The account id | App functionality |
| Identifiers, Device ID | The random installation id of the phone a child signs in on | App functionality |
| User content, Other user content | Quiz and exam answers | App functionality |
| Usage data, Product interaction | Lesson video progress, completed lessons | App functionality |
| Diagnostics, Crash data and Performance data | Error reports (Sentry), once monitoring is on | App functionality |
| Other data | Grades and the guardian consent record | App functionality |

Not collected: location, contacts, photos or videos, audio, browsing or search history, health, financial information, purchases, advertising data. If the monitoring work sends the user id with error reports, mark the diagnostics "linked"; otherwise "not linked".

### Age rating

Answer the questionnaire as the app is: no violence, no sexual content or nudity, no profanity, no horror, no drugs, alcohol or tobacco, no gambling or contests, no medical or wellness content, no unrestricted web access (the in-app browser opens only the app's own legal pages), no user-generated content shared with others and no messaging between users. In-app controls: yes, parental controls (the parent creates and manages each child's account, and a child signs in only with a one-time code from the parent). Age assurance: no.

The calculated rating will likely be the lowest. The terms set the children's age at about 11 to 18 (Year 7 to Year 12, W34), so do not override to 13+: keep the calculated rating, or the one the lawyer advises. "Made for Kids": no.

### Review notes and demo account

App Review Information: sign-in required, with the review parent's email and password, and in Notes the text of [`store/review-notes.md`](store/review-notes.md) filled in: the fixed second-step code of the review switch (step 7) and the path to the student sign-in (parent, Family, the child, "Code for a new device", sign out, "Student", enter the code). Contact: a person and phone number reachable during review.

### Build and submit

Pick the TestFlight build, answer export compliance (already set: standard encryption only), add the screenshots and texts from `store/listing.md`, set the price to free and the countries chosen with the lawyer, then "Add for Review" and "Submit". Status becomes "Waiting for Review", then "In Review".

## 11. Google Play: listing, data safety, content rating, review

Play Console, Create app: name, default language, App (not game), Free, accept the declarations. Then the Dashboard's "Set up your app" list:

- **Privacy policy**: `https://<web panel>/privacy`.
- **App access**: "All or some functionality is restricted". Add the review parent's email and password, and the notes from `store/review-notes.md` with the fixed second-step code of the review switch (step 7).
- **Ads**: no ads.
- **Content rating** (IARC questionnaire): category "Reference, news or educational"; violence, fear, sexuality, language, controlled substances, gambling: none; users interact or exchange content: no; shares the user's location: no; digital purchases: no. Expected result: the lowest rating in each region (for example PEGI 3, ESRB Everyone).
- **Target audience and content**: ages 9 to 12, 13 to 15 and 16 to 17, plus 18 and over (parents and teachers): Year 7 starts at about 11 (W34). A group under 13 brings the app under Google Play's Families policy (no ads, no unapproved SDKs, a privacy policy for children, a teacher-approved or family-friendly listing); the app has no ads or trackers, but the lawyer must confirm the policy is met before this is selected.
- **News app**: no. **Government app**: no. **Financial features**: none. **Health**: none.
- **Data safety** (below).
- **Account deletion**: deletion is in the app; the web link Google asks for is `https://<web panel>/privacy#choices`, which explains the steps in the app and the email for a deletion request.
- **Store listing**: texts and pictures from `store/listing.md`, the 512 by 512 icon (`apps/mobile/assets/images/icon.png` scaled down), category Education, contact email.

### Data safety

- Does the app collect or share user data: yes, collects; shares: no (service providers acting for us are not "sharing" in Google's terms).
- Encrypted in transit: yes. Users can request deletion: yes (in the app and by email).
- Collected types, all "collected", "not shared", "processed ephemerally: no", purpose "App functionality" and "Account management" (and "Fraud prevention, security and compliance" for the phone number and device id):

| Google data type | What it is | Required or optional |
| --- | --- | --- |
| Personal info, Name | Parent's name, child's first name | Required |
| Personal info, Email address | Parent's and teacher's email | Required for adults |
| Personal info, User IDs | Account id, child's username | Required |
| Personal info, Phone number | WhatsApp number for codes | Optional |
| App activity, App interactions | Lesson video progress, completed lessons | Required |
| App activity, Other user-generated content | Quiz and exam answers | Required |
| App info and performance, Crash logs and Diagnostics | Error reports, once monitoring is on | Required |
| Device or other IDs | Random installation id of a child's phone | Required for children |

Not collected: location, financial info, health, messages, photos and videos, audio, files, calendar, contacts, web browsing, installed apps.

### Submit

Release the production build on the closed testing track (step 9) and, once production access is granted, create a production release with the same build and the "What's new" text, choose countries, then "Send for review". The Publishing overview shows "In review".

## Before every release

1. `version` in `apps/mobile/app.config.ts` raised for any native change; the build number is raised by EAS.
2. CI green on `main`; preview build checked on one iPhone and one Android phone.
3. The review family still signs in, and its lessons still play; turn the review switch on for the review and off after approval (step 7).
4. "What's new" written; privacy answers still true (a new data type or provider means new answers and a new privacy policy version).
