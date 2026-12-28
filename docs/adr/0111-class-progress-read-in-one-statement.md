# 0111 A class's progress is read in one statement: the caller's kids as a set, the lessons once

- Status: accepted
- Date: 2026-12-20
- Review: 20 December morning (P-9)

## Context

Adr 0008 reads progress through invoker views and functions, so row-level security is the only
gate. Its price is paid per row: the read policies of `attempts` and `lesson_progress` called
`can_see_kid(kid_id)` on every row (an owner-rights helper called with a column runs once per row,
even inside `(select ...)`), and the content policies call `lesson_is_live()` and
`year_allows_*()` on every lesson and assessment. `kids_progress_summary(p_class)` and
`class_progress_by_kid(p_class)` read `v_lesson_progress` once per kid of the class, so the lessons
of the year and their assessments were read, with their policies, again for every kid. On a local
PostgreSQL 16, a class of 50 took 3.1 s (summary) and 1.6 s (grid) for its teacher with today's
catalogue, and 10.1 s and 5.5 s with full years, past the 8-second statement limit of
`authenticated`: the class page would fail once the catalogue is full.

## Decision

- `visible_kid_ids()` (stable, security definer, `search_path = ''`, not for `anon`): the kids the
  caller may see, as one array. It takes every kid `can_see_kid()` can allow a caller who is not an
  admin (the caller, the caller's children, the members of the caller's classes) and keeps those
  for which `can_see_kid()` says yes, so it is defined through the rule and can never hold a kid
  the rule refuses. It is empty for an admin and for a session that is not strong, so a direct call
  through the API hands a caller nothing beyond the ids their policies already show.
- The read policies of `attempts` and `lesson_progress` are
  `(select is_admin()) or kid_id = any ((select visible_kid_ids())::uuid[])`: the set is computed
  once per statement and an index can use it. The restrictive `strong_session` policies are not
  touched.
- `lesson_progress_of_kids(p_kids, p_subject)` (security invoker) answers the rows of
  `v_lesson_progress` for a list of kids: the live lessons of their years and each lesson's quiz and
  exam are read once, under the caller's policies, and each kid's progress and attempts by key
  (`lesson_progress_pkey`, `attempts_kid_idx`).
- `class_progress_by_kid()` and `kids_progress_summary()` read through it in one statement; the
  summary asks `lesson_completable()` once per lesson instead of once per kid and lesson. Their
  checks, refusals and answers are unchanged.

The access rule still lives once, in `can_see_kid()`. pgTAP 221 also checks, for a kid, a parent,
a teacher and another teacher, that `visible_kid_ids()` equals the set `can_see_kid()` allows; for
another family, that it is that family's own kid (a fixed list); for an editor, that both are empty;
and that an admin, a weak session and `anon` get nothing from it.

The counting rules now have two formulations, the view and `lesson_progress_of_kids()`. pgTAP 221
checks that they answer the same rows for a teacher, a parent, a kid and an admin, in a world built
so that each rule shows: two submitted quiz attempts with different scores and a submission later
than the start, a quiz attempt at 0 of 0, an expired exam attempt at full marks, an attempt in
progress on an unpublished exam, and a watched lesson with no attempt. Changing any one of these
rules in the function alone (best percentage, statuses counted, the published filter, the zero
guard, the status, the last activity) fails at least one case of 221. Anyone who changes
`v_lesson_progress` changes the function with it.

## Options considered

- Owner-rights class functions with their own checks (the second way of the review log): refused,
  as in adr 0008: a second copy of the access rules, and an exam unpublished later would count for
  the teacher while the kid no longer sees it.
- A materialised table written by the functions (the third way): not needed at these sizes; it
  would add a write to every attempt and progress path and a table of its own to keep right.
- Set policies on `attempts` and `lesson_progress` alone: 7.9 s and 3.9 s with full years, still
  too slow, because the lesson side was still read per kid.
- One statement over the view (`kid_id = any (...)`): the planner put the kids outside and read
  the lessons and the exam per kid again, 3.5 s.
- Letting adults skip the per-row year checks in the restrictive `school_year` policies of the
  content tables (`(select caller_is_not_a_kid()) or year_allows_*()`): the grid came to 0.5 s,
  but it changes five restrictive policies of the content tables and the summary still needed the
  change above. Not taken.
- Reading the lesson side once inside `v_lesson_progress` itself: every kid's read would then pay
  for the lessons of every year; the kid's reads stay as adr 0109 left them.

## Measurements

