# App Store checklist (iPhone)

Every field App Store Connect asks for before "Submit for review", in the order the pages show them, with the value to paste or the answer to choose. The app record already exists (App Store Connect app id 6847022331) and the 0.1.0 builds on TestFlight are test builds; the store gets a production build of version 1.0.0.

Apple's rules were checked on Apple's own pages on **14 December 2026** (list at the end). Apple changes these pages; if a field below no longer matches what you see, follow the page and tell the team.

Launch configuration this checklist is written for: parents sign up with an email address and a password (a 6-digit code by email, at sign-up only) and sign in with those two; no second step, no WhatsApp, no authenticator app (docs/adr/0132); only parents, students and admins; students and parents see complete lessons only (docs/adr/0137), in the books Level 7 (one lesson so far), Level 8 and Level 9. The Apple and Google sign-in buttons are hidden (docs/adr/0125).

## Version 1.1.0, an update (1 January 2027)

Version 1.0.0 is in the App Store since 29 December 2026, so sections 1 to 4 are already filled in and stay as they are. For 1.1.0:

1. App Store Connect, the app, "+" next to "iOS App", version `1.1.0`.
2. "What's New in This Version", the description and the pictures again (the books are called "Level" now): `listing.md` and `screenshots/ios/`.
3. Build: the newest one of version 1.1.0 on TestFlight (16 on 2 January 2027), never older than 13. Build 12 opens with the app as it was on the morning of 31 December until it has fetched its update.
4. App Review notes: `review-notes.md` again, with the password typed by the owner. Sign in once as the review parent first.
5. Risk to know: many lessons are listed as "Coming Soon" (docs/adr/0182). Apple can ask about unfinished content (Guideline 2.1); the notes explain it openly.

## State on 27 December 2026

**Done**
- `version` is 1.0.0 in `apps/mobile/app.config.ts`; export compliance is answered in the build.
- The content switches of production are as this checklist says (read there today): second step for parents off, teachers off, complete lessons only on, free period on. Published and visible that morning: 21 lessons (15 in Level 8, 6 in Level 9), 26 recap videos, 2 chapter exams. Added the same day: a second stem-and-leaf lesson in Level 8, and Level 7 with one lesson (Perimeter).
- The texts in `listing.md` and `review-notes.md` match that. The website is https://ig-skool.com, with `/privacy`, `/terms` and `/support`.
- Decided: seller Ahmed Hisham, copyright `2026 Ahmed Hisham`, review account `review@ig-skool.com` (its mail is forwarded to the owner).

**To do by the team**
1. Check the expo.dev `production` variables (section 7).
2. Start a new production build: the only one so far (build 3, version 0.1.0, 14 December) is too old to show pictures in questions or to receive app updates. Then check it (section 7).
3. The store pictures: done, taken again with the published lessons (section 9).

**To do by the owner**, after the new build is on TestFlight
1. Create the review family and walk the reviewer's path (docs/RELEASE.md, step 7).
2. Fill in App Store Connect from sections 1 to 6; type the phone number and the password there, never in this repository.
3. Upload the pictures, choose the build, press "Submit for Review".

## Needs the owner

Everything is decided; these need the owner's hands.

1. **Seller name.** There is no company (docs/adr/0126), so the app goes out from your personal account and the App Store shows your own legal name as the seller. If it is spelled differently from "Ahmed Hisham" on the legal pages, tell the team.
2. **Web addresses.** Privacy policy `https://ig-skool.com/privacy`, support `https://ig-skool.com/support`, marketing: leave empty.
3. **Copyright line.** `2026 Ahmed Hisham` (the year the rights began and the person who holds them; Apple adds the © sign itself).
4. **Review contact phone.** The owner's phone number, typed by him in App Store Connect in international form, and answered while the app is in review. It is not written in this public repository.
5. **Review account email.** `review@ig-skool.com`. It becomes a parent account on production, so no other account can use it, and its emails (the sign-up code, notices of a new device) reach the owner by forwarding. The public support address stays `support@ig-skool.com`.

