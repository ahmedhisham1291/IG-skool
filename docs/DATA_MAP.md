# Data map

What personal data IG-Skool stores, where, why, for how long, and who can read it. Written for the
W20 security pass; keep it current when a table, a bucket or an outside service changes. The
access rules themselves are in the migrations (RLS) and the functions; this page says what they
protect. "Admin" always means an admin on a strong (two-step) session.

The users are children aged about 11 to 18 (Year 7 to Year 12) and their parents. A kid's personal data is a **username,
a first name and a school year**; everything else about a kid is learning data tied to an id.

## People and accounts

| Data | Where | Why | Kept | Who reads it |
| --- | --- | --- | --- | --- |
| Adult email, password hash, email confirmation | `auth.users` (Supabase Auth) | Sign-in, codes, weekly report | Until the account is deleted | Auth; admins through `admin_people()` (email only); never clients |
| Kid internal address `kid-<32 random hex>@kids.igskool.invalid` (random since W29; no password: a trigger keeps it empty) | `auth.users` | Kid sign-in (Auth needs an address to make a session) | Until the kid is deleted | Nobody sees it; `admin_people()` hides it |
| Apple or Google identity (provider id, email, name the provider sends) | `auth.identities` | Sign-in with Apple or Google | Until the account is deleted | Auth only |
| WhatsApp number of an adult (verified, and one being set up) | `public.whatsapp_steps` (W28) | Second step | Verified: until removed, changed, reset by an admin or the account is deleted (cascade, also through `delete-family`). Pending: 10 minutes, cleared by the daily `prune_second_steps()` | Functions only (service role); shown only to its owner, masked (`+20 ••• ••• 4821`); sent to Twilio Verify |
| Authenticator secret (AES-256-GCM under `SECOND_STEP_KEY`, bound to the user id) and the last step used | `public.totp_steps` (W28) | Second step | As above | Functions only (service role); the plain key is shown once at set-up |
| Sessions that passed the second step: session id, method, time | `public.verified_sessions` (W28) | `strong_session()` for adults | Deleted by sign-out everywhere, `revoke_sessions()`, a lock, an admin reset, the account's deletion, and daily once the Auth session is gone | Functions and `strong_session()` only |
| Sessions: IP address, user agent, times | `auth.sessions`, `auth.refresh_tokens` | Staying signed in, signing out other devices | Until sign-out, revocation or deletion | Auth; `revoke_sessions()` deletes them |
| Auth's own audit trail: email, IP, action | `auth.audit_log_entries` | Supabase Auth security log | 90 days (daily `prune_old_rows()`); removed at once for a deleted kid or family (`purge_auth_audit()`) | Database owner only |
| Role, display name (staff: full name; parents: only one an admin entered in the invitation or Apple or Google shared; kids: first name), username, parent link, deactivation | `public.profiles` | Who is who, family links | Until deleted | Self; parent of a kid; teacher of a kid in a class; admin |
| Guardian consent: parent, kid, text version, time, and whether the parent accepted it or which administrator recorded it (adr 0130) | `public.consents` | Proof that a parent accepted before a kid account existed | Deleted with the parent; with the kid the link is cleared and the record kept for the parent | The parent; admin |
| Kid's registered device: SHA-256 of the app's random install id, session id | `public.kid_sessions` | One signed-in device per kid | Until the kid is deleted | The kid, the parent, admin (the hash is useless to them) |
| Parent's one session: session id, app or web, SHA-256 of the app's random install id and of the browser's random id | `public.parent_sessions` | One live session per parent, and the notice of a new device (docs/adr/0132) | Until the account is deleted | The functions only |
| Kid sign-in codes: keyed HMAC of the code, times | `public.device_codes` | Every kid sign-in | Unused ones go when a new code is made; every row a day after it expires (daily `prune_old_rows()`), or with the kid or family | Functions only (service role) |
| Email codes: keyed hashes of the address and of the code, wrong tries, times | `public.email_codes` | Sign-up, "Forgot password?", the lock after 3 wrong codes (docs/adr/0136); addresses without an account too | 2 days after the last use, removed when the next code is asked for | Functions only (service role) |
| Rate-limit and lock counters, keyed by user id, kid id, a SHA-256 of the device id, a keyed hash of the WhatsApp number, or the client's IP address and its network (IPv6 /48, IPv4 /24; `kid-sign-in/logic.ts`, `_shared/second_step.ts`) | `public.rate_limits` | Rate limits, sign-in locks | Pruned after 2 days (`housekeeping_if_due()`, every 10 minutes) | Functions and Auth hooks only |
| Web panel sessions: session id, user id, last activity | `public.panel_sessions` | The panel's 30-minute idle sign-out (docs/adr/0049) | Until the Auth session ends (cascade) or the account is deleted | Written only by `panel_access()`; no client reads it |