A local PostgreSQL 16 loaded from `supabase/schema/public.sql`, on a shared machine with two
cores, as `authenticated` with a strong session; milliseconds, the middle of three runs. Seed: six
years, one subject each; today's catalogue is 13 units of 3 lessons a year (234 lessons), full
years 16 units of 10 (960 lessons); every lesson with a video, a quiz and an exam, one unit test
per unit, 30 placements; 1,000 families of three kids (3,000 kids), 60 classes of 50; each kid
has done up to 60% of their year (96,000 attempts and 33,000 progress rows today, 410,000 and
141,000 with full years).

| Read | Today before | Today after | Full before | Full after |
| --- | --- | --- | --- | --- |
| `kids_progress_summary(class)`, teacher | 3,113 | 98 | 10,142 | 246 |
| `class_progress_by_kid(class)`, teacher | 1,644 | 89 | 5,504 | 215 |
| `kids_progress_summary(class)`, admin | 2,549 | 80 | 9,139 | 200 |
| `class_progress_by_kid(class)`, admin | 1,612 | 64 | 6,139 | 191 |
| `kids_progress_summary()`, teacher | 2,701 | 118 | 12,906 | 259 |
| `kids_progress_summary()`, parent of three | 164 | 136 | 664 | 463 |
| `kid_section_progress`, kid | 59 | 62 | 381 | 217 |
| `kid_unit_test_progress`, kid | 45 | 48 | 174 | 161 |
| `kid_section_progress` of three kids, parent | 184 | 182 | 765 | 629 |
| `kid_unit_test_progress` of three kids, parent | 152 | 152 | 525 | 453 |

`kids_progress_summary()` for an admin over all 3,000 kids: 2.5 s today and 4.9 s with full years
after the change; before it, minutes (see the pull request). A kid's read of `attempts` with no
filter went from about 20 s to 11 ms, because the policy no longer runs per row.

## Consequences

- No CI test pins a plan or a time: the test database is too small for the planner to choose the
  plans measured here (as adr 0109). The numbers are local, not the hosted database's.
- `visible_kid_ids()` runs once per statement and per policy that uses it, and costs one
  `can_see_kid()` per candidate kid: about 10 ms for a teacher of 50 kids, a few milliseconds more
  for each of a kid's reads.
- Still per row: the content policies, the `profiles` and `class_members` policies, and
  `attempt_answers` through `can_see_attempt()`. The admin's summary over every kid is still
  seconds. `class_lesson_progress()`, which the panel uses only on a server older than migration
  20261214210100, still reads per kid.

## Addendum, 21 December 2026: the tries per kid and lesson, the rule once per statement

The review of 21 December morning (F-1, F-3, F-5) found that `v_lesson_progress` read the quiz and
exam tries through one aggregate over every attempt, grouped by kid and lesson. Inside
`v_section_progress` and `v_subject_progress` the planner could put that aggregate on the inner side
of a nested loop and compute it again for every lesson row, so a kid with about 2,000 quiz attempts
made `kid_subject_progress` run for 24 s and `kid_section_progress` for 8 s on a local database
(the hosted one stops a statement at 8 s). Migration
`20261221160000_learn_reads_once_per_statement.sql` changes how the reads are computed and nothing
they answer (same columns, types, rows and order, compared by md5 for a kid, a parent of four, a
teacher, an editor, an admin and the service role, on the scaled seed and on `seed.sql`):

