# Architecture decision records

One short record for each choice that later readers will ask about. Copy [`0000-template.md`](0000-template.md) to the next number, keep it to a page, and link it from the pull request. The decision of an accepted record is not rewritten: a dated addendum may add to it, and when the decision itself changes, a new record replaces it and the old one's status points to the new one. A number set aside for parallel work and not used leaves a gap, so some numbers have no record (today 0035 to 0039, 0087, 0090, 0092, 0096 to 0098, 0102, 0103, 0107, 0114, 0134, 0140 and 0141). The numbers 0052, 0059 and 0082 are each used by two records: name those by their file.

| Record | Decision |
| --- | --- |
| [0001](0001-stack.md) | The stack: Expo, Next.js, Supabase, one pnpm monorepo |
| [0002](0002-two-step-sign-in.md) | Two-step sign-in for adults, parent-approved devices for kids |
| [0003](0003-no-drm-at-launch.md) | No DRM at launch: signed, short-lived video playback |
| [0004](0004-boundaries-in-a-local-eslint-plugin.md) | Layer and feature boundaries checked by a local ESLint plugin |
| [0005](0005-sign-in-codes-local-and-hashed.md) | Sign-in codes: hashed device codes, and a Send SMS hook on the local stack |
| [0006](0006-marking-compares-structure.md) | Marking compares the structure of an answer, not its value |
| [0007](0007-attempts-marked-on-the-server.md) | Attempts: server deadlines, exam answers in one submission, first answer stands |
| [0008](0008-progress-read-through-invoker-views.md) | Progress and grades: invoker views and functions under the tables' RLS |
| [0009](0009-web-panel-server-only-sessions.md) | Web panel: server-only sessions, a per-request nonce, and a guard in the proxy |
| [0010](0010-phone-sessions-in-the-keychain.md) | Phone sessions in the keychain, split into chunks |
| [0011](0011-video-replacement-and-captions.md) | Video: replacement beside the live video, captions through a private bucket |
| [0012](0012-math-as-mathml.md) | Maths as MathML for the CSP; content changes audited by triggers |
| [0013](0013-question-bank-writes-and-images.md) | Question bank: writes through invoker functions, images through signed links |
| [0014](0014-attachments-two-step-upload.md) | Attachments: two-step upload, rules in SQL for any caller, links only from clients |
| [0015](0015-maths-in-a-sandboxed-webview.md) | Maths in a sandboxed WebView; quiz and exam players in a stack above the kid tabs |
| [0016](0016-lesson-player-on-the-phone.md) | Lesson player: our own full screen, progress counted on the phone, locks from the server |
| [0017](0017-teacher-pages-and-browser-uploads.md) | Teacher pages: "not found" for anything not theirs; attachment files from the browser to a signed upload link |
| [0018](0018-admin-people-functions-and-browser-uploads.md) | Admin people pages through SQL functions; video sent from the browser to Mux |
| [0019](0019-push-offer-and-tokens.md) | Push permission offered at a moment of use; tokens removed before sign-out |
| [0020](0020-attachments-on-the-phone.md) | Attachments on the phone: system file picker, signed links shown in the in-app browser |
| [0021](0021-sign-in-hardening.md) | Sign-in hardening: Turnstile through a panel page, locks in Auth hooks |
| [0022](0022-release-config-and-legal-pages.md) | Release config from the environment; legal pages as content on the web panel |
| [0023](0023-security-pass.md) | Security pass: live sessions only, files removed with their rows, quiz and exam questions apart, attestation later |
| [0024](0024-error-monitoring.md) | Error monitoring: Sentry as a sink of the loggers without the SDKs, scrubbed in packages/shared; Expo Observe for start-up and crashes |
| [0025](0025-kid-sign-in-by-code.md) | Kid sign-in by a one-time code from the parent: 8 digits, no password, limits by device and address |
| [0026](0026-own-second-step.md) | Second step on our own functions: WhatsApp through Twilio Verify and TOTP, verified sessions, Supabase MFA off |
| [0027](0027-pictures-reorder-and-function-deploy.md) | Pictures by reference with short links, reorder in one SQL call, functions deployed from one folder |
| [0028](0028-exam-solutions-after-the-last-attempt.md) | Exam keys and solutions reach a kid or parent only after the last attempt or a full-marks attempt |
| [0029](0029-logic-fixes-w35.md) | Results refresh by a shared event, removed exam questions left out, only completable lessons in totals, shared exam questions keep their keys |
| [0030](0030-school-years.md) | School years as data: one year per kid and per subject, enforced by RLS and can_access_lesson() |
| [0031](0031-submissions-under-load-and-video-coverage.md) | Exam submissions queued on the phone with a 75-second grace; video progress counted as coverage |
| [0032](0032-one-guard-call-retention-and-auth-forwarding.md) | One database call for the function guard, retention periods, and the kid's address passed to Auth |
| [0033](0033-consent-texts.md) | Guardian consent: `consent.guardian` is the one source, every version is kept with its words, `create-kid` accepts only the current one |
| [0034](0034-lesson-labs.md) | Lesson labs: pages generated into each app, a locked WebView with a strict page policy, a sandboxed frame on its own route in the web panel |
| [0040](0040-one-place-per-rule.md) | One place per rule: the exam attempts rule, exam defaults from the settings, one deploy script, a checked schema snapshot |
| [0041](0041-web-panel-data-pattern.md) | The web panel reads in server components and writes in server actions, without TanStack Query |
| [0042](0042-extension-points.md) | What a new question type, a new role, payment, a dark theme and a second language would touch |
| [0043](0043-boundaries-lib-and-galleries.md) | Infrastructure in src/lib, data-access modules marked for lint, a gallery per feature on the web; the phone's attachments slot planned |
| [0044](0044-lesson-videos-rendered-from-code.md) | Lesson videos rendered from code: a deterministic clock stepped frame by frame, KaTeX inlined, narration timings fitted later |
| [0045](0045-captions-versions-exam-reuse-and-year-moves.md) | Caption list versions, no reuse of shown exam questions, and moving a kid between years |
| [0046](0046-times-letter-and-plus-minus.md) | Marking: a letter x between numbers is a times sign; `+-` and `+/-` are ± |
| [0047](0047-exam-marks-keys.md) | Marks after a changed exam, unmarkable keys, and shown keys from the answer history |
| [0048](0048-lesson-pack-pictures.md) | Lesson packs carry their pictures: PNGs drawn from the SVGs with a source hash, imported with the pack, a failed import taken back |
| [0049](0049-panel-idle-on-the-server.md) | The panel's idle sign-out is kept on the server |
| [0050](0050-answers-under-lock-and-reset-unlock.md) | Answers stored and scored under one lock; a new password lifts the password lock |
| [0051](0051-staff-send-limits.md) | Staff WhatsApp codes are not limited by the panel's shared address |
| [0052](0052-lesson-text-check-and-lab-fonts.md) | Lesson texts are checked in CI with the apps' own renderers; labs carry the Jost and Inter fonts (shares its number with the next record) |
| [0052](0052-publishing-lessons-from-the-repository.md) | Lessons are published from the repository by a workflow through one function, `content-publish`, with a key made for each run |
| [0053](0053-lesson-hub-by-composition.md) | The lesson page is a hub of sections, composed by its routes from each feature's lesson-scoped panel |
| [0054](0054-exams-never-lost-on-the-phone.md) | Exams are never lost on the phone: resume only, a delivery budget, a queue that outlives sign-out |
| [0095](0095-a-new-iphone-install-starts-signed-out.md) | A new install on an iPhone starts signed out: a marker file in the app's documents, positively absent, removes the session and what the app keeps about a person from the keychain first; saved exam answers have an index, leave with their submission and are pruned after a week |
| [0055](0055-phone-video-focus-and-request-limits.md) | Phone video on focus, data refresh that never replaces data on screen, user-owned memory, request time limits |
| [0056](0056-panel-lists-read-whole.md) | The panel reads its lists whole: paging with an exact count, a short read is an error |
| [0057](0057-publishing-keeps-hidden-lessons-hidden.md) | Publishing keeps a lesson staff hid hidden until its content changes; a publish is one transaction |
| [0058](0058-panel-saves-carry-their-version.md) | The panel's saves carry the version they were loaded with |
| [0059](0059-staff-way-in.md) | Staff way in: emailed links verified by a button, a password reset on the panel, teachers invited from People (shares its number with the next record) |
| [0059](0059-legal-pages-in-force-without-review.md) | The legal pages are in force without a lawyer's review; review notes stay internal |
| [0060](0060-separate-production-environment.md) | Production is a separate project, kept apart by a GitHub environment, its own secret names and a mark in the project |
| [0061](0061-video-timing-follows-each-spoken-line.md) | Lesson video captions and steps follow each spoken line of the recording, and a video that drifts is refused |
| [0062](0062-watermark-opposite-colour.md) | The username over the video takes the opposite colour of the picture: a difference blend with an ink ring, a TextureView on Android, a known-tone fallback |
| [0063](0063-lesson-video-layout-check.md) | Lesson videos are checked for overlaps, clipping, text size and plain-seconds steps at every step before they are rendered |
| [0064](0064-app-updates-by-fingerprint.md) | App fixes reach phones from GitHub; an update goes only to builds of the same fingerprint |
| [0065](0065-watermark-faint-corners.md) | The username over the video is a faint grey mark: Inter Regular 11 points, grey at 70%, moving between the corners at random every 10 seconds (replaces 0062) |
| [0066](0066-several-courses-in-a-year.md) | Several courses in one school year: `content/year-<n>/courses.json` lists a year's extra courses |
| [0067](0067-end-of-unit-tests.md) | End-of-unit tests: `unit-test.json` in a unit's folder becomes an exam on the section, built from lesson questions and its own (when it opens: see 0070) |
| [0068](0068-server-before-app.md) | The test server follows main by itself; an app update or build goes out only when its server already runs the server code it needs |
| [0069](0069-full-screen-close-on-any-frame.md) | The full-screen close button is an ink disc with a white ring, visible over light and dark frames; test a fix after a second cold start |
| [0070](0070-unit-test-locked-until-lessons-done.md) | An end-of-unit test stays locked for a kid until every published lesson of its unit is completed; start-attempt refuses with `unit_test_locked`, an open attempt may finish |
| [0071](0071-video-progress-kept-until-saved.md) | Video progress the server has not confirmed is kept on the phone under the kid and sent again; a save that fails after the lesson closed is not lost |
| [0072](0072-editors-follow-fresh-page-data.md) | Panel editors take fresh page data when they hold no edits; a new item's page resets when shown |
| [0073](0073-in-app-mini-player.md) | The lesson video shrinks into an in-app window while the kid reads the lesson's page; system picture-in-picture stays off; exams and unit tests pause and close it; the row of lesson parts stays pinned; the kid can move and resize the window (W130) |
| [0074](0074-hiding-is-remembered.md) | Hiding is remembered: a unit test, a lesson published by hand, a section or a subject that staff hid stays hidden through publishing runs until its content changes |
| [0075](0075-one-route-for-server-code.md) | One route for server code: publish runs check the server instead of deploying, and a deploy refuses to put older server code back |
| [0076](0076-panel-reads-one-pass.md) | The class grid is one row per kid (`class_progress_by_kid`); panel reads filter before they page |
| [0077](0077-token-refresh-refused-for-load.md) | A token refresh refused for load keeps the phone's session: it fails like a lost connection, pauses, and nothing goes out as nobody meanwhile |
| [0078](0078-unit-test-lock-counts-completable-lessons.md) | The unit test lock counts the lessons that can be completed, as the section header does; one published end-of-unit test per unit |
| [0079](0079-phone-reads-whole-and-protection-holds.md) | The phone reads a class whole or fails loudly, a broken picture asks for one new link, and screen protection is tried until it holds |
| [0080](0080-mixed-numbers.md) | A mixed number is a whole number, a space (or nothing before `\frac`) and a proper fraction: `1 3/5` is 8/5, never 13/5; a minus applies to all of it |
| [0081](0081-answer-forms-and-unit-spellings.md) | The engine reads `x = 4` in numeric answers, `8 or -8` for ± keys, `and` in plain lists and every common spelling of a unit (`square cm`, `hrs`, `kmph`, `30°` for °C); position and multiplier words only with `kind`; `kind: bearing` asks for three figures (W134); Arabic digits and `،`, curly quotes and a final full stop in every answer (review 15 Dec) |
| [0082](0082-lab-no-zoom-close-by-x.md) | A lab does not zoom (the app's viewport and touch-action over every bundled page, no WebView zoom) and closes from its X only: no back swipe on its route, Android back asks first |
| [0082](0082-feature-switches-in-the-panel.md) | Feature switches are set in the panel's Settings, and notifications and the weekly email have one (shares its number with the record above) |
| [0083](0083-production-follows-main.md) | Production follows main by itself: the server first, then the panel, once the owner has turned it on |
| [0084](0084-attached-files-open-inside-the-app.md) | Attached files open inside the app, under the screenshot block; PDFs through a bundled pdf.js page |
| [0085](0085-payments-family-levels.md) | Payments: one family subscription in three levels (Pro 1 to 3 = number of kids), a server free week for the first 3 kids of a family, access from one entitlement table behind `free_period` |
| [0086](0086-panel-refused-refresh-keeps-the-session.md) | A token refresh that Auth refuses for load (429, 5xx, no answer) keeps the panel's session cookies, is not retried inside the request, and shows a busy page that reloads after Retry-After plus 30 to 90 random seconds; an invalid refresh token still signs out |
| [0088](0088-panel-one-error-table-and-server-readers.md) | The panel maps database errors through one table, and its server readers (staff member, feature switches) may be imported by routes but not by components |
| [0089](0089-notifications-survive-a-push-outage.md) | `send-notification` stores every claimed event's inbox rows before any push, stops at a 100-second run budget, hands unreached events back without a try spent, never resends a push without an answer, and closes events stuck at their last try; the Mux webhook secret is read on its own |
| [0091](0091-production-deploys-only-after-ci.md) | Production deploys a commit only after CI passed for it: "Production follows CI" starts the deploy, every run checks CI of its own commit, a later green commit carries a change whose CI was cancelled; the website waits for CI too, whatever the merge changed; new migrations must sort after main's newest |
| [0093](0093-settings-save-writes-only-its-own-changes.md) | A settings save sends what its page loaded with what it wants, writes only the keys it changed, and is refused with `conflict` when one of them changed meanwhile |
| [0094](0094-capped-body-reads-and-failed-file-removals.md) | Every function reads its request body through one reader with a byte cap that stops a chunked or falsely declared body; a file Storage refuses stays queued and is listed after every other file, so it cannot stop `storage-cleanup` |
| [0099](0099-one-percentage-rule.md) | One rule for a percentage that people read, in `packages/shared` (`wholePercent`, `wholeWatched`): rounded to nearest, never onto 100% or the 90% watched mark before it is reached; the phone, the panel and the functions' texts use it, the CSV exports keep the stored numbers |
| [0100](0100-exam-clock-asks-the-server.md) | The exam clock asks the server when the phone's clocks part (D-21): the wall clock alone never ends an exam; `start-attempt` with `resume_only` is asked again on return to the app and before a hand-in by the timer, which goes ahead without an answer |
| [0101](0101-android-push-file-and-store-build.md) | Android push from the EAS file variable `GOOGLE_SERVICES_JSON` (missing: the build works, push on Android is off), left out of the fingerprint so updates still match; "App build" makes the Android store App Bundle for production, sent nowhere |
| [0104](0104-legal-texts-on-the-safe-side.md) | The launch legal texts on the safe side: terms under Egyptian law (courts of Giza), a privacy policy that names only what the code collects at launch (no WhatsApp, no Observe, no error reports from children), guardian consent `2026-12-16`, and the points a lawyer should confirm |
| [0105](0105-families-policy-no-analytics-on-childrens-phones.md) | Families policy: Expo Observe off unless `APP_OBSERVE=on`, phone error reports only from adult sessions, the advertising id permission blocked; not the Apple Kids Category |
| [0106](0106-tablets.md) | Tablets: one centred column through the kit, the lesson video capped by `mediaMaxWidth()` (width, 960, half the height), labs and PDFs full width; iPad and Android tablets turn and split whatever the orientation setting says |
| [0108](0108-two-books-in-one-year.md) | Two books in one year: a unit names its book (`sections.book`), and a lesson can be shown in a second unit through `lesson_placements`, with access always the lesson's own |
| [0109](0109-placed-lessons-read-through-indexes.md) | Placed lessons read through indexes (home unit UNION placements, counts joined by equality); a unit test waits for live lessons only, so start-attempt and the kid agree; P-9 stays open |
| [0110](0110-watch-row-opens-with-the-playback-token.md) | The watch row opens with the playback token: a kid's watching allowance counts from the first `playback-token`, and previews by adults open no row |
| [0111](0111-class-progress-read-in-one-statement.md) | A class's progress in one statement: `attempts` and `lesson_progress` test the caller's kids as a set (`visible_kid_ids()`, defined through `can_see_kid()`), and the class functions read the lessons once through `lesson_progress_of_kids()` |
| [0112](0112-books-one-topic-lessons-recap-items-chapter-exams.md) | Books for every kid, one-topic lessons, recap items and chapter exams: the school year no longer limits content, a lesson is completed by its video and its quiz, and the exam belongs to the chapter (the lessons with nothing yet: see 0117) |
| [0113](0113-lesson-lab-kit.md) | Lesson labs share one kit (`tooling/labs/kit/`), inserted into each `lab.src.html` by a build step that CI checks |
| [0115](0115-fresh-questions-each-try.md) | Fresh questions on each try: `assessment_questions.slot` makes alternatives of equal marks; `start-attempt` draws one per slot (unseen first, then least recently seen, slots shuffled) into `attempts.question_ids`, and every later call reads that draw; no slots, no change |
| [0116](0116-rich-videos-from-kept-takes.md) | Rich lesson videos: a lesson's `video-rich/` page and `voice.json` (the slice list of its kept take) are rendered by `tooling/rich-video` with a pinned Chrome and the shared cast (classic or natural motion by the page); the take is refused unless its sha256 matches; no take, no render and no upload; the recording hash of a rich lesson is the sha256 of its `voice.json` |
| [0117](0117-every-lesson-shown-coming-soon.md) | Every chapter and lesson of the map shown: a lesson with nothing yet is a `coming_soon` pack (no quiz, no exam), published; "empty" is `not lesson_completable()`, so it is never counted, never locks, sends no notification; the apps read `lessons.completable`; main-book chapter titles from `books.json` |
| [0118](0118-books-only-at-the-top.md) | Books only at the top: `booksOf()` groups units by book across subjects, each book once; a unit with no book or no live lesson is not shown; the subject title is never a heading |
| [0119](0119-comparative-word-after-a-number.md) | A numeric key may list the comparative words of its stem (`comparatives`), and then "4 more" or "2.5 minutes longer" is read as the number; a key without the list is marked as before |
| [0120](0120-content-checked-against-published-main.md) | Content checked against what main has published: a question that changes side between quizzes and exams fails CI with its file and ref; the content functions answer database content rules as `conflict` |
| [0121](0121-production-follows-test.md) | Lessons, videos, labs and app updates follow test to production by themselves: one follower decides from GitHub's state (green test run of a merge, green CI, server first), one try per commit, every start covers all that differs |
| [0122](0122-parents-on-the-web.md) | Parents on the web: a public front page, parent accounts by the phone's rules and a read-only parent area, all behind `PARENT_WEB`; one sign-in, routed by role; staff code asks `getCurrentStaff()`, the parent area `getCurrentParent()`, and a path outside every area is closed to parents |
| [0123](0123-parent-account-rules.md) | The owner's password policy (8 characters, a capital, a special character, only good or very good), typed twice, leaked ones refused by Auth; where each rule is enforced; one verified WhatsApp number per account |
| [0124](0124-teachers-switched-off.md) | Only parents, kids and admins use the product: `feature.teachers` is off, hides teachers and classes everywhere and makes the server refuse new ones; nothing is deleted, one SQL statement turns them back on |
| [0125](0125-first-store-release.md) | What the first store release hides (Apple and Google sign-in, the Learner 7 book) and how to bring each back |
| [0126](0126-operated-by-a-person.md) | IG-Skool is operated by a person, not a company: the words and `support@ig-skool.com` in one place, a new consent version, the old trade name refused by the brand guard |
| [0127](0127-pro-per-kid-with-seats.md) | Pro is per kid: a plan is a number of seats (1 to 10) given to chosen kids, 2 moves in 30 days; free lessons marked by an admin, Pro by default; no free week; paid on the website only, the apps say nothing about it; an admin's grants; up to 10 kids per parent; replaces parts of 0085 |
| [0128](0128-time-limit-on-database-calls.md) | A time limit on every call of the functions' service client: 10 s (under the phone's 15), 30 s for Auth's delete of a user and for every call of the jobs (`tier: 'job'`); a time-out aborts, is not retried inside supabase-js, and is logged as `time_limit` |
| [0129](0129-withdrawn-content.md) | `withdrawn: { reason, date }` in a pack.json or unit-test.json takes a lesson, recap or chapter exam out of what kids see on every project, until the marker is removed; nothing is deleted, the panel cannot override it, CI refuses anything that still leads to it |
| [0130](0130-families-an-admin-adds.md) | An admin adds families: kids active at once under a parent, with a consent row marked as recorded by an admin and the parent told; kids of the admin's own account; a code for any kid; parents by invitation only |
| [0131](0131-sign-in-and-recovery-by-either-channel.md) | Parents sign in by email or WhatsApp number and recover the account by either alone; a lost number is replaced after an email code, a lost email from a strong session; notices of every change; the risk that remains |
| [0132](0132-parents-by-password-one-session.md) | At launch parents sign in with email and password only (`feature.parent_second_step` off) and have one live session in total, app and website together; staff keep the second step; what a stolen password can do |
| [0133](0133-lab-story-kit.md) | An optional story part of the lab kit: the video's own kids as portraits, a goal with the brass arc, a number pad in the page, wrong answers acted out in the drawing; labs without its marker do not change |
| [0135](0135-question-figures-as-data.md) | Question figures are typed data in the lesson pack, compiled so that a phone never gets more than the picture shows, drawn by one function in `packages/shared`, and checked against the answer key in CI |
| [0136](0136-email-codes-checked-by-us.md) | Our own function sends and checks the 6-digit codes by email: the 3rd wrong one voids the code and locks the account's email codes for 15 minutes; Auth's own codes are 10 digits and reach nobody |
| [0137](0137-complete-lessons-only.md) | Kids and parents see a lesson only when it has a video, notes, a quiz and a lab (a recap needs no quiz), a chapter only with such a lesson, and its exam only when every lesson of it is complete; one SQL rule behind `feature.complete_lessons_only`; an open attempt can be finished |
| [0138](0138-error-codes-people-can-read-out.md) | Every error shows a short stable code (`docs/ERROR_CODES.md`): 1xx for the person, 2xx our fault with a random reference that is in the log; a missing function, a wrong robot-check secret and an email that cannot be sent have words of their own |
| [0139](0139-names-and-labels-before-exact-answers.md) | A name and `=` (`V = 144π`), a label before a point (`centre (3, 2)`) and `x = 3, y = 2` are read before an exact answer that is right without them; a wrong point is `incorrect` |
| [0142](0142-the-phones-clock-decides-nothing.md) | The server's clock decides whether an exam attempt is over; the phone counts how long a sign-in code or a stream still lives from its arrival, never from its own date and time |
| [0143](0143-parents-add-children-on-the-web.md) | The parent area of the website writes two things: a new child, through `create-kid` with the consent form it shares with the admin's page, and the parent's own weekly email preference |
| [0144](0144-lesson-rules-in-one-file.md) | Every rule for videos, notes, quizzes, exams and labs is in `docs/LESSON_RULES.md`, kept current the same day; the scripts that make a lesson are in `tooling/lessons/`, pictures of the cast in `docs/lesson-rules/cast/` |
| [0145](0145-answers-judged-by-their-maths.md) | Any answer equal to the key is right (`10x10x3.14` for 314, `r x r x pi` for πr²), compared exactly as polynomials; held back only by a form the question asks for (`form` in the key), a rounding, or a calculation the question itself shows; the keypad has every sign in sight and a caret |
| [0146](0146-release-tool-in-its-own-lockfile.md) | `eas-cli` comes from a lockfile of its own (`scripts/app-update/eas-cli`), under the workspace's rules and audit, installed in a step without `EXPO_TOKEN`; not in the workspace, so the phone app and its fingerprint do not change |
| [0147](0147-lessons-that-teach-the-arithmetic.md) | A lesson that teaches the arithmetic wants the final number, one that teaches a way of writing numbers wants that way; the pack names its `skill`, the content check asks every key for it, and the engine reads only the key |
| [0148](0148-equal-amounts-in-another-unit.md) | `45 mg` is right for 0.045 g: one table of units, the key rewritten in the typed unit and marked by the same rules; not where the question names its unit (`unit_asked`) |
| [0149](0149-lab-tests-pass-the-labs-own-time.md) | In the lab tests a wait passes the lab's own time at once (Playwright's clock) instead of sleeping, six workers share the tests, and the CI job keeps its name and one step |
| [0150](0150-robot-check-on-demand-and-out-of-sight.md) | The robot check runs when a form is sent and shows only when Cloudflare asks for a tap; the website gives up after 25 seconds like the phone; the production widget is in Non-interactive mode by the owner's choice, at the price of a refusal now and then |
| [0151](0151-lesson-video-starts-by-itself.md) | A lesson's video starts by itself from the saved place, unless the kid has gone elsewhere; its token is asked for beside the lesson, in one call |
| [0152](0152-new-brand-mark.md) | A new brand mark, the cut integral sign with a pearl in orbit: 3D in the app icon, splash and store pictures, flat from `BRAND_MARK` in `packages/shared` everywhere else; the arc stays the sign of progress |
| [0152](0152-large-texts-packed-and-icons-one-by-one.md) | The phone keeps the lab pages and the PDF viewer packed and unpacks one when it opens; icons come from `@/ui/icons`, each from its own file: 28 MB of code became 11 |
| [0153](0153-the-app-opens-with-the-last-lesson-list.md) | A kid's app opens with the list kept from the last visit while `kid_outline()` answers the fresh one in one request; the session's checks run beside each other; the kept list is that kid's only and goes at sign-out |
| [0154](0154-large-texts-packed-and-icons-one-by-one.md) | The phone keeps the lab pages and the PDF viewer packed and unpacks one when it opens; icons come from `@/ui/icons`, each from its own file: 28 MB of code became 11 |
| [0155](0155-a-light-robot-check-and-fewer-waits-at-sign-in.md) | Sign-in waits less: the early robot check survives the turn from student to parent, `/captcha` is a small page without a framework, the phone claims its session beside the question, and the website runs in Frankfurt |
| [0156](0156-plain-labs.md) | A lesson's lab is plain, like the recap labs: one task above one drawing, live numbers, practice questions of every type in the workbook exercise; no story, no characters |
| [0157](0157-the-chapter-lab-holds-every-lab.md) | The chapter lab lists every lab of its chapter once, also the labs of lessons still hidden because they are not complete: `chapter_labs()`, no lesson id |
| [0160](0160-practise-my-mistakes.md) | A kid practises the quiz questions they last got wrong until each is right: `practice-mistakes`, `practice_answers`, no grade changes |
| [0161](0161-find-a-lesson.md) | A kid finds a lesson by typing a word of its title or chapter; the phone searches the list it already has, and nothing typed leaves it |
| [0162](0162-saved-lessons.md) | A kid saves lessons to come back to: `saved_lessons`, written under RLS, read by the kid alone |
| [0163](0163-a-weekly-goal.md) | A weekly goal of finished lessons with weeks in a row, counted on the phone; only the goal is stored, in `study_plans` |
| [0164](0164-a-study-reminder.md) | A parent chooses days and a time for a study reminder; the kid's phone plans it as local notifications |
| [0165](0165-where-a-child-needs-help.md) | A child's page names up to three lessons with the most open mistakes, for the parent |
| [0166](0166-a-dark-theme.md) | The phone has a light and a dark theme, chosen in the settings; a change starts the app again |
| [0167](0167-asking-for-a-rating.md) | A parent is asked for a rating with the system's sheet after a good exam result, seldom; it needs a new build |
| [0168](0168-master-my-mistakes-stands-out.md) | "Master My Mistakes" is a brass card on the kid's home, each question links to its lesson, and a check keeps one spelling in the app texts |
| [0169](0169-the-look-of-the-phone.md) | "System" beside Light and Dark: the app follows the phone's look and restarts only on a tab screen; it needs a new build |
| [0170](0170-a-daily-streak.md) | The daily streak counts days of real study, read from dates already stored; two missed days a week are rest days |
| [0171](0171-points-and-a-parents-gift.md) | Study earns points, each thing once and 200 a day at most; the parent promises and gives the gift, and the app never handles money |
| [0172](0172-daily-challenge.md) | Five questions a day from quizzes of finished lessons, the ones seen longest ago first; it earns points and a day of the streak, never a grade |
| [0173](0173-help-before-the-answer.md) | A hint, then the method, then the answer: help on a quiz question is cut from its worked solution on the server and never holds the answer |
| [0174](0174-school-exam-timetable.md) | A kid sets the date and the book of a school exam; the phone shares the lessons left over the days, three a day at most, and keeps the last days free |
| [0175](0175-badges-and-certificates.md) | Badges are read from what is finished, nothing is stored; a finished chapter has a certificate that only the parent can share |
| [0176](0176-placement-test.md) | One question from each chapter of a book shows a new kid where to begin; no grade, no points, and every chapter stays open |
| [0177](0177-a-chapter-with-labs-is-always-shown.md) | A chapter that has a lab is always shown with its chapter lab, also while none of its lessons is complete |
| [0178](0178-a-hint-is-not-mastery.md) | A quiz question right only after a hint waits in Master My Mistakes until it is right without one: `question_help` |
| [0179](0179-streak-rewards.md) | A daily streak earns a named badge and points at 3, 7, 14, 30, 60 and 100 days, on top of the 200 points a day |
| [0180](0180-ready-for-a-private-repository.md) | Every check also runs in a private repository: a code scan of our own beside CodeQL, a signed-in fetch and longer limits |
| [0181](0181-a-gift-for-a-streak.md) | A parent can promise a gift for days in a row, beside the gift for points; it spends no points |
| [0182](0182-everything-is-listed.md) | Every chapter and lesson is listed, unfinished ones as "Coming Soon" and closed; chapter lab and chapter exam always stand there, highlighted |
| [0183](0183-final-exam-training.md) | Training exams as a book of their own, the lesson of each question, and the important chapters |
| [0184](0184-level-names.md) | The books are called Level 7, 8 and 9 instead of Learner 7, 8 and 9; a migration renames them in the database |
| [0185](0185-planned-from-our-topic-list.md) | New lessons, labs and questions are planned from our own topic list, never from a published book; existing content and its records stay |
| [0186](0186-exam-reports.md) | The report of a finished exam, kept in both accounts, shown on the screen only |
| [0187](0187-quiz-banks.md) | A lesson quiz shows 10 questions from a bank of any size, and the question bank joins the quizzes |
| [0188](0188-chapter-exam-banks.md) | Every chapter exam has 24 questions and 40 marks, drawn from a bank that holds the question bank |
| [0189](0189-labs-check-in-parts.md) | The lab check runs in three parts at the same time; `web-build` is green only when all of them are |
| [0190](0190-nothing-in-the-books-is-missing.md) | No topic in the learner's book of the level may be missing, more is fine; the questions are our own (adds to 0185) |
| [0191](0191-exams-ask-what-was-not-met.md) | An exam asks first the questions the kid has met in no quiz, other exam, daily challenge or placement test |
| [0192](0192-four-attempts-and-exam-mistakes.md) | A chapter exam has 4 attempts that share no question, and the questions missed in an exam wait in Master My Mistakes |
| [0193](0193-each-attempt-opens-its-solutions.md) | An exam attempt opens its solutions when it is handed in, where no attempt repeats a question |
| [0194](0194-larger-exam-banks.md) | An exam or a quiz holds up to 240 questions, so new topics fit beside the old questions |
| [0195](0195-mistakes-by-chapter.md) | Master My Mistakes opens with what it is and a list of chapters; the parent sees the same list |
| [0196](0196-first-time-tour.md) | The first time, a tour in steps lights up the real buttons of the kid's and the parent's pages |
| [0197](0197-files-tab-with-files-only.md) | A lesson shows the Files tab only when it has a file or a link |
| [0198](0198-lab-before-quiz.md) | In a lesson the Lab tab stands before the Quiz tab |
| [0199](0199-finish-the-lab.md) | A lab is there to be finished: a card on the lesson, kept progress, 10 points once, reminders around the quiz, a list for the parent |
| [0200](0200-the-keypad-comes-and-goes.md) | The maths keypad is away until the kid opens it, and one button puts it away again |
| [0201](0201-the-tour-until-the-checkbox.md) | The tour shows each time the app is opened until "Don't show this again" is ticked |
| [0204](0204-exam-answers-saved-on-the-server.md) | The answers of an open exam are saved on the server; an exam not handed in in time is handed in with them |
| [0203](0203-start-in-the-own-year.md) | The Start card and the placement test begin with the book of the kid's own year; the test says its real length |
| [0202](0202-open-without-the-video.md) | A one-topic lesson opens with notes, a quiz and a lab; its video may come later |
