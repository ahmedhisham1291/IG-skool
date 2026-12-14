# Store listing

Texts for the App Store and Google Play. Plain and honest: every line describes something the app does today. Before pasting, replace the working name if the owner picks another, and compare the "Lessons today" line with the production panel (Content) before pasting: it must name only what is published there. Character counts are given where a store sets a limit.

Publisher: vehiclecoders, Giza, Egypt, info@vehiclecoders.com. The field-by-field App Store guide is [`app-store-checklist.md`](app-store-checklist.md).

What is published: Year 8 units, and more Year 8 lessons are added as they are finished ("Publish lessons to production" publishes everything under `content/`). Each lesson has a video with captions in the picture, notes, a quiz and an exam, and most have an interactive lab; a unit may end with an end-of-unit test that opens when the unit's lessons are completed. The app can hold Years 7 to 12, but the texts below promise only what is published; update the "Lessons today" line and the name when other years are published. Adults' second step at launch is an authenticator app (no WhatsApp codes until Twilio is set up).

No exam board, curriculum body or syllabus is named anywhere in the listing, the keywords, the screenshots or the review notes (owner's decision, W40): the text describes what the app does, and the "independent study aid" line says it is not affiliated with anyone. Do not add words such as "official" or "approved".

`pnpm lint` runs the brand guard (`tooling/brand-guard/check.mjs`) on the phone app, the web panel (its legal pages included), the Edge Functions, the Auth emails (`supabase/templates`), the default guardian consent texts in the migrations (their SQL comments left out), the demo data, `content/` and this folder. Checked by eye only: the screenshots, what you type straight into App Store Connect or the Play Console, and a consent text an admin publishes in the panel (Settings, Guardian consent).

## Name options

| Name | Characters | Note |
| --- | --- | --- |
| IG Skool Maths | 14 | Recommended at launch |
| IG Skool: Maths Years 7 to 12 | 29 | Only once lessons for those years are published |
| IG Skool | 8 | Leaves room to add subjects later |

App Store name: 30 characters at most. Google Play title: 30 characters at most. The owner approved "IG Skool" and the letters "IG" (W40).

## App Store subtitle (30 at most)

- `Lessons, quizzes and exams` (26)
- Once Years 7 to 12 have lessons: `Maths from Year 7 to Year 12` (28)

## Google Play short description (80 at most)

`Maths lessons, quizzes and timed exams, with progress for parents.` (66)

## App Store promotional text (170 at most)

`Watch a short lesson, try its interactive lab, practise with a quiz that explains every answer, then sit a timed exam. Parents follow each child's progress.` (156)

## Full description (App Store and Google Play, 4000 at most)

```
IG Skool helps students learn maths, one lesson at a time. Each child sees the lessons of their own school year.

Lessons today: Year 8 maths, unit by unit, with more lessons added as they are ready.

Each lesson has:
- a short video with captions
- notes with the maths set clearly
- in most lessons, an interactive lab to try the ideas step by step
- a quiz you can try as often as you like, with feedback and a worked solution after every answer
- a timed exam, marked as soon as you submit, with the solutions afterwards

At the end of a unit, an end-of-unit test opens once all of the unit's lessons are completed.

Progress you can see
Every lesson and section shows how far you have come. A lesson is complete when you have watched its video and sat its exam. Your best exam result is your grade for the lesson.

For parents
A parent creates the family account and adds each child with a username, a first name and their school year; children need no email, phone number or password. A child signs in with a one-time code from the parent's app, on one phone at a time. In the parent's area you see each child's progress, grades and exam answers. Adults sign in with two steps, using an authenticator app.

For teachers
Teachers invited to IG Skool see the children in their classes, their progress and their exam results, and can add files and links to a lesson.

Private by design
No advertising and no tracking. A child's account holds only a username, a first name and a school year. You can delete the whole family account, with all its data, from Settings in the app.

Free during the launch period. If paid plans are added later, parents are told in advance and nothing is charged unless they choose a plan.

IG Skool is an independent study aid. It is not made, approved or endorsed by any exam board, school or curriculum body.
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
First release of IG Skool: Year 8 maths lessons with video, notes, labs, quizzes with worked solutions and timed exams, progress and grades, and a parent area with two-step sign-in.
```

Later releases: one or two plain sentences on what changed for the user, for example "Lessons now remember where you stopped in the video." No marketing words, no emoji.

## Screenshots

App Store: the iPhone pictures are in `screenshots/ios/` (1320 by 2868 and 1206 by 2622, and an iPad 13-inch set), made from the app's real screens with `pnpm --filter @ig-skool/mobile screenshots --store`; the list, the order and the limits are in `app-store-checklist.md`, section 9. The app blocks screenshots on real phones, so pictures of a real build come from the iOS Simulator or an Android emulator.

Google Play: 2 to 8 phone screenshots (the iPhone 6.3-inch set fits) and a 1024 by 500 feature graphic (ink background with the arc mark from `apps/mobile/assets/images/icon.svg`).
