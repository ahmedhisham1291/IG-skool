# 0017 Teacher pages answer "not found" for anything not theirs; files go from the browser to a signed upload link

- Status: accepted
- Date: 2026-12-07
- Work item: W15, W16 (web)

## Context

The teacher's pages take class, kid and attempt ids from the address. RLS and the progress functions already refuse other classes, but a page that says "forbidden" for one id and "not found" for another tells a teacher which ids exist. Attachment files are up to 20 MB, the panel holds no session in the browser (0009), and server actions take 3 MB at most.

## Decision

- Every teacher page reads the class first with the teacher's session and an explicit `teacher_id` filter, then checks that the kid is a member and that an attempt belongs to that kid. Anything that fails, including a 42501 from the progress functions, is the same "not found". The CSV export and the attachment open route use the same reads, so they have the same guard; the CSV neutralises cells that a spreadsheet would run as formulas.
- Admins find kids with `admin_find_kids` (security definer, admins with a strong session only): by username prefix, or by the parent's exact email, which lives in `auth.users` and is never returned. Triggers check that a class is taught by a teacher and that members are kids, and write every class and membership change to `audit_log`.
- A file goes in three steps: a server action asks `attachment-url` for an upload link, the browser sends the file straight to that signed Storage link (the CSP already allows the Supabase origin), then a server action calls `add_file`, which checks the stored bytes. The upload token is good for one path only and is not a session.

## Options considered

- Files through a server action: no token in the browser, but a 21 MB body limit for every action and the file twice through the panel.
- "Forbidden" for other classes: clearer for a confused teacher, but it confirms that an id exists.

## Consequences

The upload link's host is the `SUPABASE_URL` the function sees; on hosted Supabase that is the public project URL. Admins have no attachments page on the web yet; the feature's screen and actions take any class an admin may read, so W19 can add a route.
