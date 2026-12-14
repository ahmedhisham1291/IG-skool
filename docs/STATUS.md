# Status

One row per work item in `docs/WORK_ITEMS.md`, from the merged pull requests. Status is one of: not started, in progress, merged, blocked.

| ID | Work item | Wave | Status | Pull request | What it delivered |
| --- | --- | --- | --- | --- | --- |
| W01 | Repository, tooling and CI | 1 | merged | [#1](https://github.com/ahmedhisham1291/ig-skool/pull/1) | pnpm and Turborepo monorepo, lint, typecheck, tests and the CI jobs |
| W02 | Database schema, access rules and seed | 2 | merged | [#3](https://github.com/ahmedhisham1291/ig-skool/pull/3) | Tables, RLS that denies by default, SQL helpers, demo seed and pgTAP tests |
| W26 | Architecture and supply-chain guardrails | 2 | merged | [#4](https://github.com/ahmedhisham1291/ig-skool/pull/4) | Layer and feature-boundary lint rules, pinned actions, audit and secrets scan |
| W03 | Accounts API | 3 | merged | [#7](https://github.com/ahmedhisham1291/ig-skool/pull/7) | create-kid, update-kid, delete-kid, delete-family, invite-teacher, set-role, register-session, device-code, reset-two-step |
| W04 | Phone app shell and sign-in | 3 | merged | [#11](https://github.com/ahmedhisham1291/ig-skool/pull/11) | Expo app shell, the UI kit on design tokens, sign-in for parents, kids and staff |
| W05 | Web panel shell and sign-in | 3 | merged | [#8](https://github.com/ahmedhisham1291/ig-skool/pull/8) | Next.js panel with the ink sidebar, staff sign-in with the second step, security headers |
| W09 | Marking engine | 3 | merged | [#6](https://github.com/ahmedhisham1291/ig-skool/pull/6), [#12](https://github.com/ahmedhisham1291/ig-skool/pull/12) | Marking of multiple choice, numeric and exact answers in packages/shared |
| W06 | Content tools in the web panel | 4 | merged | [#17](https://github.com/ahmedhisham1291/ig-skool/pull/17) | Subjects, sections and lessons with notes, a live preview and publishing |
| W07 | Video with Mux | 4 | merged | [#14](https://github.com/ahmedhisham1291/ig-skool/pull/14), [#24](https://github.com/ahmedhisham1291/ig-skool/pull/24) | Upload, webhook and signed playback functions; the video panel in the lesson editor |
| W10 | Question bank and quiz and exam builder | 4 | merged | [#19](https://github.com/ahmedhisham1291/ig-skool/pull/19) | Question bank with images, the quiz and exam builder, lesson packs |
| W11 | Attempts and progress API | 4 | merged | [#9](https://github.com/ahmedhisham1291/ig-skool/pull/9) | start-attempt, answer-question, submit-attempt, get-attempt-review, save-progress |
| W24 | Sign-in hardening | 4 | merged | [#23](https://github.com/ahmedhisham1291/ig-skool/pull/23) | Turnstile, Security screens, sign-in locks and end-to-end sign-in flows in CI |
| W08 | Lesson pages in the phone app | 5 | merged | [#21](https://github.com/ahmedhisham1291/ig-skool/pull/21) | Lesson pages, the video player with progress, My progress |
| W12 | Quiz and exam players in the phone app | 5 | merged | [#18](https://github.com/ahmedhisham1291/ig-skool/pull/18) | Quiz with feedback and solutions, timed exam with the arc timer, results and review |
| W13 | Progress and grades | 5 | merged | [#10](https://github.com/ahmedhisham1291/ig-skool/pull/10), [#21](https://github.com/ahmedhisham1291/ig-skool/pull/21) | Grade views and functions in SQL; the progress screen on the phone |
| W14 | Parent area in the phone app | 6 | merged | [#25](https://github.com/ahmedhisham1291/ig-skool/pull/25) | Family home, child pages, adding a child with consent, device codes, deleting the family |
| W15 | Classes and the teacher dashboard on the web | 6 | merged | [#22](https://github.com/ahmedhisham1291/ig-skool/pull/22) | Classes for admins, the teacher dashboard, a kid's attempts and the CSV export |
| W16 | Attachments | 6 | merged | [#20](https://github.com/ahmedhisham1291/ig-skool/pull/20), [#22](https://github.com/ahmedhisham1291/ig-skool/pull/22), [#26](https://github.com/ahmedhisham1291/ig-skool/pull/26) | Private bucket, scope rules, attachment-url; attachments on the web and the phone |
| W17 | Teacher mode in the phone app | 6 | merged | [#26](https://github.com/ahmedhisham1291/ig-skool/pull/26) | Classes, kids and their files for teachers on the phone |
| W18 | Notifications | 6 | merged | [#15](https://github.com/ahmedhisham1291/ig-skool/pull/15), [#25](https://github.com/ahmedhisham1291/ig-skool/pull/25) | send-notification, weekly-report, the inbox and push tokens; the phone screens |
| W19 | People and reports in the web panel | 6 | merged | [#24](https://github.com/ahmedhisham1291/ig-skool/pull/24) | People with deactivation and resets, usage reports, the audit log, settings |
| W20 | Security pass | 7 | merged | [#28](https://github.com/ahmedhisham1291/ig-skool/pull/28) | Live sessions only, atomic code tries, file clean-up, the abuse suite, the threat model |
| W21 | Quality and monitoring | 7 | merged | [#30](https://github.com/ahmedhisham1291/ig-skool/pull/30) | Scrubbed error monitoring behind environment variables, the health function, accessibility checks in CI |
| W22 | Release readiness | 7 | merged | [#27](https://github.com/ahmedhisham1291/ig-skool/pull/27) | App config, icons, legal pages and the release guide |
| W25 | Design review and polish | 7 | merged | [#29](https://github.com/ahmedhisham1291/ig-skool/pull/29) | Design review against docs/DESIGN.md with fixes and updated pictures |
| W27 | Kid sign-in by code | 8 | merged | [#31](https://github.com/ahmedhisham1291/ig-skool/pull/31) | Kids sign in with a one-time 8-digit code from the parent through kid-sign-in; parents sign a device out |
| W28 | Second step on our own functions | 8 | merged | [#32](https://github.com/ahmedhisham1291/ig-skool/pull/32) | The adults' second step through our own functions: WhatsApp through Twilio Verify and authenticator apps |
| W23 | Integration sweep | 8 | merged | [#33](https://github.com/ahmedhisham1291/ig-skool/pull/33) | Question pictures for kids, pictures in lesson notes, atomic reorder, report CSVs and missed questions, admin attachments page, teacher removes files on the phone, time spent for parents, a deploy check for the functions |
| W29 | Security follow-up on the new sign-in | 8 | merged | [#34](https://github.com/ahmedhisham1291/ig-skool/pull/34) | Limits per network against address rotation, random internal kid addresses, one check at a time for second-step codes, quieter logs |
| W30 | Test environment | 9 | merged | [#35](https://github.com/ahmedhisham1291/ig-skool/pull/35) | A hosted test project, the web panel online and TestFlight builds, with deploy scripts and a deploy workflow |
| W31 | Closing pass | 9 | merged | [#36](https://github.com/ahmedhisham1291/ig-skool/pull/36) | Design check of the W27 and W28 screens, the password meter before typing, this status page |
| W32 | Exam solutions after the last attempt | 9 | merged | [#38](https://github.com/ahmedhisham1291/ig-skool/pull/38) | A kid or parent sees an exam's keys and solutions only after the last attempt or a full-marks attempt (closes A-01); the Test environment workflow masks its inputs |
| W33 | Security review | 10 | merged | [#39](https://github.com/ahmedhisham1291/ig-skool/pull/39) | The second-step confirm race closed; the consent a parent accepted is recorded |
| W35 | Logic fixes | 10 | merged | [#40](https://github.com/ahmedhisham1291/ig-skool/pull/40) | Results refresh, removed exam questions, completable lessons, shared exam keys withheld, fraction marking, one count for a double submit |
| W34 | School years | 10 | merged | [#41](https://github.com/ahmedhisham1291/ig-skool/pull/41) | Year 7 to Year 12 as data: a kid sees their own year's subjects only (RLS and `can_access_lesson()`); year chosen by the parent |
| W36 | Capacity | 10 | merged | [#42](https://github.com/ahmedhisham1291/ig-skool/pull/42), [#43](https://github.com/ahmedhisham1291/ig-skool/pull/43) | Exam submits under load, video coverage, the guard in one SQL call, retention jobs, the weekly report in batches, the kid's address forwarded to Auth, a load-test kit |
| W38 | Consent record, kid name and family limit | 10 | merged | [#44](https://github.com/ahmedhisham1291/ig-skool/pull/44) | Every published consent text kept in `consent_texts`; kids cannot rename themselves; the family limit holds under concurrent calls |
| W37 | Architecture | 10 | merged | [#49](https://github.com/ahmedhisham1291/ig-skool/pull/49), [#51](https://github.com/ahmedhisham1291/ig-skool/pull/51) | One place per rule, the `functions:deploy` script, the schema snapshot, infrastructure in `src/lib`, a gallery per feature |
| W39 | Auth forwarding key | 10 | merged | [#53](https://github.com/ahmedhisham1291/ig-skool/pull/53) | The functions read `AUTH_FORWARDING_KEY`, with the platform's `SUPABASE_SECRET_KEYS` as fallback |
| W40 | Closing pass | 10 | merged | [#54](https://github.com/ahmedhisham1291/ig-skool/pull/54), [#56](https://github.com/ahmedhisham1291/ig-skool/pull/56) | No curriculum names in user-facing text, with a CI guard; the phone's attachments slot; caption list versions; no reuse of shown exam questions; year round trip proven; one staff client; this page and the test-environment guide |
| W41 | Lesson labs | - | merged | [#57](https://github.com/ahmedhisham1291/ig-skool/pull/57) | Interactive lesson labs bundled with the phone app and the panel |
| W42 | Lesson video renderer | - | merged | [#52](https://github.com/ahmedhisham1291/ig-skool/pull/52) | The lesson video renderer and the Year 8 Integers lesson videos |
| W43 | Narration timings and captions | - | merged | [#55](https://github.com/ahmedhisham1291/ig-skool/pull/55) | Narration timings and captions for the Year 8 Integers videos |
| W44 | Review fixes for Year 8 Integers | - | merged | [#58](https://github.com/ahmedhisham1291/ig-skool/pull/58), [#65](https://github.com/ahmedhisham1291/ig-skool/pull/65) | Review fixes for the four Integers lessons; originality review and name clean-up |
| W45 | Lesson packs carry their diagrams | - | merged | [#62](https://github.com/ahmedhisham1291/ig-skool/pull/62), [#68](https://github.com/ahmedhisham1291/ig-skool/pull/68) | Diagrams inside lesson packs; the Test environment workflow fixed (pnpm, CLI 3.5, free-plan templates) |
| W46 | Maths review of Year 8 Unit 1 | - | merged | [#71](https://github.com/ahmedhisham1291/ig-skool/pull/71) | Maths review of Unit 1 and an answer-key check in CI |
| W47 | Lesson texts on both apps | - | merged | [#72](https://github.com/ahmedhisham1291/ig-skool/pull/72) | Lesson texts render the same on the phone and the panel; the four Unit 1 labs fixed and tested |
| W48 | Publish lessons from the repository | - | merged | [#73](https://github.com/ahmedhisham1291/ig-skool/pull/73), [#75](https://github.com/ahmedhisham1291/ig-skool/pull/75) | `content-publish`, pack sync, the publishing tool and the "Publish lessons" workflow; narration handed over and kept privately |
| W49 | Caption tracks | - | merged | [#76](https://github.com/ahmedhisham1291/ig-skool/pull/76) | Caption tracks settle; pipeline videos keep captions in the picture and no English track |
| W50 | Lesson 1.4 question removed | - | merged | [#77](https://github.com/ahmedhisham1291/ig-skool/pull/77) | Question q25-always-mn removed from lesson 1.4 |
| W51 | Lesson hub | - | merged | [#78](https://github.com/ahmedhisham1291/ig-skool/pull/78) | The lesson page as a hub: overview, video, quiz, exam, lab and files |
| W52 | Files for everyone on a lesson | - | merged | [#84](https://github.com/ahmedhisham1291/ig-skool/pull/84) | A file or a link for everyone on a lesson, from its Files tab |
| W53 | App Store pack | - | merged | [#88](https://github.com/ahmedhisham1291/ig-skool/pull/88) | docs/store: listing, review notes, App Store checklist and screenshots |
| W54 | Production environment | - | merged | [#90](https://github.com/ahmedhisham1291/ig-skool/pull/90) | The "Production environment" workflow and docs/PRODUCTION_ENVIRONMENT.md; test and production apart |
| W55 | Publisher and legal pages | - | merged | [#89](https://github.com/ahmedhisham1291/ig-skool/pull/89) | Publisher details; privacy policy and terms in force without a lawyer's review (ADR 0059) |
| W56 | Video follows the voice | - | merged | [#95](https://github.com/ahmedhisham1291/ig-skool/pull/95) | Lesson video picture, steps and captions timed to the narration |
| W57 | Username legible over the video | - | merged | [#94](https://github.com/ahmedhisham1291/ig-skool/pull/94) | Username over the lesson video legible on light and dark frames |
| W58 | Username in the opposite colour | - | merged | [#96](https://github.com/ahmedhisham1291/ig-skool/pull/96) | Username drawn in the opposite colour of the picture |
| W59 | App fixes from GitHub | - | merged | [#98](https://github.com/ahmedhisham1291/ig-skool/pull/98) | "App update" and "App build" workflows; updates matched by fingerprint (ADR 0064) |
| W60 | Lesson video layout check | - | merged | [#97](https://github.com/ahmedhisham1291/ig-skool/pull/97) | A layout check and rules for lesson videos |
| W61 | Vercel previews off | - | merged | [#99](https://github.com/ahmedhisham1291/ig-skool/pull/99) | Vercel deploys `main` only |
| W62 | Username as a faint corner mark | - | merged | [#100](https://github.com/ahmedhisham1291/ig-skool/pull/100) | Username over the video as a faint grey mark in the corners |
| W63 | Content agent brief | - | merged | [#101](https://github.com/ahmedhisham1291/ig-skool/pull/101) | docs/CONTENT_AGENT_BRIEF.md for the agents that write lessons |
| W64 | Content brief follow-up | - | merged | [#102](https://github.com/ahmedhisham1291/ig-skool/pull/102) | The owner's content decisions written into the brief |
| W66a | Exam default 30 minutes | - | merged | [#103](https://github.com/ahmedhisham1291/ig-skool/pull/103) | Default exam time limit 30 minutes |
| W66b | Several courses in one year | - | merged | [#104](https://github.com/ahmedhisham1291/ig-skool/pull/104) | Several courses in one school year from content/ (ADR 0066) |
| W66c | End-of-unit tests | - | merged | [#107](https://github.com/ahmedhisham1291/ig-skool/pull/107), [#108](https://github.com/ahmedhisham1291/ig-skool/pull/108), [#110](https://github.com/ahmedhisham1291/ig-skool/pull/110) | End-of-unit tests: format, checks and publishing; section access, start-attempt and progress on the server; the phone and the panel (ADR 0067) |
| W66d | Year 8 Unit 1 test | - | merged | [#113](https://github.com/ahmedhisham1291/ig-skool/pull/113) | The Integers end-of-unit test |
| W67 | Exams total 30 marks | - | merged | [#105](https://github.com/ahmedhisham1291/ig-skool/pull/105) | Every lesson exam under content/ totals 30 marks, checked in CI |
| W68 | Project and app ids as variables | - | merged | [#106](https://github.com/ahmedhisham1291/ig-skool/pull/106) | App update and build read `EAS_PROJECT_ID` and `ASC_APP_ID` from a variable or a secret |
| W69 | Deploy test server; server before app | - | merged | [#109](https://github.com/ahmedhisham1291/ig-skool/pull/109), [#111](https://github.com/ahmedhisham1291/ig-skool/pull/111) | "Deploy test server" after each server merge; app updates and builds wait for their server (ADR 0068) |
| W69 (second use of the number) | Full screen way back | - | merged | [#112](https://github.com/ahmedhisham1291/ig-skool/pull/112) | Full-screen video always has a visible, reachable close (ADR 0069) |
| W70 | Flaky invite toast test | - | merged | [#114](https://github.com/ahmedhisham1291/ig-skool/pull/114) | The flaky invite toast assertion fixed |
| W71 | Brief: unit tests, second course | - | merged | [#115](https://github.com/ahmedhisham1291/ig-skool/pull/115) | Content brief for end-of-unit tests and a second course in one year |
| W72 | Full-screen close over dark frames | - | merged | [#119](https://github.com/ahmedhisham1291/ig-skool/pull/119) | Close button with a white ring; ADR on how fixes reach the phone |
| W77 | Year 8 lesson 8.2 | - | merged | [#123](https://github.com/ahmedhisham1291/ig-skool/pull/123) | Lesson 8.2 The circumference of a circle |
| W78 | Year 8 lesson 8.1 | - | merged | [#124](https://github.com/ahmedhisham1291/ig-skool/pull/124) | Lesson 8.1 Quadrilaterals and polygons |
| W79 | Year 8 lesson 8.4 | - | merged | [#122](https://github.com/ahmedhisham1291/ig-skool/pull/122) | Lesson 8.4 3D shapes: notes, 39 questions, lab, video script |
| W80 | Year 8 lesson 8.3 | - | merged | [#121](https://github.com/ahmedhisham1291/ig-skool/pull/121) | Lesson 8.3 The area of a circle |
| W81 | Unit test locked until lessons done | - | merged | [#125](https://github.com/ahmedhisham1291/ig-skool/pull/125) | A unit test opens only after every published lesson of the unit is completed (ADR 0070) |
| W82 | Year 8 lesson 2.1 | - | merged | [#130](https://github.com/ahmedhisham1291/ig-skool/pull/130) | Lesson 2.1 Constructing expressions |
| W87 | Year 8 lesson 5.6 | - | merged | [#128](https://github.com/ahmedhisham1291/ig-skool/pull/128) | Lesson 5.6 Constructions |
| W88 | Lesson 8.3 drawing fix | - | merged | [#129](https://github.com/ahmedhisham1291/ig-skool/pull/129) | Lesson 8.3 diameter through the centre; brief rule: every drawing mathematically true |
| W89 | Narration handed over again | - | merged | [#135](https://github.com/ahmedhisham1291/ig-skool/pull/135) | A recording handed over again replaces the kept one |
| W90 | In-app mini player | - | merged | [#141](https://github.com/ahmedhisham1291/ig-skool/pull/141) | The lesson video shrinks into an in-app window on the lesson page; the row of lesson parts stays pinned (ADR 0073) |
| W91 | Closing bracket before a unit | - | merged | [#139](https://github.com/ahmedhisham1291/ig-skool/pull/139) | Keep the closing bracket when a unit follows it |

Other merged pull requests: [#2](https://github.com/ahmedhisham1291/ig-skool/pull/2) project rules, [#16](https://github.com/ahmedhisham1291/ig-skool/pull/16) CI on every branch push, [#37](https://github.com/ahmedhisham1291/ig-skool/pull/37) status. Year 8 content, in its own numbering: [#47](https://github.com/ahmedhisham1291/ig-skool/pull/47) lesson 1.1 Factors, multiples and primes, [#48](https://github.com/ahmedhisham1291/ig-skool/pull/48) lesson 1.2 Multiplying and dividing integers, [#45](https://github.com/ahmedhisham1291/ig-skool/pull/45) lesson 1.3 Square roots and cube roots, [#46](https://github.com/ahmedhisham1291/ig-skool/pull/46) lesson 1.4 Indices, [#52](https://github.com/ahmedhisham1291/ig-skool/pull/52) the lesson video renderer and the Unit 1 videos, [#55](https://github.com/ahmedhisham1291/ig-skool/pull/55) narration timings and captions for those videos. Reviews and review logs: [#59](https://github.com/ahmedhisham1291/ig-skool/pull/59), [#60](https://github.com/ahmedhisham1291/ig-skool/pull/60), [#61](https://github.com/ahmedhisham1291/ig-skool/pull/61), [#64](https://github.com/ahmedhisham1291/ig-skool/pull/64), [#66](https://github.com/ahmedhisham1291/ig-skool/pull/66), [#67](https://github.com/ahmedhisham1291/ig-skool/pull/67) review fixes of 13 December; [#79](https://github.com/ahmedhisham1291/ig-skool/pull/79) to [#83](https://github.com/ahmedhisham1291/ig-skool/pull/83), [#85](https://github.com/ahmedhisham1291/ig-skool/pull/85) to [#87](https://github.com/ahmedhisham1291/ig-skool/pull/87) review fixes of 14 December; [#120](https://github.com/ahmedhisham1291/ig-skool/pull/120), [#126](https://github.com/ahmedhisham1291/ig-skool/pull/126), [#136](https://github.com/ahmedhisham1291/ig-skool/pull/136) review fixes of 14 December, night; [#63](https://github.com/ahmedhisham1291/ig-skool/pull/63), [#70](https://github.com/ahmedhisham1291/ig-skool/pull/70), [#92](https://github.com/ahmedhisham1291/ig-skool/pull/92), [#93](https://github.com/ahmedhisham1291/ig-skool/pull/93) review log (docs/REVIEW_LOG.md).

## Open

- Dependabot pull requests for the actions, the phone app, the web panel and the tooling are open and not merged; when two update the same group, the newer one holds what the older one has.
- The owner's decisions:
  - what Year 9 holds (the Year 9 course, a bridging course to Year 10, or both); it is data, so no code waits on it (several courses per year are supported since W66b, ADR 0066);
  - the legal pages are in force without a lawyer's review (owner's decision, W55, ADR 0059); the open legal questions are listed in docs/RELEASE.md, step 1. Still open: `[Country of law]` in the terms, and the approved guardian consent text. User-facing text names no exam board or syllabus since W40, and the name "IG Skool" is approved;
  - the store name: the listing recommends "IG Skool Maths" at launch (docs/store/listing.md); and the open items at the top of docs/store/app-store-checklist.md (seller name, web addresses, copyright, review contact phone, review account email, iPad support, section 9).

## Gaps and things a human must do

Everything a human must set up is in `docs/SETUP.md`. In short:

- Production: follow docs/PRODUCTION_ENVIRONMENT.md (paid Supabase project `ig-skool-production`, GitHub environment `production` with its secrets, the "Production environment" workflow, then Mux, lessons, the app build, Apple and Google sign-in and the review switch). The production server changes only when that workflow is run by hand. Its checklist "Before you invite real families" includes the session time box and inactivity timeout, which the workflow does not set.
- Accounts and keys for Resend (first: without it no parent can sign up by email), Cloudflare Turnstile, Mux, Sentry and Expo push; Twilio and WhatsApp are not used at launch (adults use an authenticator app; the store reviewer passes with the review switch). Turning WhatsApp on later needs the `feature.whatsapp_codes` row, which nothing creates and the panel cannot set: the statement is in docs/SETUP.md, step 2 of "Edge Function secrets of the second step".
- Kid sign-in at scale: IP forwarding is turned on by the production workflow; on the test project it was turned on by hand. `AUTH_FORWARDING_KEY` stays optional: without it the functions use the platform's `SUPABASE_SECRET_KEYS` (check it is listed in Edge Functions, Secrets).
- Publish the approved guardian consent text in the panel (Settings, Guardian consent) under a new version before the first family signs up; `consent_texts` keeps every version.
- Run the load test against a staging project only (`tooling/load-test/README.md`), and raise `weekly_report.batch_size` as families grow.
- The test environment: docs/TEST_ENVIRONMENT.md. Server code reaches it by itself ("Deploy test server", W69) and lessons by "Publish lessons" (Year 8, so give a test child Year 8). For app fixes without the Mac: `EXPO_TOKEN`, the variables `EAS_PROJECT_ID` and `ASC_APP_ID`, and one new test build (docs/APP_UPDATES.md).
- Store: docs/store/app-store-checklist.md and docs/RELEASE.md; the legal texts are published, only `[Country of law]` is left (docs/SETUP.md, "Legal pages"). Compare the store texts with the production panel before pasting.
- A walk through the kid flow on a real phone with the largest text and a screen reader before launch.
- Real-phone checks still owed: the player (docs/SETUP.md, W08), teacher mode and files (W17), push (W18), accessibility (W25), screenshot blocking and one device per kid (W04, step 4).
- docs/WORK_ITEMS.md ends at W40, while CLAUDE.md tells every agent to read its work item there; W41 and later have no entry (and W69 was used twice).
- Review findings waiting for the owner are in docs/REVIEW_LOG.md, "Needs the owner".