## Learning

| Data | Where | Why | Kept | Who reads it |
| --- | --- | --- | --- | --- |
| Attempts, answers, marks, feedback | `attempts`, `attempt_answers` | Grades, reviews | Until the kid is deleted | The kid, the parent, the kid's teachers, admin; written by functions only |
| Practice of missed questions (right or wrong, and when) | `practice_answers` | Master My Mistakes | Until the kid is deleted | Functions only; the kid, the parent, the kid's teachers and admin read how many are open |
| Hints read on a quiz question (which question, and when) | `question_help` | A question that needed a hint waits in Master My Mistakes | Until the kid is deleted; a hint of practice until the next answer | Functions only |
| Lab progress (which questions of a lab are finished, and when) | `lab_progress` | The lab goes on where it stopped; 10 points once it is finished | Until the kid is deleted | The kid, the parent, the kid's teachers, admin; written by `save_lab_progress()` only |
| Saved lessons (which, and when) | `saved_lessons` | The kid's list to come back to | Until the kid removes one or is deleted | The kid only |
| Weekly goal (a number of lessons), study reminder (days and a time), a school exam (its date and book) | `study_plans` | The goal and the exam on the kid's home; the reminder on the kid's phone | Until the kid is deleted | The kid, the parent, the kid's teachers, admin |
| Points (what earned them, and when) | `point_events` | The points on the kid's home | Until the kid is deleted | The kid, the parent, admin, as a sum; written by triggers only |
| A promised gift: a few words of the parent, points or days in a row, when it was reached and given | `gifts` | The goal the points are for | Until the parent takes it back or the kid is deleted | The kid, the parent, admin |
| Daily challenge (which five questions, right or wrong, and when) | `daily_questions` | The daily challenge; which question comes next | Until the kid is deleted | Functions only; the kid reads today's count |
| Placement test (one question of each chapter, right or wrong, and when) | `placement_questions` | Where to begin | Until the next test, or the kid is deleted | Functions only; the kid reads the chapters and what came out |
| Video progress, completion | `lesson_progress` | Completion rule, "continue" | Until the kid is deleted | Same as above |
| The kid's last lesson list on the phone: titles, grades, progress (adr 0153) | A file in the app's cache directory on that phone, in no backup | The app opens with it | Sign-out, or when the system clears the cache; not shown after 14 days | The kid on that phone |
| Class membership | `class_members` | Teachers see their own classes' kids | Until the kid or class is deleted | The kid, the parent, the class teacher, admin |
| Files and links a teacher adds for one kid or a class | `attachments`, bucket `attachments` | Material for a kid | File removed within about 10 minutes of its row (storage-cleanup); with the kid, class, lesson or family | Per the attachment scope rules (`attachment_may_read()`); files only through 10-minute signed links |

Content (lessons, questions, keys, videos, captions, question images) holds no personal data.
Answer keys and solutions are in `question_keys`, readable by editors and admins only.

## Notifications

| Data | Where | Why | Kept | Who reads it |
| --- | --- | --- | --- | --- |
| Inbox rows: title and body (a parent's can name the kid's first name), ids | `notifications` | In-app inbox | 180 days (`retention.notifications_days`, daily `prune_old_rows()`), or until the user, or the kid the row names (`kid_id`, read from `data`), is deleted | The user |
| Expo push tokens, platform | `push_tokens` | Push messages | Until sign-out on that phone, a dead token, or deletion | The user; send-notification |
| Push tickets (user id, ticket id, push token) | `push_tickets` | Receipts and dead-token clean-up | 2 days (`retention.push_tickets_days`) | Functions only |
| Notification events (kind, entity id) | `notification_events` | Fan-out of events | 90 days after processing (`retention.notification_events_days`) | Functions only |
| Weekly report record (parent, week, kid count) | `weekly_reports` | One report a week | Until the parent is deleted | Functions only |
| Preferences | `notification_prefs` | Push and email choices | Until deleted | The user |

## Payments (docs/adr/0085; nothing is charged while `free_period` is on)

