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

Other merged pull requests: [#2](https://github.com/ahmedhisham1291/ig-skool/pull/2) project rules, [#16](https://github.com/ahmedhisham1291/ig-skool/pull/16) CI on every branch push.

## Open

- [#5](https://github.com/ahmedhisham1291/ig-skool/pull/5) Dependabot update of the actions group: not merged.

## Gaps and things a human must do

Everything a human must set up is in `docs/SETUP.md`. In short:

- Create the Supabase project, link it, apply the migrations and set the function secrets; run `pnpm functions:sync` before deploying the functions (docs/SETUP.md, "Deploying the Edge Functions").
- Accounts and keys for Mux, Resend, Twilio Verify with an approved WhatsApp sender, Cloudflare Turnstile, Sentry and Expo; each feature stays off until its variables are set.
- Store listings, signing and the release steps in `docs/RELEASE.md`; the legal texts filled in by the owner.
- A walk through the kid flow on a real phone with the largest text and a screen reader before launch.
