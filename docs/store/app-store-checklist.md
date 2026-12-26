# App Store checklist (iPhone)

Every field App Store Connect asks for before "Submit for review", in the order the pages show them, with the value to paste or the answer to choose. The app record already exists (App Store Connect app id 6847022331) and the 0.1.0 builds on TestFlight are test builds; the store gets a production build of version 1.0.0.

Apple's rules were checked on Apple's own pages on **14 December 2026** (list at the end). Apple changes these pages; if a field below no longer matches what you see, follow the page and tell the team.

Launch configuration this checklist is written for: no WhatsApp codes (the Twilio variables are not set), so parents use an authenticator app as their second step; the privacy policy and terms at `/privacy` and `/terms` are the launch texts; the published lessons are two books, for Years 8 and 9 (finished lessons have notes and a quiz, some also a video and a lab, others are marked Coming soon; a chapter's exam opens when its lessons are completed; more lessons are published as they are finished). The Year 7 book and the Apple and Google sign-in buttons are hidden (docs/adr/0125).

## Needs the owner

These are still open. Everything else below is decided.

1. **Seller name.** The App Store shows the seller as the name of the Apple Developer account. Today that is your personal account, so your own legal name is shown, not "vehiclecoders". To show "vehiclecoders" you need an organisation account (company, D-U-N-S number: docs/RELEASE.md, steps 2 and 3) and to transfer the app. Decide: launch under your personal name now, or wait for a company account.
2. **Web addresses.** Use now: privacy policy `https://ig-skool.vercel.app/privacy`, support `https://ig-skool.vercel.app/privacy#contact`, marketing: leave empty. If you set up the web panel on a vehiclecoders.com address, switch all three (for example `https://<that address>/privacy`) in App Information and in the version page; no new build is needed for that, but the phone app's own links follow `EXPO_PUBLIC_WEB_URL` and change only with a new build or update.
3. **Copyright line.** Proposed: `2026 vehiclecoders` (Apple adds the © sign itself). Confirm it.
4. **Review contact phone.** A phone number in international form (`+20 ...`) that you answer while the app is in review.
5. **Review account email.** An address you read, used only for the review family, for example `review@vehiclecoders.com` if you can create it; otherwise any other address of yours.

Risk noted: no lawyer has reviewed the legal texts, the consent text or the store answers (your decision, 14 December 2026).

Publisher details (given by you): name **vehiclecoders**, email **info@vehiclecoders.com**, address **Giza, Egypt**.

## Before you start

- [ ] In the production Supabase project: `SECOND_STEP_KEY` is set (without it parents have no second step and cannot sign in), and the review switch secrets `REVIEW_ACCOUNT_EMAIL` and `REVIEW_ACCOUNT_CODE` are set (docs/SETUP.md, "Release"). The Twilio variables stay unset.
- [ ] The review family exists and you walked the reviewer's path once (docs/RELEASE.md, step 7, and "Review account" below).
- [ ] The iPhone sign-up screen shows email and password only, no Apple or Google button (Guideline 4.8 then asks for nothing). If you turn them on later, set up and try both first (docs/adr/0125).
- [ ] The web panel is online and `/privacy` and `/terms` open, with the publisher details filled in.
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
| Privacy policy URL | `https://ig-skool.vercel.app/privacy` (needs the owner, item 2) | |
| User privacy choices URL (if shown) | `https://ig-skool.vercel.app/privacy#choices` | The privacy page's "Deleting data and your choices" section |
| License agreement | Leave Apple's standard licence | docs/RELEASE.md, section 10 |

## 2. Pricing and Availability

- Price: **Free** (USD 0.00). No in-app purchases are set up; leave that page empty.
- Availability: **Egypt only** at launch (recommended): the app is built for IG schools in Egypt, and no lawyer has checked other countries' rules for children's data. You can add countries later without a new build.
- Pre-order: no.

## 3. Age rating questionnaire

App Information, Age Rating, Edit. Answer the app as it is:

| Step | Question | Answer |
| --- | --- | --- |
| In-app controls | Parental controls | **Yes**: the parent creates and manages each child's account, chooses the school year, sees progress and can sign the child's phone out. |
| | Age assurance | No |
| Capabilities | Unrestricted web access | No. The app opens only its own privacy and terms pages, files in a viewer, and links a teacher adds for a class (these open in Safari, outside the app). |
| | User-generated content | No. Students and parents publish nothing that others see; only teachers the admin invites add files or links for their own classes. (Answering Yes would keep the rating at 4+ but brings Apple's rules for reporting and blocking content.) |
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

- **If you choose it**: the choice cannot be changed after Apple approves the app, and every later update must keep to the Kids Category rules even if you leave the category (Guideline 1.3). Those rules forbid links out of the app or other distractions unless behind a parental gate, and forbid sending personal or device information to third parties and third-party analytics. IG-Skool sends IP addresses and an installation id to Expo (push and updates), Mux and Cloudflare Turnstile (sign-in), opens teacher links in Safari and opens Apple and Google sign-in: each would need removing or a parental gate first (docs/store/families-audit.md). And the Kids Category is for young children, while most IG-Skool users are 11 to 18.
- **If you do not choose it**: the app is an ordinary Education app rated 4+, which children can still download and Screen Time still allows. The words "For Kids" and "For Children" cannot be used in the name, subtitle or description (Guideline 2.3.8); the texts in listing.md do not use them. The children's privacy rules (Guideline 5.1.4) apply either way: the app has no advertising, no tracking and, since W174, no third-party analytics (Expo Observe off, no error reports from children's sessions).

Recommendation: **Not applicable**. The app's users are mostly teenagers, accounts are owned by parents, and choosing the category would lock the app into rules it does not meet today, for no gain.

## 4. App Privacy (left menu, "App Privacy")

Privacy policy URL as in section 1. Then "Get started":

1. Do you or your third-party partners collect data from this app? **Yes.**
2. Tick these data types, and for each answer the three questions as shown. Used for tracking: **No** for every type.

| Data type | What it is in IG-Skool | Purposes | Linked to the user |
| --- | --- | --- | --- |
| Contact info: Name | Parent's and teacher's name, child's first name | App functionality | Yes |
| Contact info: Email address | Parent's and teacher's sign-in email (children have none) | App functionality | Yes |
| User content: Other user content | Quiz and exam answers; files and links teachers add | App functionality | Yes |
| Identifiers: User ID | Account id and the child's username | App functionality | Yes |
| Identifiers: Device ID | Random installation id of the phone a child signs in on (stored hashed); push token; the random installation id Expo's update service receives | App functionality, Analytics | Yes |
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
| Support URL | `https://ig-skool.vercel.app/privacy#contact` (needs the owner, item 2). Apple requires that it leads to contact details: the privacy page's "Contact" section with info@vehiclecoders.com. |
| Marketing URL (optional) | Leave empty (needs the owner, item 2) |
| Version | 1.0.0 (from the build) |
| Copyright | `2026 vehiclecoders` (needs the owner, item 3) |
| Routing app coverage file | None |
| Build | Section 7 |
| Game Center | Off |
| App Review Information | Section 6 |
| Version release | "Manually release this version" (so you choose the day) |

## 6. App Review Information (on the version page)

- **Sign-in required**: ticked.
- **User name**: the review parent's email (needs the owner, item 5).
- **Password**: the review parent's password.
- **Contact**: first and last name: yours. Phone: needs the owner, item 4 (international form, with +). Email: `info@vehiclecoders.com`.
- **Notes** (4000 bytes at most): the text of `docs/store/review-notes.md`, with the values in angle brackets filled in. The fixed code is the `REVIEW_ACCOUNT_CODE` secret.
- **Attachment**: none.

### Review account: how Apple passes the second step

Checked in the code on 14 December 2026: with `REVIEW_ACCOUNT_EMAIL` and `REVIEW_ACCOUNT_CODE` set, the review parent (and only that parent) is offered WhatsApp as its second step even while the Twilio variables are missing; no message is sent, and the fixed code is accepted both to set it up and at every sign-in (`supabase/functions/_shared/second_step.ts`: `availability()`, `sendWhatsappCode()`, `checkWhatsappCode()`; tests `two-step-state: the review account sees WhatsApp, no one else does` and `two-step-whatsapp: the review account sends nothing and takes the fixed code`). Every other parent sees only the authenticator app.

So: set the two secrets **before** you sign up the review account, then sign up in the app with the review email, confirm it, and on "WhatsApp number" enter any number you hold (no message is sent), then the fixed code. Unset both secrets after approval (docs/RELEASE.md, step 7).

## 7. Build

- Choose the newest production build, version 1.0.0. Never choose a 0.1.0 build: they talk to the test server.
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
| 1 | `01-learn-home.jpg` | A student's Learn tab: "Continue lesson" and the sections with their progress arcs |
| 2 | `02-lesson-notes.jpg` | A lesson: the video with the student's username over it, what completes the lesson, and the notes with maths |
| 3 | `03-quiz-correct.jpg` | A quiz answer marked correct, with its worked solution |
| 4 | `04-exam-question.jpg` | A timed exam question with a diagram and the maths keypad |
| 5 | `05-lab-ready.jpg` | The interactive lab of the Year 8 lesson "Square roots and cube roots" |
| 6 | `06-kid-page.jpg` | The parent's view of a child: lessons done, average grade, time spent, progress by section |

How they were made: `pnpm --filter @ig-skool/mobile screenshots --store` renders the app's real screens from the development gallery (the same tooling as `docs/screenshots/mobile/`) in Chromium at Apple's sizes, with invented sample data (names such as Omar and Laila, no real person). Limits: the screens are the web rendering of the phone screens, without the iPhone status bar; the video is the gallery's still frame (the gallery cannot play Mux video); the sample sections and lesson titles (Number, Algebra, Geometry, Circles) are examples, not the four published Year 8 lessons, apart from the lab. When a real phone build signed in to the review family is available, you may replace them with pictures from the iOS Simulator (`xcrun simctl io booted screenshot`, the app blocks screenshots only on real phones).

**iPad: on (owner's decision, 16 December 2026).** `apps/mobile/app.config.ts` keeps `supportsTablet: true`, so the app runs as an iPad app, App Review may test it on an iPad, and the `ipad-13/` set must be uploaded. Expo then declares all four iPad orientations (Apple requires them for iPad multitasking), so the app also runs turned and in split view: the reading column stays centred at 560 points and the lesson video is capped (docs/adr/0106). Not checked on a real iPad yet: see docs/SETUP.md, "Tablets".

## Apple pages checked (14 December 2026)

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
