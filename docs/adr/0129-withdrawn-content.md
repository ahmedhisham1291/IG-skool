# 0129 Content withdrawn by a marker in its own file

- Status: accepted
- Date: 2026-12-26
- Work item: W320
- Extends: 0057 and 0074 (hiding by hand), 0067 and 0112 (chapter exams), 0121 (production follows test)

## Context

The two learner's books are the only source of the lessons, and a review finds lessons, recap items
and chapter exams that neither book holds. The only way to take one out was to set it to draft by
hand in the panel of each project. Deleting its folder changes nothing on a server, and the next
change of its pack published it again (0057). Production must follow test with nobody's hand.

## Decision

- **The marker.** `withdrawn: { reason, date }` in `lesson` of a `pack.json` (a lesson or a recap
  item) or at the top of a `unit-test.json` (`withdrawnSchema`, `packages/shared`). The reason has at
  most 300 characters and names the page that decides it; the date is the day it was decided.
- **Marking a file, not a list.** The marker sits in the file it is about, so it is reviewed, moved
  and removed with it. A whole chapter needs no marker of its own: a chapter with no live lesson is
  not shown (0118), so its lessons and its `unit-test.json` are marked.
- **The run.** Before anything is imported, the publishing tool sends `withdraw` for each marked
  lesson whose marker the project does not hold yet, and nothing else for it: no import, no video.
  A marked file the project never had is not put on it. The run log has the reason and the date
  (`publish.withdrawn ...`).
- **The server.** `withdraw_content_lesson()` and `withdraw_unit_test()` set the draft state, the
  reason and the date (`withdrawn_reason`, `withdrawn_on` on `lessons` and `assessments`) and write
  `audit_log`, in one transaction. A repeated call changes and logs nothing. A check constraint
  keeps withdrawn content a draft for every caller; a trigger lets no signed-in user write the
  marker, and answers a publish from the panel with IG004, which the panel explains.
- **Coming back.** An import of the file without the marker ends the withdrawal, and the normal
  rules publish it. Withdrawing clears the published hashes, so this also holds for a lesson
  somebody had hidden by hand first: both projects end the same.
- **Nothing is deleted.** The row, its questions, video, attempts, grades and progress stay, and are
  shown again if the item comes back.
- **What people see.** The item is a draft, so every rule for drafts applies: a kid and a parent see
  no lesson, no row of progress, no attempts at it, and it is in no count. Notifications that lead
  to it are left out of the list and its number. The time a kid spent on it stays in their time.
  Staff see "Withdrawn" and the reason, read only. The panel's counts and its list of missed
  questions leave it out.
- **Nobody is held back.** The lock of a chapter exam counts live lessons only, so a withdrawn one
  never keeps it shut. `publish_unit_test()` does not wait for a withdrawn lesson, and
  `section_is_free()` does not ask it.
- **Nothing may lead to it.** CI fails when a recap that stays covers it, a chapter exam that stays
  uses its questions, or a file of another lesson names its folder
  (`tooling/content-check/withdrawn.mjs`). The function refuses such an exam too.

- **Whole items here, single questions in `removed.json`.** `tooling/lesson-map/removed.json` (W270)
  names the questions of the lesson map that left their packs, with the page that decides. A
  withdrawn item keeps all its questions in its pack, so it needs no line there, and the lesson map
  test holds as it is. The two stay apart because a question that left its pack is gone from the
  content, while a withdrawn item must be told to the servers and may come back.

## Options considered

- `status = 'withdrawn'`: a new value of `lesson_status` would need every rule that asks for
  `draft` or `published` to learn it. A draft with a reason needs none.
- The marker in `lesson-map.json` or `books.json`: far from the lesson, a file every builder edits.
- Binding the marker to the pack hash (an import of the marked pack): a withdrawn pack would still
  need its pictures, schema and database rules to pass before kids stop seeing it.
- Taking an exam off by deleting `unit-test.json`: the server cannot tell a deleted file from one
  that was not chosen in this run, and nobody would see a reason.

## Consequences

- Hiding by hand stays for an urgent fault. It is per project and the next change of the pack ends
  it, so it is not used for content that is not in the books.
- Deleting or renaming a marked folder leaves the item withdrawn on the server for good. Keep the
  folder while the decision may change.
- A chapter exam loses its withdrawn questions when its file is changed, in the same pull request.
  Kids who took it keep their result.
