# Store listing

Texts for the App Store and Google Play. Plain and honest: every line describes something the app does today. Compare the "Lessons today" line with the production panel (Content) before pasting: it must name only what is published there. Character counts are given where a store sets a limit.

Publisher: Ahmed Hisham, an individual, Giza, Egypt, support@ig-skool.com. The field-by-field App Store guide is [`app-store-checklist.md`](app-store-checklist.md).

What is published: two books, for Years 8 and 9 (the Year 7 book is hidden until it has more lessons, docs/adr/0125). Finished lessons have notes and a quiz; only some have a video or an interactive lab yet, and lessons still being made are shown as "Coming soon", so the texts never promise a video or a lab in every lesson. A chapter may end with a timed chapter exam that opens when its lessons are completed. The app can hold Years 7 to 12, but the texts below promise only what is published; update the "Lessons today" line when other books are published. Adults' second step at launch is an authenticator app (no WhatsApp codes until Twilio is set up).

No exam board, curriculum body or syllabus is named anywhere in the listing, the keywords, the screenshots or the review notes (owner's decision, W40): the text describes what the app does, and the "independent study aid" line says it is not affiliated with anyone. Do not add words such as "official" or "approved".

`pnpm lint` runs the brand guard (`tooling/brand-guard/check.mjs`) on the phone app, the web panel (its legal pages included), the Edge Functions, the Auth emails (`supabase/templates`), the default guardian consent texts in the migrations (their SQL comments left out), the demo data, `content/` and this folder. Checked by eye only: the screenshots, what you type straight into App Store Connect or the Play Console, and a consent text an admin publishes in the panel (Settings, Guardian consent).

## Name

`IG-Skool` (8 characters, with the hyphen and two letters o), on both stores: the owner's decision of 26 December 2026, replacing "IG Skoool" (20 December 2026). App Store name and Google Play title allow 30 characters. The installed app shows the same name (`apps/mobile/app.config.ts`, `DEFAULTS.name`); test builds keep their own names ("IG-Skool Test", "IG-Skool (dev)", "IG-Skool (preview)"). The owner approved "IG-Skool" and the letters "IG" (W40).

Countries: **Egypt only** on both stores at launch.

## App Store subtitle (30 at most)

- `Lessons, quizzes and exams` (26)
- Once Years 7 to 12 have lessons: `Maths from Year 7 to Year 12` (28)

## Google Play short description (80 at most)

`Maths lessons, quizzes and timed exams, with progress for parents.` (66)

## App Store promotional text (170 at most)

`Read clear notes, practise with quizzes that explain every answer, watch lesson videos and sit timed chapter exams. Parents follow each child's progress.` (153)

## Full description (App Store and Google Play, 4000 at most)

```
IG-Skool helps students learn maths, one lesson at a time. Every child can open every published lesson, whatever their school year.

Lessons today: two maths books for Years 8 and 9, chapter by chapter. Lessons that are still being made are marked Coming soon.

A lesson can have:
- notes with the maths set clearly
- a quiz you can try as often as you like, with feedback and a worked solution after every answer
- a short video with captions
- an interactive lab to try the ideas step by step

Some chapters also have recap videos.

A chapter can end with a timed chapter exam, which opens once all of the chapter's lessons are completed. It is marked as soon as you submit, with the solutions afterwards.

Progress you can see
Every lesson and section shows how far you have come. A lesson is complete when you have watched its video, if it has one, and handed in its quiz. Your best quiz result is your grade for the lesson, and your best chapter exam result is your grade for the chapter.

For parents
A parent creates the family account and adds each child with a username, a first name and their school year; children need no email, phone number or password. A child signs in with a one-time code from the parent's app, on one phone at a time. In the parent's area you see each child's progress, grades and exam answers. Adults sign in with two steps, using an authenticator app.

Private by design
No advertising and no tracking. A child's account holds only a username, a first name and a school year. You can delete the whole family account, with all its data, from Settings in the app.

Free during the launch period. If paid plans are added later, parents are told in advance and nothing is charged unless they choose a plan.

IG-Skool is an independent study aid. It is not made, approved or endorsed by any exam board, school or curriculum body.
```

About 1,800 characters. The weekly email summary is left out until Resend is set up in production; add "and can choose a weekly email summary" after "exam answers" once it sends.

## App Store keywords (100 at most, commas without spaces)

`school,secondary,maths,math,integers,indices,roots,primes,revision,exam,quiz,lessons,study,parent` (97)

Do not add other companies', exam boards' or apps' names (App Review Guideline 2.3.7).

## Category

- App Store: Education (primary). Not the Kids Category: the app is for ages about 11 to 18, set up and managed by parents, and the Kids Category's rules do not fit it (reasons in `app-store-checklist.md`, "Kids Category"). Do not use "for kids" or "for children" in the texts: Apple keeps those words for the Kids Category.
- Google Play: Education.

## What's new

First release:

```
First release of IG-Skool: maths lessons for Years 8 and 9 with notes, quizzes with worked solutions, videos, labs and timed chapter exams, plus a parent area with two-step sign-in.
```

Later releases: one or two plain sentences on what changed for the user, for example "Lessons now remember where you stopped in the video." No marketing words, no emoji.

## Screenshots

All sets are made from the app's real screens with `pnpm --filter @ig-skool/mobile screenshots --store` (web render of the development gallery with invented sample data) into `screenshots/`. The app blocks screenshots on real phones, so pictures of a real build come from the iOS Simulator or an Android emulator.

The app runs on phones and tablets (owner's decision, 16 December 2026; docs/adr/0106), so both stores need tablet pictures.

| Store slot | Required? | Accepted sizes (checked 16 December 2026) | Our folder | Our size |
| --- | --- | --- | --- | --- |
| App Store, iPhone with Dynamic Island (medium display) | Yes, 1 to 10 | 1179 x 2556 or 1206 x 2622 portrait | `ios/iphone-6.3/` | 1206 x 2622 |
| App Store, iPhone large display | Optional (we upload it) | 1320 x 2868 and others | `ios/iphone-6.9/` | 1320 x 2868 |
| App Store, iPad 13-inch display | **Yes, because the app runs on iPad**, 1 to 10 | 2064 x 2752 or 2048 x 2732 portrait (or the landscape sizes) | `ios/ipad-13/` | 2064 x 2752 |
| App Store, iPad 11-inch and smaller | Optional: scaled from the 13-inch set | 1668 x 2388 and others | none | |
| Google Play, phone | Yes, 2 to 8 | PNG or JPEG up to 8 MB, each side 320 to 3,840 px, 9:16 or 16:9 | `android/phone/` | 1080 x 1920 |
| Google Play, 7-inch tablet | Optional, needed to be featured on tablets | at least 4 recommended, each side 1,080 to 7,680 px, 9:16 or 16:9 | `android/tablet-7/` | 1224 x 2176 |
| Google Play, 10-inch tablet | Optional, as above | as above | `android/tablet-10/` | 1620 x 2880 |
| Google Play, feature graphic | Yes | 1024 x 500, JPEG or 24-bit PNG, no alpha | `graphics/play-feature-graphic.png` (the store icon is `graphics/play-icon-512.png`) | 1024 x 500 |

Sources: Apple, https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications ("required if the app runs on iPad: 13-inch display"); Google, https://support.google.com/googleplay/android-developer/answer/1078870. The iPhone 6.3-inch pictures are taller than 2:1, so use the `android/phone/` set on Google Play, not the iPhone set.

Order in every folder: 01 learn home, 02 lesson with video and notes, 03 quiz answer, 04 exam question, 05 lab, 06 a parent's view of a child (app-store-checklist.md, section 9).
