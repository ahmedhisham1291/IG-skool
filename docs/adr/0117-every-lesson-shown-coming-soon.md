# 0117 Every chapter and lesson shown: lessons coming soon

- Status: accepted
- Date: 2026-12-21
- Work item: W204

## Context

After W197 the app showed only the one-topic lessons that had a quiz of at least 3 questions:
Learner 8 had 73 of its 123 lessons, Learner 9 37 of 83, Learner 7 none of 72 yet, and four Learner
8 chapters, two Learner 9 chapters and fifteen Learner 7 chapters were missing (adr 0112: "a lesson
with nothing in it is not created"). The owner, 20 Dec 2026: "Chapter by chapter, I need you to
show everything. And keep it empty, and we will fill it chapter by chapter." Chapter titles also
lost the book's commas ("Expressions formulae and equations"): a main-book unit's title came from
its folder name.

## Decision

- **A coming-soon lesson is a published one-topic lesson with nothing to complete.** Its pack says
  `"lesson": { ..., "coming_soon": true }` and holds the map's title and idea only.
  `tooling/lesson-map/fill.mjs` writes one for each of the map's lessons that has no folder (167:
  71 in Learner 7, 50 in Learner 8, 46 in Learner 9), in its book's unit folder (new folders for
  the chapters that had none), and keeps `books.json` in the map's order. CI checks that every map
  lesson has its folder (`build.test.mjs`). Folders that exist are never touched.
- **The quiz rule still protects real quizzes.** The pack schema refuses a quiz or an exam in a
  coming-soon pack, and a pack without the flag still needs questions and, by the content check, a
  quiz of at least `LESSON_MIN_QUIZ` (3). So a quiz of 1 or 2 questions is never published: its
  questions stay bank questions in their old pack until the lesson reaches 3, and then the flag goes.
- **What "empty" means for the server: not `lesson_completable()`** (no ready video, no published
  quiz; unchanged since adr 0112). No new column or state: the flag is a content rule only, and the
  server reads what the lesson has. Because every count already uses `lesson_completable()`, an
  empty lesson is not completable, is not in a unit's, a subject's, a class's or the weekly
  report's totals, does not lower a grade, does not lock a chapter exam (`v_unit_test_progress`)
  and so neither the chapter lab. The apps read the same rule through one computed field,
  `lessons.completable` (`public.completable(lessons)`), never a copy of it.
- **No notification.** `notification_audience()` names no one for a `lesson_published` event of a
  lesson that is not completable when the event is sent, so publishing 167 empty lessons sends
  nothing. Filling a lesson later does not announce it either (the event is sent once per lesson);
  an announcement on filling is left for later.
- **Access is unchanged**: RLS, `can_access_lesson()`, `strong_session()`, the free period and the
  payments helpers are not touched; the computed field runs as the caller.
