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
