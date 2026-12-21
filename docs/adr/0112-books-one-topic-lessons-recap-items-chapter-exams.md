# 0112 Books for every kid, one-topic lessons, recap items and chapter exams

- Status: accepted
- Date: 2026-12-20
- Work items: W189 (the map and this record), W191 (every kid sees every book), W192 (recap items,
  completion by quiz, chapter exams, common mistakes, clearing the history), W193 (the content as
  data), W194 (screens and the notes card), W195 (recap title cards)

## Context

The owner's decisions of 20 December 2026, in order:

1. Every kid sees all the content, divided by the books (Learner 7, Learner 8, Learner 9); the
   focus now is Learner 8 and Learner 9.
2. One topic per lesson, matching the books. Each lesson gets a new rich video like the four pilots.
   The existing videos become recap or review videos.
3. One recap video may cover several lessons and is listed below them: "3 lessons, then one recap
   for all three".
4. A quiz for each lesson; one exam for the whole chapter.
5. A mixed video (Learner 8 and Learner 9 in one) is a recap under Learner 9 only; whether it may
   also serve Learner 8 is decided per video by the owner.
6. Notes are rewritten as short revision cards (Remember, Key points, Example, Watch out); the old
   long notes are not split. The "Remember" formula is shown in a coloured box and "Watch out" as a
   warning, and each lesson gets a "Common mistakes" tab.
7. The lab is the most important part. The existing labs stay and nothing is removed from them.
   Every lesson has a Lab tab, and each chapter ends with one lab holding all its lessons' labs,
   then the chapter exam.
8. The app has not launched: kids' history (attempts, grades, progress) on the test project may be
   cleared and old records retired or removed, provided no content is lost: videos and their kept
   recordings, notes, questions with keys and solutions, labs and content files stay.

Today one Year 8 subject holds 36 published lessons in Learner 8 and Learner 9 units (adr 0108).
Each has one video of 4 to 5 minutes, long notes, a lab (31 of 36), a quiz and a 30-mark exam. A
kid sees only their school year (`year_allows_subject()` and the progress views).

## The map

`content/year-8/lesson-map.json`, built by `tooling/lesson-map/build.mjs` from the books' section
lists (`books.mjs`, facts only) and topic rules for the 1,599 existing questions (`rules.mjs`). CI
checks that the file is current, that every question lands in exactly one lesson, and that an old
exam question never lands in a quiz. The owner's copy is `IG Skool lesson map.md`. Result: 72
one-topic lessons in Learner 7, 123 in Learner 8 and 83 in Learner 9, 36 recap items, and for each lesson its quiz
questions (the old quiz and spare questions of its topic) and its share of the chapter exam pool
(the old exam questions of its topic). Lesson ids read `L8-1.1a`: book, book section, letter.

## Decision

### Every kid sees every book (W191)

`year_allows_subject()` answers true for kids, and the progress views and
`lesson_progress_of_kids()` stop joining the kid's school year: every kid sees every published
subject, unit and lesson. `profiles.school_year` stays: the parent still sets it, and class lists
and reports show it. Every other rule is unchanged and tested again: published flags,
`strong_session()`, the one kid device, `can_access_lesson()` with the free period and
`content_open_for()`, and who may read whose progress and attempts. A subject with no live lesson
is left out of a kid's outline, and a unit with no shown lesson is not drawn, so a book shows only
its chapters with something in them. Learner 7 becomes a book of its own (the owner, 20 Dec): its
72 one-topic lessons are in the map, and the first one shown is Perimeter, which the Learner 7 book
uses in 2.2, unit 8 and unit 15 without a numbered section; it opens chapter 15 "Shapes, area and
volume" as section 15.0. The books are the headings the app already draws from
`sections.book` (adr 0108); a Year 7 unit takes `book = 'Learner 7'` the same way.

### Lessons and recap items (W192, W193)

`lessons.kind` is `lesson` (the default) or `recap`. A recap item is an old lesson kept by its id:
its video (Mux asset, kept recording, `content_sources` key), its lab and its old notes stay on it,
so nothing is copied and no video is uploaded again. Its old quiz and exam are retired (set to
draft, not deleted); their questions move to the one-topic lessons and to the chapter exams.

