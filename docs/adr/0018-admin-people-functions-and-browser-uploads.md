# 0018 Admin people pages through SQL functions; video sent from the browser to Mux

- Status: accepted
- Date: 2026-12-08
- Work items: W19, W07 (web)

## Context

Admins need emails, last sign-in and second-step types of users, which live in the `auth` schema that no client reads, and they deactivate users, which is not a column a client may write. The Edge Function list is fixed. The web panel has no browser Supabase client (ADR 0009), and lesson videos are large.

## Decision

- Admin reads and the deactivation run in security-definer SQL functions: `admin_people`, `admin_set_deactivated`, `admin_usage_summary`, `admin_section_usage`. Each calls `require_admin()` (`is_admin()` and `strong_session()`) first and refuses everyone else with 42501. Deactivation is rate limited, signs the user out everywhere with `revoke_sessions()` and writes `audit_log`; an admin cannot deactivate themselves.
- Actions that need the Auth admin API use the existing functions: `update-kid` now also lets an admin set a kid's password (and nothing else), `invite-teacher` re-sends the invite of a user who never signed in (Supabase Auth does this for an unconfirmed user), `reset-two-step` as before.
- Settings an admin edits are `app_settings` keys: `exam.default_time_limit_s`, `exam.default_max_attempts` (private) and `consent.guardian` `{ version, text }` (public, for the phone app). A trigger checks their shapes and refuses changed consent words without a new version; another writes every change to `audit_log`. `set_exam_defaults()` reads the exam defaults.
- The lesson editor asks `mux-upload-url` for a direct upload URL in a server action and the browser PUTs the file to Mux in one request with progress (XMLHttpRequest). The CSP allows `https://*.mux.com` in `connect-src` and `media-src` and `https://image.mux.com` in `img-src`, nothing else. Caption files (1 MB at most) go through a server action to the private bucket.
- The preview plays the signed HLS stream with the browser's own HLS support (Safari, Chrome and Edge 142+). Other browsers are told so; no player library is added.

## Options considered

- A new Edge Function for people: not in the fixed list, and SQL can join `auth.users` directly.
- Chunked, resumable uploads (UpChunk): better for flaky connections, but a new dependency; a single PUT is enough for lesson videos on a school connection and can be revisited.
- hls.js or Mux Player for the preview: works everywhere, but adds a large dependency and workers to the CSP for an editor-only preview.

## Consequences

Search in `admin_people` scans `profiles` joined with `auth.users`; fine for thousands of users, an index on lower(display_name) would be next. Audit log date filters are UTC days. An editor using Firefox cannot preview the video in the panel.