- `v_lesson_progress` is written as `lesson_progress_of_kids()` already was: each live lesson's quiz
  and exam are found once per lesson (a lateral read of `assessments` under the caller's policies),
  and the tries are a lateral aggregate per kid and lesson over `attempts` by `attempts_kid_idx`
  (`kid_id`, `assessment_id in (quiz, exam)`). It cannot be computed once per lesson row for all
  kids, and it pays no policy of `assessments` per kid. pgTAP 242 builds the case (300 lessons,
  2,100 tries for one kid, 1,200 other kids) and counts the rows that enter an aggregate over
  attempts in `explain (analyze)`: 634,502 / 1,903,506 / 636,603 (units / subjects / lessons) on
  main's schema, locally and in CI (PostgreSQL 17, run 50746216608), 2,121 for each after.
- `lesson_completable()`'s rule lives in one security-invoker view, `v_completable_lessons`; the
  progress views and `kids_progress_summary()` and `weekly_kid_summary()` join it once per
  statement (see the addenda of adr 0112 and 0117). `v_section_progress` joins
  `chapter_exam_bests()` once per kid instead of calling `chapter_exam_best_pct()` once per unit.
- `kid_lesson_placements()` asks for the kid's profile row and the placed lesson, its home unit and
  its subject, live under the caller's policies, instead of building `v_lesson_progress`.

Measured on the local PostgreSQL 16 (shared machine, two cores; local numbers, not the hosted
database's), the reviewer's scaled seed (314 lessons, 3,000 kids, 161,000 attempts), kid 3 with
1,956 attempts, as the named role with a strong session; milliseconds, three runs in one session
(the first calls of a PL/pgSQL function, before its plan is cached):

| Read | Before | After |
| --- | --- | --- |
| `kid_subject_progress`, kid | 23,567-24,497 | 101-122 |
| `kid_section_progress`, kid | 7,967-8,171 | 112-141 |
| `kid_lesson_progress`, kid | 73-83 | 57-67 |
| `kid_lesson_placements`, kid | 72-81 | 23-30 |
| `kid_unit_test_progress`, kid | 119-145 | 50-65 |
| `lessons.completable` for every lesson, kid | 329-344 | 294-307 |
| `kids_progress_summary()`, kid | 318-331 | 93-106 |
| `kids_progress_summary()`, parent of four | 354-395 | 107-120 |
| `kid_section_progress` of four kids, parent | 2,183-17,649 | 439-789 |
| `kid_subject_progress` of four kids, parent | 2,033-52,424 | 365-524 |
| `kid_lesson_progress` of four kids, parent | 285-551 | 189-227 |
| `kids_progress_summary(class)`, teacher, 52 kids | 326-342 | 187-204 |
| `class_progress_by_kid(class)`, teacher, 52 kids | 232-276 | 209-253 |
| `class_lesson_progress(class)`, teacher, 52 kids | 1,451-1,752 | 1,197-1,453 |
| `kids_progress_summary()`, teacher, 252 kids | 833-884 | 768-820 |
| `kids_progress_summary()`, admin, 3,001 kids | 4,332-4,527 | 4,261-4,516 |
| `weekly_kid_summary()` of four kids, service role | 24-34 | 13-26 |

Once PL/pgSQL has cached a generic plan (from the sixth call in a session, as on a pooled
connection), the kid's reads take: `kid_section_progress` about 190 ms after against 600 ms before,
`kid_subject_progress` 105-145 against 510, `kid_unit_test_progress` 55 against 130 and
`kid_lesson_placements` 22 against 185. `class_progress_by_kid()` reads through
`lesson_progress_of_kids()`, which did not change; its figures move within the noise. A first
version that kept the reviewer's lateral join over `assessments` and `attempts` per kid and lesson
made `class_lesson_progress()` 25% slower (it paid the policies of `assessments` per kid and
lesson) and pushed `weekly_kid_summary()` over the JIT threshold (55 ms); the form above has neither.
Still per row: the content policies, and the computed field `lessons.completable` (PostgREST calls
it once per row; about 1 ms each as a kid). The admin's summary over every kid still needs paging.

## Addendum, 28 December 2026: the subjects of a parent's kids as one set (13-P1)

The website's parent pages read `v_subject_progress` with `kid_id in (...)`. PostgreSQL pushes `=`
into the view's grouped lessons, not a list, so the planner scanned `profiles` once per live lesson,
and the view asked `chapter_grades()` once per kid and subject. Migration
`20261228080000_subject_progress_of_kids.sql` moves the view's rule, unchanged, into
`subject_progress_of_kids(p_kids)` (security invoker): the kids first, under the policy of
`profiles`, then their lessons through `lesson_progress_of_kids()` and their grades once per subject.
The view reads the function for one kid at a time, so the rule is still written once and
`kid_subject_progress()` is as it was. The website calls the function, once for all the kids.

Reading per kid (a loop over `kid_subject_progress()`, or one call per kid) was tried first and not
taken: it does not grow with `profiles`, but it pays for the live lessons again for every kid, and at
today's size it was slower than the read it would have replaced for two kids or more. Local
PostgreSQL 16, medians in ms, a parent's strong session:

| Kids | 282 live lessons, 3,015 profiles: before | per kid | as a set | 43 live lessons, 33 profiles: before | per kid | as a set |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 184 | 65 | 65 | 42 | 42 | 42 |
| 2 | 226 | 128 | 76 | 67 | 83 | 44 |
| 5 | 360 | 338 | 101 | 139 | 214 | 54 |
| 10 | 546 | 734 | 136 | 291 | 492 | 61 |

pgTAP 360 compares the rows with the old view's for every kind of caller, and counts the rows of
`profiles` one read goes through, with about 1,600 profiles and 120 live lessons: 199,223 before,
366 after. Read several kids through the function, not through the view: the view runs it per kid.