`lesson_recap_covers(recap_id, lesson_id)` lists the lessons a recap item covers, in the same
subject. A recap item sits in the unit of its book directly after the last lesson it covers (its
`position`). A Learner 8 video is a recap in its Learner 8 unit; a Learner 9 or mixed video is a
recap in its Learner 9 unit only, so the 20 mixed old lessons move their home to their Learner 9
unit and lose their Learner 8 placement (the machinery of adr 0108, `books.json`). The map
classifies each mixed video for Learner 8: 6 usable as they are (a), 9 usable when cut at a scene
boundary of the same recording (b), 5 needing a new Learner 8 video (c). None is placed under
Learner 8 until the owner decides. A (b) cut is a second render of a kept recording, which the
pipeline cannot make yet (one video per folder); it needs no new recording.

A one-topic lesson is a new row with its own pack folder, written by the map tool. It has one video
of its own (the rich video, `lesson_videos` as today), a revision card for notes once written (or
none), common mistakes once written (or none), a quiz, and the lab of the recap item that covers
it, shared by `lab_slug` (several lessons may share one lab; labs only grow). Until its video
exists the lesson says the video is coming and links to the recap item that covers it. A lesson is
published once its quiz has at least 3 questions (`LESSON_MIN_QUIZ`, data); a lesson with nothing
to use yet is not created. A recap item stays published.

Refused: a second video inside each lesson (a role on `lesson_videos`). The owner wants the recap
once, below the group, not repeated in every lesson; and one row per old video means one render
and one asset per old video.

### Labs (W192, W193, W194)

- The existing labs stay as they are, whole, on their recap items (`lab_slug` of the old lesson):
  nothing in them changes and the one-topic lessons do not open them.
- Each one-topic lesson gets a new lab of its own topic only, written later to the lab standard,
  in its own folder (`lab.html`, slug `y8-<lesson folder>` by the rule of adr 0034). Until it
  exists the lesson's Lab tab is hidden.