Risk noted: no lawyer has reviewed the legal texts, the consent text or the store answers (your decision, 14 December 2026).

Publisher details (given by you): **Ahmed Hisham**, an individual, email **support@ig-skool.com**, address **Giza, Egypt**. The address must receive mail before you submit (docs/SETUP.md, "Legal pages").

## Before you start

- [ ] `feature.parent_second_step` is still off in production. The review switch secrets (`REVIEW_ACCOUNT_EMAIL`, `REVIEW_ACCOUNT_CODE`) are not needed and stay unset: they only pass the second step, which parents do not have.
- [ ] The review family exists and you walked the reviewer's path once (docs/RELEASE.md, step 7, and "Review account" below).
- [ ] The iPhone sign-up screen shows email and password only, no Apple or Google button (Guideline 4.8 then asks for nothing). If you turn them on later, set up and try both first (docs/adr/0125).
- [ ] https://ig-skool.com is online and `/privacy`, `/terms` and `/support` open without signing in, with the publisher details filled in.
- [ ] iPad is supported (section 9): upload the `ipad-13/` set.
- [ ] Compare the texts you paste (`store/listing.md`, `store/review-notes.md`) with the production panel (Content) before pasting: they must name only what is published there.

## 1. App Information (left menu, "App Information")

| Field | What to enter | Where it comes from |
| --- | --- | --- |
| Name (30 characters at most) | `IG-Skool` | The owner's decision (26 December 2026, replacing "IG Skoool" of 20 December): exactly "IG-Skool", with the hyphen and two letters o. The production build's display name is the same (`apps/mobile/app.config.ts`, `DEFAULTS.name`; leave `APP_NAME` unset or "IG-Skool" in the EAS `production` environment). |
| Subtitle (30 at most) | `Lessons, quizzes and exams` | listing.md |
| Primary category | Education | listing.md |
| Secondary category | None | |
| Content rights | "No, it does not contain, show, or access third-party content." The lessons, videos and questions are made by the publisher. | |
| Age rating | Section 3 below | |
| Privacy policy URL | `https://ig-skool.com/privacy` | |
| User privacy choices URL (if shown) | `https://ig-skool.com/privacy#choices` | The privacy page's "Deleting data and your choices" section |
| License agreement | Leave Apple's standard licence | docs/RELEASE.md, section 10 |

## 2. Pricing and Availability

- Price: **Free** (USD 0.00). No in-app purchases are set up; leave that page empty.
- Availability: **Egypt only** at launch (recommended): the app is built for IG schools in Egypt, and no lawyer has checked other countries' rules for children's data. You can add countries later without a new build.
- Pre-order: no.
- If App Store Connect asks for a trader status (European Union law): the app is not offered in the European Union. Answer it before you ever add an EU country.

## 3. Age rating questionnaire

App Information, Age Rating, Edit. Answer the app as it is:

| Step | Question | Answer |
| --- | --- | --- |
| In-app controls | Parental controls | **Yes**: the parent creates and manages each child's account, chooses the school year, sees progress and can sign the child's phone out. |
| | Age assurance | No |
| Capabilities | Unrestricted web access | No. The app opens only its own privacy and terms pages, files in a viewer, and links our staff add to a lesson (these open in Safari, outside the app). |
| | User-generated content | No. Students and parents publish nothing that others see; only our own staff add files or links to lessons. (Answering Yes would keep the rating at 4+ but brings Apple's rules for reporting and blocking content.) |
| | Social media, Messaging and chat, Shared location, Advertising | No to each |
| Mature themes | Profanity or crude humour; Horror or fear; Alcohol, tobacco or drugs; Dating and relationships | None to each |
| Medical or wellness | Medical or treatment information; Health or wellness topics | None to each |
| Sexuality or nudity | All three | None |
| Violence | All four | None |
| Chance-based activities | Gambling: No. Simulated gambling: None. Contests: None. Loot boxes: No. | |
| Age categories and override | **Not applicable** (see "Kids Category" below) | |
| Age suitability URL | Leave empty | |

Expected result: **4+**. Do not override it: the terms set no minimum age above Apple's rating (children of about 11 to 18 use the app through a parent's account).

