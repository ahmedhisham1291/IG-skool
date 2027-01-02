# 0137 Kids and parents see complete lessons only

- Status: accepted; that an unfinished lesson and its chapter are not even listed is replaced by 0182, that it needs a video by 0202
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

## Addendum (review of 27 December): what the rule reads, and what else follows it

- **One chapter's exam asks about that chapter's lessons (P-20).** `section_exam_is_live()` joined the
  chapter's lessons to `lessons`, and the planner read the whole table for every chapter. It now looks
  up each lesson of the chapter; `chapter_exam_bests()` asks only for the exams the kids handed in, and
  `weekly_kid_summary()` reads the lessons once for all its kids. The answers are the same. pgTAP 354
  counts the calls. A list that filters by one of these helpers after a `distinct` keeps the `distinct`
  in a CTE of its own: the planner otherwise asks the helper before it, once per row.
- **An open attempt keeps its row (B-32).** The phone reads the exam's row before it asks
  `start-attempt` to resume, and the policy of `assessments` hid it. The policy now also returns the
  published quiz or exam of the caller's own open attempt that `can_finish_attempt()` allows
  (`my_open_assessment_ids()`, looked up once per statement). So the chapter's list shows that exam as
  in progress until it is handed in, and the kid's history shows their tries at it. The lesson and
  everything else stay hidden. The parent is not included: a parent resumes nothing.
- **Results of a hidden exam are not told (A-49).** `notification_audience('exam_result')` names nobody
  while the exam's lesson or chapter is hidden (`assessment_is_live()`), as a hidden lesson is announced
  to nobody; such a result is not announced later either. A note already written is left out of the
  inbox and its number by the attempt it names (`hidden_exam_attempt_ids()`), and the weekly report
  leaves the result out with the grade. Notes, report and grade come back with the chapter.
  Since 28 December (14-B2) `assessment_is_live()` also asks that the exam itself is published, so all
  of this holds for one that is unpublished or withdrawn (docs/adr/0129).
- **A lesson that is not complete is not completed (A-50).** `completeIfDone()` asks
  `lessons.completable` instead of its own copy of the rule, so a quiz handed in after the lesson lost
  its video is graded and does not complete the lesson. When the lesson is whole again, the next saved
  watch or the next quiz completes it, if both parts are done.

## Addendum (review of 27 December, night): the rule has a set form for the read policies (F-3)

- **Why.** The policies of `lessons`, `lesson_videos`, `sections` and `assessments` asked the rule once
  per row, and one read of the Learn page scans those tables several times: about 1,300 calls of
  `lesson_missing_parts()`. `live_lesson_ids()`, `live_section_ids()` and `live_exam_section_ids()`
  answer for the whole catalogue in 1 to 4 ms, once per place in the statement that needs them.
- **What a lesson has is written once,** in the view `v_lesson_state`. `lesson_is_published()` and
  `lesson_missing_parts()` read it for one lesson, the set functions for all.
- **How it is put together has two forms, on purpose.** A per-id helper is still asked about one lesson
  or chapter (`can_access_lesson()`, `chapter_exam_bests()`, the notifications), and computing the set
  there would cost more. pgTAP 359 is what keeps the two forms one rule: over a catalogue with every
  case, switch on and off, each set must hold exactly the ids its per-id function says yes to. Change
  one form and it fails until the other follows.
- **They tell nobody more.** A per-id helper answers about an id the caller already has; a set names ids.
  So the three `live_` functions give nothing to a session that is not strong, and to a kid or a parent
  only what the tables show them. `complete_lesson_ids()` also names lessons of unpublished chapters:
  only the owner may call it. `v_completable_lessons` therefore asks the live set first and
  `lesson_is_complete()` for the rest, which is the same answer: while the switch is on, a live lesson
  is a complete one.
- **The cost.** A read of one lesson by its id pays for the set: about 2 ms became about 8 ms on a
  catalogue of 282 live lessons, and 1 ms became 1 to 2 ms with today's 40.
