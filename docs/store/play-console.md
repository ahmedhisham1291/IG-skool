# Google Play Console answers

Every answer to type or tick in Play Console for the first release, from the app as it is built at launch (W174, 16 December 2026). Owner's decisions: store name **IG Skoool** (renamed from IG Skool on 20 December 2026), Egypt only, phones and tablets, all school-age children may download it (so an age group under 13 is chosen and the Families policy applies), no WhatsApp codes, no ads. The App Store answers are in [`app-store-checklist.md`](app-store-checklist.md); the families-policy audit behind these answers is [`families-audit.md`](families-audit.md). Keep the three in step with `docs/DATA_MAP.md` and the privacy policy.

Google changes the console. If a question below is worded differently, answer it from the facts in this file, and tell the team.

## Create app

| Field | Answer |
| --- | --- |
| App name | `IG Skoool` |
| Default language | English (United Kingdom) – en-GB |
| App or game | App |
| Free or paid | Free |
| Declarations | Tick the Developer Program Policies and the US export laws declarations |

## Store settings and listing

- **Category**: Education. **Tags**: up to five education tags the console offers that fit maths lessons (for example "Math", "Education"); none naming an exam board.
- **Contact details**: email `info@vehiclecoders.com`; website: the web panel address (`https://ig-skool.vercel.app` until a vehiclecoders.com address exists); phone optional.
- **Main store listing**: app name `IG Skoool`, short description and full description from [`listing.md`](listing.md); app icon 512 by 512 (`apps/mobile/assets/images/icon.png` scaled down); feature graphic 1024 by 500; phone and tablet screenshots ([`listing.md`](listing.md), "Screenshots"). Do not write "for kids" or show cartoon characters: the listing describes a maths course for school years.

## Countries

Production, Countries / regions: **Egypt only**. The closed test track: Egypt too (testers outside Egypt cannot install it).

## App content (Policy, App content)

| Section | Answer |
| --- | --- |
| Privacy policy | `https://ig-skool.vercel.app/privacy` (the vehiclecoders.com address later, if the panel moves) |
| Ads | **No, my app does not contain ads** |
| App access | "All or some functionality is restricted". Add one set of instructions: name "Review parent", user name and password of the review parent, and in "Any other information" the text of [`review-notes.md`](review-notes.md) with the values filled in. The review switch must be on during review (docs/RELEASE.md, step 7). |
| Content rating | Section "Content rating" below |
| Target audience and content | Section "Target audience" below |
| News app | No |
| COVID-19 contact tracing and status apps | My app is not a publicly available COVID-19 contact tracing or status app |
| Data safety | Section "Data safety" below |
| Government apps | No |
| Financial features | My app doesn't provide any financial features |
| Health | My app does not have any health features |
| Advertising ID | **No**: the app does not use an advertising ID. The build removes the `com.google.android.gms.permission.AD_ID` permission (`apps/mobile/app.config.ts`, `blockedPermissions`). |
| Account deletion | The app lets users create accounts: deletion URL `https://ig-skool.vercel.app/privacy#choices`. That section says how to delete in the app, how to ask by email from outside the app, and what is kept (backups within 30 days, the record of important actions with ids only, request counts for two days). |

## Content rating (IARC questionnaire)

Email: `info@vehiclecoders.com`. Category: **Reference, News, or Educational**.