### Kids Category: recommendation **do not choose it**

"Made for Kids" is offered only when the rating is 4+ or 9+, and you then pick an age range. What it would mean for IG-Skool:

- **If you choose it**: the choice cannot be changed after Apple approves the app, and every later update must keep to the Kids Category rules even if you leave the category (Guideline 1.3). Those rules forbid links out of the app or other distractions unless behind a parental gate, and forbid sending personal or device information to third parties and third-party analytics. IG-Skool sends IP addresses and an installation id to Expo (push and updates), Mux and Cloudflare Turnstile (sign-in), and opens links added to lessons in Safari (Apple and Google sign-in are hidden in this release, docs/adr/0125): each would need removing or a parental gate first (docs/store/families-audit.md). And the Kids Category is for young children, while most IG-Skool users are 11 to 18.
- **If you do not choose it**: the app is an ordinary Education app rated 4+, which children can still download and Screen Time still allows. The words "For Kids" and "For Children" cannot be used in the name, subtitle or description (Guideline 2.3.8); the texts in listing.md do not use them. The children's privacy rules (Guideline 5.1.4) apply either way: the app has no advertising, no tracking and, since W174, no third-party analytics (Expo Observe off, no error reports from children's sessions).

Recommendation: **Not applicable**. The app's users are mostly teenagers, accounts are owned by parents, and choosing the category would lock the app into rules it does not meet today, for no gain.

## 4. App Privacy (left menu, "App Privacy")

Privacy policy URL as in section 1. Then "Get started":

1. Do you or your third-party partners collect data from this app? **Yes.**
2. Tick these data types, and for each answer the three questions as shown. Used for tracking: **No** for every type.

| Data type | What it is in IG-Skool | Purposes | Linked to the user |
| --- | --- | --- | --- |
| Contact info: Name | The child's first name (parents are not asked for a name; one is kept only if an admin enters it in an invitation, or Apple or Google share it) | App functionality | Yes |
| Contact info: Email address | Parent's sign-in email (children have none) | App functionality | Yes |
| User content: Other user content | Quiz and exam answers; files and links our staff add | App functionality | Yes |
| Identifiers: User ID | Account id and the child's username | App functionality | Yes |
| Identifiers: Device ID | Random installation id of a child's or a parent's phone, sent at sign-in (stored hashed); push token; the random installation ids Expo's push and update services receive | App functionality, Analytics | Yes |
| Usage data: Product interaction | Video progress, completed lessons | App functionality | Yes |
| Diagnostics: Crash data | A failed app update's id and launch error (Expo updates); error reports from adult sessions (Sentry, when switched on) | App functionality | No |
| Diagnostics: Other diagnostic data | Error event names and codes (Sentry, adults only, scrubbed: no ids, names or messages) | App functionality | No |
| Other data: Other data types | School year, grades, the guardian consent record, and the IP address and user agent kept with each sign-in for security | App functionality | Yes |

