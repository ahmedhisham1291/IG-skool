# Store listing

Texts for the App Store and Google Play. Plain and honest: every line describes something the app does today. Before pasting, replace the working name if the owner picks another, and check the lesson count line against the published content. Character counts are given where a store sets a limit.

The app covers maths from Year 7 to Year 12. At launch only Years 7 to 9 have lessons: until the other years are published, say "from Year 7" and do not promise lessons for later years.

No exam board, curriculum body or syllabus is named anywhere in the listing, the keywords, the screenshots or the review notes (owner's decision, W40): the text describes what the app does, and the "independent study aid" line says it is not affiliated with anyone. Do not add words such as "official" or "approved".

## Name options

| Name | Characters | Note |
| --- | --- | --- |
| IG Skool: Maths Years 7 to 12 | 29 | Working name plus what it is; recommended |
| IG Skool Maths | 14 | Short; the subtitle carries the years |
| IG Skool | 8 | Leaves room to add subjects later |

App Store name: 30 characters at most. Google Play title: 30 characters at most. The owner approved "IG Skool" and the letters "IG" (W40).

## App Store subtitle (30 at most)

- `Maths from Year 7 to Year 12` (28)
- Alternative: `Video lessons, quizzes, exams` (29)

## Google Play short description (80 at most)

`Maths lessons, quizzes and timed exams, with progress for parents.` (66)

## App Store promotional text (170 at most)

`Watch a short lesson, practise with a quiz that explains every answer, then sit a timed exam. Parents follow each child's progress and grades.` (142)

## Full description (App Store and Google Play, 4000 at most)

```
IG Skool helps students learn maths, one lesson at a time, from Year 7 to Year 12. Each child sees the lessons of their own school year.

Each lesson has:
- a short video
- notes with the maths set clearly
- a quiz you can try as often as you like, with feedback and a worked solution after every answer
- a timed exam, marked as soon as you submit, with the solutions afterwards

Progress you can see
Every lesson and section shows how far you have come. A lesson is complete when you have watched its video and sat its exam. Your best exam result is your grade for the lesson.

For parents
A parent creates the family account and adds each child with a username, a first name and their school year; children need no email, phone number or password. A child signs in with a one-time code from the parent's app. In the parent's area you see each child's progress, grades and exam answers, and can turn on a weekly email report. Adults sign in with two steps: a WhatsApp code or an authenticator app.

For teachers
Teachers invited to IG Skool see the children in their classes, their progress and their exam results.

Private by design
No advertising and no tracking. A child's account holds only a username, a first name and a school year. You can delete the whole family account, with all its data, from Settings in the app.

Free during the launch period. If paid plans are added later, parents are told in advance and nothing is charged unless they choose a plan.

IG Skool is an independent study aid. It is not made, approved or endorsed by any exam board, school or curriculum body.
```

About 1,600 characters.

## App Store keywords (100 at most, commas without spaces)

`school,secondary,maths,math,algebra,geometry,revision,exam,quiz,lessons,grades,study,homework,parent` (100)

Do not add other companies', exam boards' or apps' names (App Review Guideline 2.3.7).

## Category

- App Store: Education (primary). Do not choose the Kids category unless the lawyer advises it: the app is for ages about 11 to 18, set up and managed by parents, and the Kids category brings its own rules (docs/RELEASE.md, "Age rating").
- Google Play: Education.

## What's new

First release:

```
First release of IG Skool: video lessons, notes, quizzes with worked solutions, timed exams, progress and grades, and a parent area with two-step sign-in.
```

Later releases: one or two plain sentences on what changed for the user, for example "Lessons now remember where you stopped in the video." No marketing words, no emoji.

## Screenshots

The app blocks screenshots and screen recording on real phones, so take the store pictures in the iOS Simulator and an Android emulator running a development build (`eas build --profile development`), signed in to the review family (docs/RELEASE.md, "Demo accounts") with real lessons. If a simulator picture comes out blank, use the development gallery instead: it renders the real screens with sample data (`pnpm --filter @ig-skool/mobile screenshots`, see docs/ARCHITECTURE.md).

Show, in this order: the Learn tab with the Continue card, a lesson with notes and maths, a quiz answer with its worked solution, an exam result with the grade arc, and the parent's view of a child's progress. Sizes: App Store 6.9-inch iPhone (1320 by 2868); Google Play 2 to 8 phone screenshots and a 1024 by 500 feature graphic (ink background with the arc mark from `apps/mobile/assets/images/icon.svg`).