| Question | Answer |
| --- | --- |
| Violence, blood, fear, sexuality, nudity, crude humour, bad language | No to each |
| Controlled substances (drugs, alcohol, tobacco) | No |
| Gambling, simulated gambling, real-money items | No |
| Does the app allow users to interact or exchange content with each other? | **No.** Students and parents publish nothing that others see; there is no chat. Only teachers invited by the publisher add files or links for their own classes or one child. |
| Does the app share the user's current physical location with other users? | No |
| Does the app allow users to purchase digital goods? | No |
| Is the app a web browser or search engine? | No |
| Does the app contain "unrestricted internet" access? | No (it opens only its own pages; a link a teacher adds opens in the phone's browser) |
| Is the app primarily a news or educational product? | Educational |

Expected result: the lowest rating in each system (for example PEGI 3, ESRB Everyone, USK 0). Apply it.

## Target audience

**Target age groups**: tick **9–12**, **13–15**, **16–17** and **18 and over**. Year 7 starts at about 11; parents and teachers are adults. Do not tick 5 and under or 6–8.

Because 9–12 is ticked, the app must meet the Families policy (https://support.google.com/googleplay/android-developer/answer/9893335) and the console asks more questions. Answers:

| Question (by topic) | Answer |
| --- | --- |
| Is the app designed primarily for children? | No: it is for school students aged about 11 to 18 and their parents (a mixed audience that includes children). |
| Could the store listing unintentionally appeal to children (if asked) | Not applicable: children are a target audience. |
| Ads | The app has no ads, so no ads SDK and no neutral age screen for ads. |
| Does the app collect personal or sensitive information from children? | Yes, the minimum the service needs, all declared in Data safety: a username, a first name and a school year entered by the parent; learning records; a random installation id; push token. No email, phone number, photo, location or advertising id from a child. |
| APIs and SDKs | No SDK that is not allowed in child-directed services is used from a child's session: no ads, no analytics, no Expo Observe (off), no Sentry reports from children (adults only). Apple and Google sign-in are offered to parents only, are optional and not required to use the app. See [`families-audit.md`](families-audit.md). |
| Location, Bluetooth, augmented reality | None |
| Families Policy declaration | Tick that the app complies with the Families Policy Requirements, after reading [`families-audit.md`](families-audit.md), "Open points", and deciding on them. |
| Teacher Approved | Optional. Leave it unticked for the soft launch; consider it once real-phone checks are done. |
| "Committed to follow the Play Families Policy" badge in Data safety | Optional. Leave it off until the open points of the audit are closed. |

## Data safety

Overview:

| Question | Answer |
| --- | --- |
| Does your app collect or share any of the required user data types? | Yes |
| Is all of the user data collected by your app encrypted in transit? | Yes (HTTPS only) |
| Which of the following methods of account creation does your app support? | Username and password; OAuth (Sign in with Apple, Sign in with Google: parents only); Other: a child's account is made by the parent, and the child signs in with a one-time code from the parent |
| Do you provide a way for users to request that their data is deleted? | Yes (in the app, and by email; URL above) |

Shared: **No** for every type: every outside service is a service provider acting for us, which Google does not count as sharing (https://support.google.com/googleplay/android-developer/answer/10787469). Processed ephemerally: **No** for every type.

Tick these types; for each: Collected yes, Shared no, Ephemeral no, and the "Required" and purposes as shown.

| Google data type | What it is in IG Skoool | Required or optional | Purposes |
| --- | --- | --- | --- |
| Personal info, Name | Parent's and teacher's name; child's first name | Required | App functionality, Account management |
| Personal info, Email address | Parent's and teacher's email (children have none) | Required | App functionality, Account management, Developer communications (the weekly report, which parents can turn off) |
| Personal info, User IDs | Account id; child's username | Required | App functionality, Account management |
| Personal info, Other info | The child's school year; the guardian consent record | Required | App functionality, Account management |
| App activity, App interactions | Video progress, completed lessons, grades | Required | App functionality |
| App activity, Other user-generated content | Quiz and exam answers; files and links teachers add | Required | App functionality |
| App info and performance, Crash logs | Error reports from adult sessions (Sentry, when switched on: event name, code, app version, role); a failed app update's id and launch error (Expo updates) | Required | App functionality, Analytics |
| App info and performance, Diagnostics | Same Sentry events (event name and code) | Required | App functionality |
| Device or other IDs | A hash of the random installation id of a child's phone (one phone per child); the push token; the random installation id that Expo's update service receives (`EAS-Client-ID`) | Required | App functionality, Fraud prevention, security and compliance, Analytics |

Not collected: location (approximate or precise; IP addresses are used only for security limits and delivery, never to work out where someone is), phone number, address, financial info, health and fitness, messages, photos and videos, audio, files and docs, calendar, contacts, web browsing, installed apps, in-app search history, advertising id.

Sources for these answers: docs/DATA_MAP.md; the Expo update service's own declaration (https://docs.expo.dev/eas-update/store-privacy-declarations/: client id as "Device or other IDs", crash data as "Crash logs"); Google's data type definitions (https://support.google.com/googleplay/android-developer/answer/10787469).

**When something is switched on later**, change these answers and the privacy policy the same day: WhatsApp codes (add Personal info, Phone number, optional, App functionality and Account management); Expo Observe (`APP_OBSERVE=on`: add Diagnostics, Crash logs, Approximate location and Analytics as in https://docs.expo.dev/eas/observe/reference/store-privacy-declarations/, and re-check the Families policy first); the free-week memory (`TRIAL_MEMORY_KEY`: add the 12-month hashes of a deleted family to "Account deletion" above, after the policy names them; docs/SETUP.md, step 3a); payments.