| Data | Where | Why | Kept | Who reads it |
| --- | --- | --- | --- | --- |
| Free weeks a family used before they were cancelled on 26 December 2026 (0 to 3) | `family_billing` | Old record; nothing writes it any more (adr 0127) | Until the parent is deleted (cascade) | The parent, admin |
| A kid's access: kind (trial, pro, grant), dates | `entitlements` | Who may open content once `free_period` is off | Until the kid is deleted (cascade) | The kid, the parent, admin; written by functions only |
| The family's subscription: plan, status, provider and its reference, dates | `subscriptions` | Paid places | Until the parent is deleted (cascade) | The parent, admin; written by functions only |
| Payment intents: parent, plan, provider, amount, times | `billing_intents` | Binding a purchase to the family | Until the parent is deleted (cascade) | Functions only (service role) |
| Payments: parent, plan, provider transaction reference, amount, currency, times | `billing_payments` | The family's payment record | Until the parent is deleted (cascade) | The parent, admin; written by functions only |
| Provider events seen: provider, event id, kind, time (no person) | `billing_events` | A webhook is applied once | No retention yet | Functions only (service role) |
| Keyed hashes of a deleted parent's sign-in identities, with the free weeks used | `trial_memory` | Old record; nothing writes it or uses it any more (adr 0127) | 12 months after the deletion: the daily `prune_old_rows()` removes an expired row | Functions only (service role) |

## Audit log

`public.audit_log` keeps privileged actions (who, what, which id, when) for accountability. Its
`data` holds ids, counts, versions and field names only: never names, emails, numbers, codes or
passwords (tests: `supabase/tests/130_security_pass.test.sql`, `e2e/abuse.e2e.ts`). It has no
foreign keys, so the history survives account deletion: after a family is deleted, its entries
name ids that no longer lead to any person. Readable by admins only. The daily `prune_old_rows()`
job deletes entries older than `retention.audit_log_days` (default 730 days, never under 365;
migration `20261213110200_retention_and_weekly.sql`, docs/OPERATIONS.md "Retention").

## Account deletion

`delete-kid` and `delete-family` (in the app) delete the auth users. Every row that names the kid
or the parent cascades away: profile, consents, sessions, device codes, attempts, answers,
progress, class membership, attachments, notifications (the kid's own, and those in a parent's
inbox that name the kid: `notifications.kid_id`), push tokens and tickets, preferences,
weekly reports, Auth identities, factors and sessions. The functions then remove the users'
entries from Auth's audit trail, and the files of the kid's attachments are removed by
storage-cleanup within about 10 minutes. What is kept: `audit_log` entries with ids only (above),
and rate-limit windows for at most 2 days. The CI test `abuse: delete-family leaves no row...`
checks every uuid column of every table in `public` and `auth` after a deletion.

Backups of the hosted database keep deleted data until they expire (Supabase: 7 days on Pro,
longer with point-in-time recovery). The privacy policy must say so.

## Outside services (processors)

| Service | What it receives | Why | Owner to check |
| --- | --- | --- | --- |
| Supabase (database, Auth, Storage, functions) | Everything above | Hosting | Region, DPA |
| Twilio Verify | Adult WhatsApp numbers, the codes | Sending second-step codes | Data retention settings, DPA |
| Resend | Adult emails, weekly report text (kids' first names and grades) | Email | Retention of sent messages, DPA |
| Expo push service, Apple, Google | Push tokens, notification titles and bodies; Expo also a random installation id of `expo-notifications` when a phone registers | Push | Keep bodies free of anything more than a first name |
| Mux | Videos (no personal data); viewers' IP addresses through playback | Video | Mux Data is not used; no viewer ids are sent |
| Cloudflare Turnstile | Browser and device signals of people signing in | Bot protection | DPA |
| Sentry (W21, when `SENTRY_DSN` is set) | Error events; from the phone only while an adult is signed in (W174, adr 0105) | Monitoring | Scrub user data; no replays; DPA before production |
| Expo Observe (EAS; **off since W174**, only in a build made with `APP_OBSERVE=on`, and then only while an adult is signed in since #298, `apps/mobile/src/lib/observe.ts`, adr 0105) | Native crash reports, start-up and screen times, an installation id; no network traces, routes or ids of ours | Crash and performance monitoring | DPA (Expo); privacy answers in docs/store/app-store-checklist.md, section 4 |
| EAS Update and EAS Build (Expo) | The app's code; the phone's request for updates (IP address, a random installation id `EAS-Client-ID`, app and runtime version, a failed update's id and launch error) | Building the app and sending app updates | DPA (Expo) |
| Vercel (hosts the web panel) | Requests to the panel: IP address, staff sessions in cookies, pages | Hosting the web panel | Region, DPA, log retention |
| Apple and Google sign-in | The parent's choice to sign in with them; they return an id, the email and the name | Sign-in | Their own terms; nothing is sent beyond the sign-in itself |

No analytics or advertising SDKs are used, in line with the rules for children's apps.
