# 0137 Kids and parents see complete lessons only

- Status: accepted
- Date: 2026-12-27
- Work item: W353
- Replaces: what kids and parents see by 0117 (every lesson shown, the empty ones as coming soon)

## Context

Kids saw 248 published lessons on production, of which 18 had a video, notes, a quiz and a lab. The
owner, 27 Dec 2026: "The app now is confusing to kids, please hide any not completed lesson. After
the lesson has video, quiz, notes, lab, then make it appear to kids."

## Decision

- **The rule, once, in SQL.** `lesson_missing_parts(lesson)` lists what a lesson still needs: a ready
  video with a length, notes that are not blank, a published quiz with a question, a lab. A recap item
  (`lessons.kind = 'recap'`, a real column, not the title) needs no quiz. `lesson_is_complete()` adds
  published and not withdrawn.
- **One place asks it.** `lesson_is_live()`, which every policy, view and function already used, now
  needs a complete lesson, so the lesson, its video, quiz, files and progress row go together.
  Editors and admins pass before it, as they did. A teacher (switched off, 0124) sees what kids see.
- **Chapters.** `section_is_live()` needs one live lesson, a recap included. The chapter exam has its
  own rule, `section_exam_is_live()`: every published lesson shown in the chapter, placed ones
  included, is complete, and there is at least one; recaps do not count. The policy of
  `assessments` and `can_access_section()` (used to open the exam only) ask it. The lock of 0067 and
  0070 comes after it.
- **Numbers.** `v_completable_lessons` holds complete lessons only, and a hidden chapter exam gives no
  grade, for every reader. So an admin's view of a child and the weekly report, which RLS does not
  narrow, count what the child can open.
- **Nothing is lost.** No row changes. Progress, attempts and grades come back with the lesson. An
  attempt already open can be resumed and finished: `can_finish_attempt()` asks everything
  `can_access_lesson()` asks except completeness, and only for the kid's own attempt. The review of a
  closed attempt follows the lesson, for the kid and the parent.
- **The switch.** `feature.complete_lessons_only` in `app_settings`, on by the migration and when the
  row is missing. Off brings back 0117.
- **The panel** says under a published lesson why kids do not see it ("Hidden from kids: no lab"),
  from the computed field `lessons.missing_parts`, which is null for everyone but editors and admins.

## Consequences

- A chapter can show recap videos and no lesson; its row on the phone reads "Recap videos".
- Publishing a new, unfinished lesson in a finished chapter hides the chapter's exam and its grade
  until the lesson is complete. Keep such a lesson a draft to avoid it.
- A lesson is announced only if it is complete when its publishing event is sent; completing it later
  announces nothing (as in 0117).
- The helpers asked per row are PL/pgSQL, which keeps their plans. At production's size (287 lessons,
  40 shown) a kid's lesson list took 36 ms locally, against 86 ms with the switch off.