- **Chapter titles.** `books.json` `main.units` lists the main book's chapters by folder with the
  book's own titles; the publishing tool uses them for the section title. The migration renames
  the four units on the projects whose titles lost a comma (Learner 7 and 8 "Expressions, formulae
  and equations", Learner 7 "Shapes, area and volume", Learner 8 "Distance, area and volume") in
  place, so the next run finds them and nothing moves.
- **Screens.** A coming-soon lesson row is quieter: muted title, a small "Coming soon" label, no
  arc, an accessibility label, the 44-point target. It opens to a calm page: "This lesson is coming
  soon" in the video frame, no tabs and no steps, and one way on: the recap that covers it, else
  back to the chapter. A lesson with some parts shows them, and each missing part says it is on its
  way. The Continue card never leads to one. Chapter and book rows read "2 of 5 lessons done" when
  all are ready, "3 of 4 done, 4 of 6 ready" when some are coming soon, and "Coming soon: 6
  lessons" (no arc) when none is. The parent's chapter and lesson lists do the same; the panel marks
  such lessons "Coming soon: no video or quiz yet".

## Consequences

- The next publishing run imports 167 packs (no video, no voice) and updates many others in place:
  positions in a unit shift where new lessons sit between, and the renamed units change their
  lessons' hashes. Kids' progress is keyed by lesson and stays.
- A Learner 8 recap whose old folder number sorts after a later lesson keeps that place (chapter 5:
  its constructions recap after 5.3e); main-book order is folder order (adr 0108).
- To fill a lesson: write its quiz (at least 3 questions) and remove `coming_soon`; it then counts.

## Addendum, 21 December 2026

`lesson_completable()` reads its rule from the view `v_completable_lessons` (adr 0112, addendum of
the same day), still as the caller. The computed field `lessons.completable` still calls it once per
row, as PostgREST computes such fields; it is now a PL/pgSQL function, which keeps its plan for the
session (about 0.30 s against 0.34 s for 327 lessons as a kid, locally). The answers are unchanged.

## Addendum, 21 December 2026 (a teacher's lists)

A teacher's screens listed a coming-soon lesson as an ordinary lesson that was "Not started" or
0%, while the "X of Y" beside it, counted on the server, left it out. The progress row now carries
the fact: `v_lesson_progress` ends with a column `completable` (true when the lesson is in
`v_completable_lessons`, read as the caller and joined once per statement in the view's lesson
side), and so do `kid_lesson_progress()`, `class_lesson_progress()`, `lesson_progress_of_kids()`
and the jsonb rows of `class_progress_by_kid()`. Nothing else about any row changed (compared row
by row for every kind of caller on a scaled seed and on the repository's seed, locally). The views
and functions that counted completable lessons by joining `v_completable_lessons` on top of the
progress rows now keep the rows whose `completable` is true. `class_lesson_progress()` read the
view once per kid of the class, which would have read the rule once per kid; it now reads
`lesson_progress_of_kids()` for the class's kids, as `class_progress_by_kid()` does (adr 0111).

The column has a price: the rule is read under the caller's policies, whose per-row checks on
`lessons` and `lesson_videos` cost about 35 ms for one kid's 312 lessons locally, so
`kid_lesson_progress()` went from about 45 to 80 ms and `class_progress_by_kid()` for 50 kids from
about 105 to 120 ms. The kid's units and subjects, the summaries and the weekly report did not
change, and `class_lesson_progress()` for 50 kids went from about 1.2 s to 0.09 s.

The rule for a teacher's list is `isTrackedLesson()` in `packages/shared`: a one-topic lesson
(`isCountedLesson()`, not a recap item) that is not coming soon. The phone's teacher kid screen
and class screen, and the panel's class grid, its CSV and its kid page use it, so each lists
exactly the lessons its "X of Y" counts. A row from a server before the column has no
`completable` and counts, as before. The parent's chapter screen keeps showing a coming-soon
lesson as coming soon (`isCountedLesson()` only), and the kid's pages do not change: both still
read `lessons.completable` in a separate request, which could now come from the row instead.

## Addendum, 21 December 2026 (the phone reads the row)

The phone's Learn outline and the parent's chapter list no longer ask for `lessons.completable` of
every lesson (about 0.3 s of database time per load as a kid): both take it from the progress row,
through one rule in `packages/shared`, `isComingSoonLesson()` (a one-topic lesson whose row says
`completable` is false; a row without the column is not coming soon, as before). The outline's
remaining lesson read asks only for the lessons that name a lab (`id, lab_slug`); the kind comes
with the row too. `isTrackedLesson()` is now "counted and not coming soon".

The lesson page used a rule of its own (no video row, no quiz, no notes, no mistakes, no lab), which
disagreed with the list for a lesson whose only video was still uploading: "Coming soon" in the
list, an ordinary page with a waiting player when opened. The page now reads the server's answer
for its one lesson (the computed field, one row) and opens to the calm page when the lesson is
coming soon by that rule and has nothing else to show: no notes, no common mistakes and no lab of
its own. Such a lesson's video frame says it is coming soon, whatever video row it has.