3. "Do you or your third-party partners use data for tracking purposes?" **No** (no data is linked with other companies' data for advertising, and none goes to a data broker).

Not collected at launch: phone number (only collected when WhatsApp codes are switched on), performance data and coarse location (Expo Observe is off; turn it on only after changing these answers, docs/store/play-console.md), location, contacts, photos or videos of the user, audio, browsing or search history, health, financial information, purchases, advertising data, sensitive information.

**When WhatsApp codes are switched on** (Twilio set up), add "Contact info: Phone number", App functionality, linked: Yes, tracking: No, and publish the change the same day. The review account's own number (yours) does not count: it is the developer's data, not a user's.

Where this comes from: docs/DATA_MAP.md, the app's code (`apps/mobile/src/lib/deviceId.ts`, `observe.ts`, `monitoring.ts`), docs/store/families-audit.md and Expo's declaration for its update service (https://docs.expo.dev/eas-update/store-privacy-declarations/: device id, crash data). Device ID is answered "linked" because our own copy is tied to the child's account; Apple's form takes one answer per type. The Google Play answers are in docs/store/play-console.md.

## 5. Version page ("iOS App", version 1.0.0)

| Field | What to enter |
| --- | --- |
| Screenshots | Section 9 |
| Promotional text (170 at most, optional) | listing.md, "App Store promotional text" |
| Description (4000 at most) | listing.md, "Full description" |
| Keywords (100 bytes at most) | listing.md, "App Store keywords" |
| Support URL | `https://ig-skool.com/support`. Apple requires that it leads to contact details: the page shows support@ig-skool.com. |
| Marketing URL (optional) | Leave empty |
| Version | 1.0.0 (from the build) |
| Copyright | `2026 Ahmed Hisham` |
| Routing app coverage file | None |
| Build | Section 7 |
| Game Center | Off |
| App Review Information | Section 6 |
| Version release | "Manually release this version" (so you choose the day) |

## 6. App Review Information (on the version page)

- **Sign-in required**: ticked.
- **User name**: `review@ig-skool.com`.
- **Password**: the review parent's password, typed by the owner here and nowhere else.
- **Contact**: first and last name: yours. Phone: the owner's phone number, typed by him in App Store Connect (international form, with +). Email: `support@ig-skool.com`.
- **Notes** (4000 bytes at most): the text of `docs/store/review-notes.md`, with the values in angle brackets filled in.
- **Attachment**: none.

### Review account: how Apple gets in

Read in the code on 27 December 2026. One phone or iPad is enough:

1. **Parent**: "Parent" on the sign-in screen, email and password. No code is asked: the email was confirmed when the owner made the account.
2. **Student**: a student has no password, and a code lives 10 minutes, so no code can be put in the notes. The reviewer makes one: Family tab, the child, "Code for a new device", "Show a code", then "Use on this phone". That signs the parent out and the student in on the same device.
3. **Robot check** (Cloudflare Turnstile, mode Non-interactive on production, docs/adr/0150): on every sign-in, parent or student. It normally passes by itself; Cloudflare may ask for one tap. It can block everyone, the reviewer included, if the build lacks the production site key, if https://ig-skool.com/captcha does not open, or if the widget does not list the hostname ig-skool.com. A sign-in on the new build proves all three.

**Keep out of the review family while the app is in review.** A parent has one live session in total, app and website together, and a child one device: if you sign in as the review parent, the reviewer is signed out. Do not change its password either. A child gets at most 3 codes in 15 minutes and 10 a day.

## 7. Build

- Choose the newest production build, version 1.0.0. Never choose a 0.1.0 build: all but one are test builds that talk to the test server, and production build 3 (14 December) is out of date.
- Before the build, the team checks the environment `production` on expo.dev (project `ig-skool`, Environment variables):

| Variable | Value for production |
| --- | --- |
| `EXPO_PUBLIC_SUPABASE_URL` | `https://yaaqlrpwuoafjiwggedc.supabase.co` (never the test project's address) |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | The publishable key of that same project (Supabase, Settings, API keys). It is public, but copy it from there |
| `EXPO_PUBLIC_WEB_URL` | `https://ig-skool.com` (legal links and the robot check) |
| `EXPO_PUBLIC_TURNSTILE_SITE_KEY` | `0x4AAAAAAHChJgqHWlqf2fvf` ("IG-Skool production") |
| `EAS_PROJECT_ID` | The EAS project id, the same as in `preview` |
| `APP_NAME` | Not set, or `IG-Skool` |
| `APP_BUNDLE_ID` | Not set, or `com.igskool.app` |
| `EXPO_PUBLIC_SENTRY_DSN` | Optional; not set means no error reports |
| `EXPO_PUBLIC_SIGN_IN_PROVIDERS`, `EXPO_PUBLIC_GALLERY`, `APP_OBSERVE` | Not set |

  `APP_VARIANT` comes from `eas.json`. GitHub holds `EXPO_TOKEN` (secret), `EAS_PROJECT_ID` and `ASC_APP_ID` (6847022331). The "App build" workflow refuses a production build when one of the first five is missing or the Supabase address is the test project's; it does not check that the key, the site key or the web address is the right one.
- Start it: GitHub, Actions, "App build", branch `main`, target `production`, platform `ios`, confirm `production`. It goes to TestFlight by itself.
- Check it on a phone: the name is "IG-Skool"; the review parent signs in; a lesson of production plays; a quiz question with a picture shows it; the privacy and terms links open ig-skool.com.
- Export compliance: already answered in the build. `apps/mobile/app.config.ts` sets `ios.config.usesNonExemptEncryption: false`, which Expo writes as `ITSAppUsesNonExemptEncryption` = NO in the app's Info.plist, so the question does not appear for each build. This is truthful: the app uses only the encryption built into iOS (HTTPS) and standard hashing; it has no encryption of its own. If App Store Connect still asks, answer: uses encryption: Yes; exempt: Yes, "only standard encryption within Apple's operating system".

## 8. Submit

"Add for Review", then "Submit for Review". Status becomes "Waiting for Review", then "In Review".

## 9. Screenshots

Apple accepts `.jpeg`, `.jpg` or `.png` without transparency, 1 to 10 per size. Required: at least one for "iPhone with Dynamic Island (medium display)", plus a large iPhone set (Dynamic Island large, or else Face ID large), and, if the app runs on iPad, at least one for the iPad 13-inch display.

Upload the files in this order (drag the whole folder into the matching size in the version page's "Previews and Screenshots"):

| Folder | Apple size | Pixels |
| --- | --- | --- |
| `docs/store/screenshots/ios/iphone-6.9/` | iPhone with Dynamic Island (large display) | 1320 x 2868 |
| `docs/store/screenshots/ios/iphone-6.3/` | iPhone with Dynamic Island (medium display) | 1206 x 2622 |
| `docs/store/screenshots/ios/ipad-13/` | iPad 13-inch display (only if the build supports iPad) | 2064 x 2752 |

| # | File | Shows |
| --- | --- | --- |
| 1 | `01-learn-home.jpg` | A student's Learn tab: "Continue lesson", the streak, points and weekly goal, the daily challenge, the books and the chapters |
| 2 | `02-lesson-notes.jpg` | A lesson: a frame of its video with the student's username over it, what completes the lesson, the way to its lab, and the notes |
| 3 | `03-quiz-correct.jpg` | A quiz question with its picture, answered correctly, with the worked solution |
| 4 | `04-exam-question.jpg` | A timed chapter exam question with its picture and the maths keypad |
| 5 | `05-lab-ready.jpg` | The interactive lab of the same lesson |
| 6 | `06-kid-page.jpg` | The parent's view of a child: lessons done, average grade, time spent, progress by book |

How they were made: `pnpm --filter @ig-skool/mobile screenshots --store` renders the app's real screens from the development gallery (the same tooling as `docs/screenshots/mobile/`) in Chromium at Apple's sizes, with invented sample data (names such as Omar and Laila, no real person). Limits: the screens are the web rendering of the phone screens, without the iPhone status bar; the video is a still frame drawn from the lesson's own video page (the gallery cannot play Mux video).

**Taken again on 2 January 2027 for version 1.1.0 and looked at: ready to upload.** The chapters, the number of lessons open and coming soon, the notes, video frame and lab are those of production that day (Level 8, Chapter 16, "Frequency diagrams: counted data"); the students and their progress are invented; the quiz and exam questions are samples of the same kinds as the app's own questions. The data is in the gallery entries `store-…` of the phone app (`storeSamples.ts` of the learn feature and the `Store pictures` group). Correct it there and run the script again when the books change much.

**iPad: on (owner's decision, 16 December 2026).** `apps/mobile/app.config.ts` keeps `supportsTablet: true`, so the app runs as an iPad app, App Review may test it on an iPad, and the `ipad-13/` set must be uploaded. Expo then declares all four iPad orientations (Apple requires them for iPad multitasking), so the app also runs turned and in split view: the reading column stays centred at 560 points and the lesson video is capped (docs/adr/0106). Not checked on a real iPad yet: see docs/SETUP.md, "Tablets".

## App Review risks (checked 27 December 2026)

| Subject | Guideline | Verdict |
| --- | --- | --- |
| Used by children, outside the Kids Category | 1.3, 2.3.8, 5.1.4 | Fine: no ads, no third-party analytics, no "for kids" wording |
| Child accounts made by a parent with consent | 5.1.4 | Fine: consent is stored; a child gives no email or birth date |
| Account deletion in the app | 5.1.1(v) | Fine: Settings, "Delete family account"; also one child |
| Sign-in needed before anything can be seen | 5.1.1(v) | Fine: progress and the parent's view need accounts; the notes say so |
| The student's one-time code | 2.1 | Notes changed: the reviewer makes the code on the same device. This is the likeliest cause of a question from Apple |
| Little content | 2.1, 4.2 | Moderate risk. Texts changed: they say how much there is, and unfinished lessons are hidden, so nothing looks like a placeholder. Every lesson finished before the submission helps |
| Pictures that do not match the app | 2.3, 2.3.3 | Fine since the new pictures (section 9) |
| No in-app purchase | 3.1.1 | Fine while everything is free. The app must not mention payment on the website |
| Login with Apple | 4.8 | Fine: no third-party login is offered |
| Export compliance | - | Fine: answered in the build |
| Privacy answers | 5.1.1(i), 5.1.2 | Fine with the table in section 4; Supabase, Mux, Resend, Cloudflare, Expo and Sentry are service providers, no tracking |
| Age rating questions, social media included | - | Fine: all answered No; compulsory since September 2026 |

## Apple pages checked (14 December 2026; the guidelines and [upcoming requirements](https://developer.apple.com/support/upcoming-requirements/) again on 27 December)

- Screenshot specifications: https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications (sizes, formats, 1 to 10, required sizes, iPad 13-inch rule)
- Age ratings: https://developer.apple.com/help/app-store-connect/reference/age-ratings (questionnaire items, what each rating contains)
- Set an app age rating: https://developer.apple.com/help/app-store-connect/manage-app-information/set-an-app-age-rating (Made for Kids only at 4+ or 9+, permanent after approval; override rules)
- App Review Guidelines: https://developer.apple.com/app-store/review/guidelines/ (1.3 Kids Category, 2.1, 2.3.7, 2.3.8, 4.8, 5.1.1(v), 5.1.4)
- App privacy details: https://developer.apple.com/support/app-privacy-on-the-app-store (data types, "linked", "tracking", IP addresses)
- App information: https://developer.apple.com/help/app-store-connect/reference/app-information/ (name and subtitle 30, privacy policy URL required)
- Platform version information: https://developer.apple.com/help/app-store-connect/reference/app-information/platform-version-information (promotional text 170, description 4000, keywords 100 bytes, support URL with contact details, copyright format)
- App Review information: https://developer.apple.com/help/app-store-connect/reference/app-review-information (notes 4000 bytes, phone with +)
- Encryption export regulations: https://developer.apple.com/documentation/security/complying-with-encryption-export-regulations (`ITSAppUsesNonExemptEncryption` NO for exempt encryption such as HTTPS)

Not checked on an Apple page (from experience, confirm if in doubt): that removing iPad support after release is restricted, and the exact wording of the buttons in App Store Connect.
