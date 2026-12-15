# 0094 Request bodies are read with a byte cap; a file Storage refuses goes to the back of the line

- Status: accepted
- Date: 2026-12-15
- Work item: the standing review, 15 December night (carried-over item 3)

## Context

Every function read its request body with `req.arrayBuffer()` after checking only the declared `content-length`. A chunked request (no declared length) or one whose length is not a number (`Number('abc')` is NaN, and every comparison with NaN is false) was read into memory whole. The Mux and web payment webhooks do this before their signature check, so anyone could send it.

`storage-cleanup` stopped its whole run when Storage refused one group of files, and `storage_cleanup_batch()` hands out the oldest files first: a file Storage refused every time would be handed out first by every later run and stop every later removal, so the files of deleted families would stay in storage.

## Decision

- One reader, `_shared/body.ts` (`readBodyBytes`, `readBodyText`), used by `readJson` (every function frame) and by both webhooks. A declared length that is not a whole number is refused (`bad_request`) before anything is read; a declared length over the cap is refused as before; the stream is then read with the cap and cancelled as soon as it is passed, with the same `bad_request` "The body is too large." answer.
- `storage-cleanup` removes each bucket's group on its own. A refused group is logged (`storage-cleanup.remove_failed`, with the error's class, its step and the bucket, never its message), counted in the answer's new `failed`, and handed to `storage_cleanup_failed()`, which keeps (or makes) its queue row with `failed_at` set. The other groups and the later batches of the run go on. A queued deletion is never lost: a refused file stays queued.
- `storage_cleanup_batch()` lists files that never failed first, then the failed ones, the oldest failure first (`failed_at` is taken with `clock_timestamp()`, so failures in one run take turns too). A run tries each file at most once: a later batch that hands back a file the run already tried leaves it out, and a batch with nothing new ends the run (`more` is true while files still wait). `failed` counts each refused file once per run.
- `storage_cleanup_failed()` skips a name longer than a queue row may hold (400 characters; an editor's caption upload can have one) instead of failing: that file keeps its place in line and costs one slot of a batch per run.

## Consequences

A body is never held in memory beyond its function's cap plus one chunk. A file Storage keeps refusing is tried once per run, whatever the number of files waiting, with one `remove_failed` line per refused group; and keeps `housekeeping_if_due()` calling `storage-cleanup` every 10 minutes while its row waits, as any queued file does. An orphaned upload that failed once now has a queue row; it is dropped as before once the file is gone or in use again.
