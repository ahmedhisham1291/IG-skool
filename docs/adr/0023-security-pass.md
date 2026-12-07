# 0023 Security pass: live sessions, files removed with their rows, quiz and exam apart

- Status: accepted
- Date: 2026-12-07
- Work item: W20

## Context

The security pass (docs/SECURITY_REVIEW.md) found four design gaps that later readers will ask
about: access tokens kept working for up to an hour after their session was signed out or
revoked; files in the buckets were never deleted; a question could be in a quiz and an exam, so
the quiz gave the exam's answer away; and nothing checked app integrity on the phone.

## Decision

- **A session must be live.** `strong_session()` and the functions' shared guard also require the
  token's `session_id` to exist in `auth.sessions` (not signed out, revoked or past its time
  box). Sign-out, a password change, an admin deactivation, `revoke_sessions()` and a kid's new
  device take effect at once instead of at token expiry. Cost: one indexed lookup per request.
- **Files go with their rows.** Triggers queue the file of a deleted attachment, a replaced or
  deleted question image and a removed caption track (cascades included) in `storage_deletions`.
  `storage-cleanup`, called by pg_cron through `housekeeping_if_due()` only when there is work,
  removes queued files and files older than a day that no row uses (uploads never attached),
  through the Storage API, which is the only supported way to delete them. The same schedule
  prunes old rate-limit windows and Auth audit entries older than 90 days.
- **A question is in quizzes or in exams, never both**, enforced by a trigger and by the lesson
  pack schema.
- **App attestation is not wired yet.** Expo documents `@expo/app-integrity` (App Attest and Play
  Integrity) under SDK 58 without a stability statement, and it is only useful with server-side
  verification that needs an Apple App Attest set-up and a Google Cloud project for Play
  Integrity, which only the owner can create. The phone app shows a warning on rooted and
  jailbroken phones (expo-device, a heuristic) and validates every incoming link.

## Options considered

- Short access tokens (5 minutes) instead of the liveness check: more refresh traffic, still a
  window, and refresh tokens of kids' phones would churn.
- Deleting files from SQL: Supabase blocks direct deletes from `storage.objects`; the Storage API
  keeps the object store and the table in step.
- Hiding solutions of quiz questions that are also in an exam: the quiz's unlimited tries would
  still reveal multiple-choice answers through right/wrong feedback.

## Consequences

- Every request pays one primary-key lookup in `auth.sessions`.
- A deleted file disappears within about 10 minutes; a never-attached upload after a day.
- Editors must write separate questions for a quiz and its exam; the panel refuses a mix.
- Revisit attestation when Expo marks the module stable and the owner has the store accounts.