- The chapter lab is a chapter-level item after the last lesson (and its recap) and before the
  chapter exam: one screen listing the lesson labs of the chapter in lesson order. It holds no
  content of its own (it reads the lessons' `lab_slug`), so it stays right as labs are added; it
  does not include the recap labs; it is hidden while the chapter has no lesson lab; and the
  chapter exam does not wait for it. Labs stay bundled and offline, with the WebView rules of adr
  0034 and 0082 (no zoom, close by X).

### Common mistakes (W192, W193, W194)

`lessons.mistakes` (jsonb, default empty list): two to four items of `{ wrong_md, why_md,
right_md }`, Markdown with `$...$` like the notes, validated by one zod schema in
`packages/shared` (used by the pack schema, the panel editor and a database check on the shape and
count). Readable with the lesson, written by editors and the publishing function. The lesson pack
carries it as `lesson.mistakes`. The tab is hidden while the list is empty. The revision card keeps
its one-line "Watch out"; the tab holds the fuller set.

### The notes card (W194)

The card's own headings drive its look; no new markup. The Markdown under `## Remember` is drawn
in a coloured formula box, and the Markdown under `## Watch out` as a warning card with a side
line, both in semantic tokens with AA contrast and the device font size. The rule lives once, in
the shared notes splitter of `packages/shared` that both apps already use; HTML stays stripped and
KaTeX `trust` off. The shared maths CSS keeps an inline formula on one line and keeps punctuation
that follows a formula on the formula's line. A lesson's tabs read: Notes, Common mistakes, Quiz,
Lab (when the lesson has one), Files. No Exam tab on a lesson: the exam belongs to the chapter.

### Quizzes and chapter exams (W192, W193)

A one-topic lesson has a quiz and no exam. Each chapter (a book unit, a `sections` row) has one
exam: the end-of-unit test of adr 0067 and 0070, built from the old exam questions of its lessons,
never from a quiz question (`assessment_questions` keeps refusing a question in both). Its size is
data (`CHAPTER_EXAM_SIZES` in the map tool): 40 marks, 45 minutes and 2 attempts when the pool holds
at least 40 marks, otherwise 30 marks, 35 minutes and 2 attempts when it holds 30; below that the
chapter has no exam until more questions are written. 16 of 31 chapters can have one now (11 in
Learner 8, 5 in Learner 9). Pool questions travel in the lesson packs as bank questions (in
neither the quiz nor an exam), and the chapter's `unit-test.json` names them.

### Completion and grades (W192)

- A lesson (`kind = 'lesson'`) is completed when its own video, if it has a ready one, is watched to
  90%, and its quiz, if it has a published one, has been submitted once. A lesson with neither
  cannot be completed and is not counted (`lesson_completable()`). Today a lesson completes by its
  quiz alone; once its rich video arrives the video counts too. A lesson already completed stays
  completed (`completed_at` is never cleared).
- A recap item is optional viewing: it never completes, is never counted in a unit, subject, class
  or weekly figure, and never locks a chapter exam. Its watch position is still saved.
- A lesson's grade is its best quiz percentage (`best_quiz_pct`); a chapter's grade is its best
  chapter exam percentage (`v_unit_test_progress.best_pct`). `v_subject_progress.avg_best_exam_pct`
  keeps its name and averages the best chapter exam percentages. The kid, parent and teacher
  screens show the quiz figure on lessons and the exam figure on chapters; the weekly report counts
  lessons completed and chapter exams taken.
- A chapter exam unlocks when every completable lesson shown in the chapter is completed (adr 0070,
  with the new `lesson_completable()`). A recap never blocks it, and a lesson without a video
  completes by its quiz, so a chapter exam can open before the rich videos exist.

### Clearing the history (W192)

One migration deletes `attempt_answers`, `attempts` and `lesson_progress` (on the test project 36,
10 and 21 rows on 20 December) and the notifications that only report that history. It deletes no
account, family, kid profile, consent, class, audit row, content row, question, key, video or
recording. The pull request gives the counts before and after.

### Pipeline (W193, W195)

- The lesson pack gains `lesson.kind` (`recap`), `lesson.covers` (lesson folder keys) and
  `lesson.mistakes`. The course rules become: a lesson pack under `content/` has a quiz of at least
  `LESSON_MIN_QUIZ` questions and no exam; a recap pack has neither; a unit test totals one of
  `CHAPTER_EXAM_SIZES`. Notes have no minimum length and no required sections (none is checked
  today: the content check only renders them), so a lesson publishes with a revision card or with
  no notes.
- New lesson folders are written by the map tool, never by hand, with their questions moved out of
  the old packs, so each question stays in one pack. The pipeline matches questions by `ref` within
  a pack: a moved question becomes a new row in its new lesson and the old row stays in the bank.
- A recap item's video is rendered again from its kept recording with a 3-second title card
  ("Recap" and the old title) in front: one render per old video. The narration text and its hash
  do not change, so the kept recording is used and no voice credit is spent (`voice_api` stays
  off). The video hash changes once, so each old video is rendered and uploaded once, and the old
  asset is replaced only when the new one is ready. One render per covered lesson was refused: about
  110 renders instead of 36, and a title naming one lesson over a video that teaches three would
  mislead.

### Screens (W194)

- Phone, Learn: books, then chapters, each collapsible (a chevron, a 44-point target, its state
  in the accessibility label, motion that respects reduced motion). The book and chapter the kid
  last worked in start open, the rest closed (a new kid: the first book with content and its first
  chapter); the open state is kept per kid on the device only, and only open parts are drawn. A
  closed chapter still shows its title, lesson count and arc; a closed book its name and overall
  progress. Within a chapter: a chapter lists its lessons in book order with each
  recap item below its group (marked as a recap, with its length), then the chapter lab, then the
  chapter exam row (locked, open or done, as today). A lesson shows its video, or a card saying the video is coming
  with a link to its recap, then the tabs above. A recap screen shows the recap video, the lessons
  it covers, its old notes and its lab. Tablet widths follow adr 0106. Each new state goes in the
  gallery.
- Web panel: the lesson editor shows the kind, the lessons a recap covers (or the recap that covers
  a lesson), the lesson's own video upload and an editor for the common mistakes. Recap links are
  set by the content files, as placements are (adr 0108).

### Proposed product rules for CLAUDE.md (for the coordinator; these items do not edit it)

> - Content tree: school year, subject, section (a book's chapter), lesson. Every subject belongs to
>   one school year (7 to 12), and a section names its book (`sections.book`, "Learner 8"). Every
>   kid sees every published subject, whatever their school year, which the parent still sets; the
>   app heads the content by book. A lesson is a one-topic lesson (`kind = 'lesson'`: its own
>   video, a short revision card, common mistakes, a quiz, maybe a lab) or a recap item
>   (`kind = 'recap'`: an older video that covers several lessons, listed after the last of them,
>   `lesson_recap_covers`).
> - Quiz: unlimited tries, feedback and worked solution after each answer. Each chapter has one
>   exam (the section's end-of-unit test): time limit and maximum attempts set per exam, solutions
>   after the last attempt or a full-marks attempt; its size is data (40 marks and 45 minutes, or 30
>   and 35, with 2 attempts).
> - A lesson is completed when its video, if it has one, is watched to 90% and its quiz, if it has
>   one, is submitted once. The lesson grade is the best quiz percentage; the chapter grade is the
>   best chapter exam percentage. A recap item is never required and never counted.
> - A chapter's exam is locked for a kid until every completable lesson shown in the chapter is
>   completed (docs/adr/0067, 0070, 0112). Lesson packs under `content/` hold a quiz of at least 3
>   questions and no exam (`packages/shared/src/lesson-pack/course-rules.ts`).

## Consequences

- Kids' history on the test project is cleared once (allowed by the owner before launch).
- About 110 lesson folders are generated; each old folder keeps its video, recording, lab and notes
  and gives its questions to them. Undoing it is a revert of the content commit.
- Every Year 8 pack changes once, so the next publishing run re-imports them in place and renders
  the 36 recap videos once (runner time, no voice credits).
- Learner 8 chapters whose only old video is mixed show lessons without a recap until the owner
  decides on the a/b/c list. 86 Learner 8 and 36 Learner 9 lessons have no video yet, and all but 3
  await their rich video.

## Addendum, 21 December 2026: the summaries follow the chapter exam

The review of 20 December night found four figures that W192 left on the per-lesson exam, which no
one-topic lesson has any more, so they were empty for every kid while the chapter screens showed a
grade: `kids_progress_summary().avg_best_exam_pct` (the family list, the teacher's class list and
its average), `weekly_kid_summary().avg_grade_pct` (the weekly email), and the exam figures of
`admin_section_usage()` and `admin_usage_summary()`. Migration
`20261221110000_summaries_follow_the_chapter_exam.sql` moves them; names, arguments and columns are
unchanged.

- The rule is written once. `chapter_exam_bests(kids)` gives each kid's best submitted percentage on
  each published chapter exam (an exam with `section_id` and no `lesson_id`, as
  `v_unit_test_progress.best_pct`), under the caller's policies. A draft exam counts for no caller:
  the admin and the service role read drafts, so the policies alone would let one count. As in
  `lesson_progress_of_kids()` (adr 0111), the exams are read once and each kid's attempts by key
  (`attempts_kid_idx`, a lateral join over the kid ids), so a parent's or a class's read never
  touches another family's attempts, whatever the statistics: a set-wide `kid_id = any(...)` was
  planned without the values and, after `analyze`, read every attempt (pgTAP 182 now analyzes).
  Reading the exams once keeps the admin's read over every kid as fast as on main; a lateral join
  that also read the exams per kid paid their policies 30,000 times. `chapter_grades(kids, subject)` averages those bests
  over the published sections of published subjects in scope (one subject when given, otherwise
  all), rounded to 2 places, with no row before a chapter exam is handed in.
  `chapter_exam_best_pct()` (and so `v_section_progress`) and `v_subject_progress` read through
  them, with the same answers as before except for a draft chapter exam; the summaries and the weekly email read `chapter_grades()`,
  so a kid's grade is the same figure on every screen.
- A kid's grade with no subject (the family list, the weekly email) averages the chapters of every
  published subject, as the lesson counts beside it already count every subject.
- The admin's figures keep their 1-place rounding: per unit, the average of its kids' best chapter
  exam; overall, the average over every kid and live chapter with a chapter exam handed in (the old
  figure averaged every kid and lesson). `admin_section_usage()` counts one-topic lessons only:
  `lessons_live`, and the progress behind `kids_started` and `lessons_completed`, leave recap items
  out.
- The weekly email says "average chapter exam grade Z%" or "no chapter exam yet".
- `v_lesson_progress` gains the lesson's `kind` as its last column, and `lesson_progress_of_kids()`,
  `kid_lesson_progress()`, `class_lesson_progress()` and `class_progress_by_kid()` carry it, so the
  apps can tell a recap item from a lesson. Recap rows stay (their watch position is used).
- `admin_question_misses()` names a chapter exam in "where used" as "Learner 8 › Integers (chapter
  exam)", or "Integers (chapter exam)" for a section without a book.
- Migration `20261221110100_sections_of_a_hidden_subject.sql`: a section is read when it is live
  (published, in a published subject: `section_is_live()`), as a lesson is; editors and admins read
  every section. Since W191 a published section of a hidden subject was listed to every kid.

## Addendum, 21 December 2026: recap items on the screens of parents and teachers

- The progress rows carry `kind` since the migration above, and the shared row schema
  (`lessonProgressRow` in `packages/shared/src/api/progress.ts`) keeps it, as an optional field: a
  row without it (a server before that migration) is read as a lesson. The rule "which rows are
  lessons that count" is written once there, `isCountedLesson()` and `countedLessons()`, and both
  apps use it.
- Choice: on the screens of a parent and a teacher, recap items are left out of progress lists,
  grids and exports: the parent's chapter screen, the teacher's kid screen and class grid on the
  phone, and the panel's class grid, its CSV and its kid page. A recap item has no status or grade
  to report, and every "X of Y" beside these lists already leaves it out, so each list now agrees
  with its own count. Showing recap items apart, marked as optional, was the other option; it adds
  a row kind with no figure to these screens for no decision a parent or teacher can take, so the
  simpler one was taken. The kid's own Learn page still lists recap items as optional viewing.
- The class grid is checked whole (`isCompleteGrid`, adr 0079) on the rows as they arrive, recap
  rows included, and the recap rows are left out after that check.

## Addendum, 21 December 2026: lessons with nothing yet are shown (docs/adr/0117)

Replaced by docs/adr/0117 (W204): "a lesson with nothing to use yet is not created" no longer
holds. Every lesson of the map is published, the empty ones as coming soon (`coming_soon` in the
pack, no quiz); they are not completable, so they are not counted and do not lock a chapter exam.

## Addendum, 21 December 2026: the completable rule as a set, read once per statement

- The rule "a one-topic lesson with a ready video or a published quiz" now lives in one view,
  `v_completable_lessons(lesson_id)` (security invoker), and `lesson_completable(lesson)` asks it
  about one id (migration `20261221160000_learn_reads_once_per_statement.sql`, review of 21 December
  morning, F-3). The function keeps its name, arguments, grants and invoker rights, so the
  Edge Functions' `completeIfDone` side and every SQL caller are unchanged, and a kid who asks about
  a draft lesson or a lesson of a hidden unit still gets false (pgTAP 243). It was not made
  `security definer`: it would then answer for drafts.
- `v_section_progress`, `v_subject_progress`, `v_unit_test_progress`, `kids_progress_summary()` and
  `weekly_kid_summary()` join the view instead of calling the function for each lesson row, so the
  policies of `lessons`, `lesson_videos` and `assessments` run once per statement, not once per row
  (about 1 ms a row as a kid, locally). `v_section_progress` joins `chapter_exam_bests()` once per
  kid instead of `chapter_exam_best_pct()` per unit; `chapter_exam_bests()` stays the one rule of the
  chapter grade, and `chapter_exam_best_pct()` stays for its callers. Timings (local) are in adr 0111.
- The function's comment said "a published exam"; it reads a published quiz, and now says so.

## Addendum, 21 December 2026: the school-year policies are dropped

The year no longer limits content (W191 above). The six restrictive `school_year` select policies
on `subjects`, `sections`, `lessons`, `lesson_videos`, `assessments` and `attachments` still called
`year_allows_*()` with the caller's own id, which is true for every caller, so they decided nothing
and cost a lookup in `sections` or `lessons` per row. Migration
`20261221210000_school_year_policies_dropped.sql` drops them (review of 21 December, night). Measured
on a local database with the world of pgTAP 242 (303 lessons), as the kid: `kid_lesson_progress()`
152 to 237 ms before and 26 to 35 ms after, `kid_section_progress()` and `kid_subject_progress()`
about 150 ms before and 33 to 57 ms after. The rows a strong kid, a parent, a teacher, an editor,
an admin and a weak adult session read from the six tables, and the answers of the three progress
functions as the kid and the parent, were the same before and after (hashed and compared).
`year_allows_subject()`, `year_allows_section()` and `year_allows_lesson()` stay, because
`can_access_lesson()` and `can_access_section()` call them; pgTAP 246 checks that no policy named
`school_year` or calling them is left. A year limit, if it ever returns, needs new policies.
