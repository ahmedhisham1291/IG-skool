# 0014 Attachments: two-step upload and the rules in SQL for any caller

- Status: accepted
- Date: 2026-12-07
- Work item: W16

## Context

Teachers attach PDFs, images and links to lessons for a class or one kid. Files sit in a private bucket and must be checked on the server for type and size. Kids and parents must read only what is addressed to them. The same rules are needed by the table policies (screens list rows directly) and by `attachment-url`, which runs with the service role.

## Decision

- The rules are three SQL functions, `attachment_may_add`, `attachment_may_read` and `attachment_may_remove`, that take the user id. Only the service role may call them. The policies call them through `can_*_attachment()` wrappers that pass `auth.uid()`, so a signed-in user cannot ask about anyone else.
- A file is added in two steps: `upload` returns a signed upload link for `<lesson>/<caller>/<random>.<ext>` after the scope check; `add_file` checks the stored file (size, stored type, first bytes) and only then writes the row. A file that fails is deleted. The bucket's own size and type limits apply as well.
- Clients may insert and delete link rows only, and only a link's columns. File rows are written and removed by `attachment-url`, which deletes the file with the row.
- Nobody reaches the bucket with their own session (a restrictive storage policy); reads are 5-minute signed links from `open`.
- 50 attachments per author in any 24 hours, enforced by a trigger, so links added directly count too.

## Options considered

- Insert the row first and upload after: a row could point at a missing or wrong file, and the notification would go out before the file exists.
- Storage policies for teachers on the bucket: the type would rest on the client's declared content type, and paths would have to repeat the rules.
- Rules written with `auth.uid()` only and a user-scoped client in the function: the shared guard and every other function use the service role; one pattern is easier to review.

## Consequences

Removing a lesson, class or kid deletes the rows by cascade but leaves their files in the bucket, unreachable; a clean-up job would close this. Uploaded files that are never added are also left behind. Revisit if storage costs matter or a clean-up job exists.
