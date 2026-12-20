# 0095 A new install on an iPhone starts signed out, and saved exam answers have an index

- Status: accepted
- Date: 2026-12-15
- Work item: review of 15 December night (phone: data kept after a reinstall)

## Context

The phone app keeps the Auth session, the exam outbox (docs/adr/0031, 0054), the answers of an open exam and unsent video progress (docs/adr/0071) in the keychain through `src/lib/secureStorage.ts`. The iOS keychain keeps an app's entries after the app is deleted. Nothing marked a first run, the session id stayed the same (so its `verified_sessions` row still counted) and sessions have no time limit yet. On a shared family iPad a parent could delete the app without signing out, and a child who installed it again was inside the parent's account, past the second step. The exam and progress entries came back the same way.

The saved answers of an exam (`exam-answers.<attempt id>`) were removed only by the exam screen after its own delivery. A submission delivered later by the outbox, dropped as final, or never made left them in the keychain for good, and with no index nothing could find them again.

## Decision

- **A first-run check on iOS only.** `src/lib/firstRun.ts` puts the keychain store behind one check that every operation waits for, so it ends before supabase-js reads the session. The marker is a file, `igskool.installed`, in the app's document directory. When the marker is absent, the check first writes it and reads it back, and only when the read-back answers that it is there does it remove the session keys (the session, the PKCE verifier and supabase-js's user copy), the exam outbox and its index, the saved exam answers and their index, and the video progress of the kept session's user. A marker that cannot be read, cannot be written, or does not read back removes nothing: the native module may answer "absent" for a file it cannot read, and its `create()` may return without creating the file, and a check that removed first would then sign everyone out at every start. A kid signed out by mistake needs a new code from a parent. A removal that fails after the marker exists is logged and not tried again: the worst case is one install that keeps its old entries, as before this record.
- **Android is left as it is.** Android deletes an app's keystore entries with the app and its backup is off, so no Android phone is signed out by this change.
- **Kept on purpose:** the device id (`igskool.device_id`, a random id of the hardware, nothing personal), the rooted-device warning flag and the push offer record (`push.offer`, a day and a count). They are about the phone, not a person.
- **The marker's place.** The document directory is deleted with the app. It is included in iCloud and computer backups and in a transfer to a new phone, but keychain entries saved `THIS_DEVICE_ONLY` are not moved to another phone, so a restored new phone has the marker and nothing to remove, and signs in again as before. A phone restored onto itself gets both back, which is the state it was in. An offloaded app keeps its documents and its keychain, so its session stays, as the person expects.
- **One place for the keychain layout.** `src/lib/keptKeys.ts` names every key family the features write and reads the two indexes; the features build their keys from it, because `src/lib` cannot import a feature.
- **Saved exam answers have an index** (`exam-answers.index`: attempt id, the time its answers were first kept by the phone's clock, and the attempt's deadline by the server's). They are forgotten together with the queued submission whenever it leaves the queue for good (delivered, `conflict`, or dropped as final). Each time the kid area opens or comes to the front, with the outbox, it prunes the answers of attempts whose deadline and first save are both more than 7 days past. An attempt is open for its time limit (at most 4 hours) and the grace. Because the deadline comes from the server, a phone clock that was wrong when the exam started and is corrected while it is open cannot prune it. The index is read entry by entry (a damaged entry is dropped, the others stay) and holds at most 50 attempts: a full index lets its oldest attempt go with its answers. The answers are still written on every change and the submission is still queued before it is sent.

## Options considered

- A flag in the keychain itself: it survives the delete, which is the problem.
- The cache directory: the system may empty it under low storage, which would sign people out at random.
- Asking the server which attempts are open before pruning: an extra call, and on a shared phone it would prune a sibling's open exam.
- An index for video progress: its entries are only ever read and sent while the same kid is signed in, so progress of another kid left on the phone reaches no one; the first-run check removes the signed-in user's.

## Consequences

Every iPhone that already has the app is signed out once by this update: it has a keychain session and no marker, exactly like a reinstall. Its queued exams and unsent video progress are removed with it. A kid whose phone could not read the marker stays signed in, and the check runs again at the next start. Video progress of a kid who was not the one signed in at the time stays in the keychain of a reinstalled iPhone until that kid signs in there again.

## Addendum, 20 December 2026: the open books and chapters are named here too (D-26)

The Learn page and the parent's page of a kid remember which books and chapters are open on the
device (docs/adr/0112). Those entries (`learn-open-<kid id>` and `learn-open-parent-<kid id>`) were
written to the keychain outside `keptKeys`, with no index, so a reinstalled iPhone kept them for
good. They stay in the keychain and are now named in `keptKeys` with an index,
`learn-open.index` (at most 50 owners; an owner pushed out loses its entry), that the first-run
check reads; the signed-in user's own entry is also found through the kept session.

- Why not plain storage: the phone app has none. Its other per-device state (the device id, the
  rooted-device warning, the push offer) is in the same store, and plain storage would mean new
  file code for one small list on iOS, Android and the web gallery. The entries hold no secret
  (chapter ids and subject ids), but one store with one registry keeps the rule written once.
- The index is written before the entry, and all writes of the store run one after another. An
  entry kept by an earlier version without an index is named in it the first time it is read.
- A book is keyed by its subject's id and its place among the subject's books (`bookNumber` of
  @ig-skool/shared, from the unit's position, docs/adr/0108), never by its title, so any title
  stays open. A book key of an earlier version held the title: it is dropped once, and that book
  shows closed one time; open chapters are kept.
- A tap made before the kept state is read is applied to it once it is, instead of replacing it.
