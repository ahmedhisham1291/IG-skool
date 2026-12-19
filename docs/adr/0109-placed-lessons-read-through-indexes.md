# 0109 Placed lessons are read through indexes; a unit test waits for live lessons only

- Status: accepted
- Date: 2026-12-19
- Review: 19 December night (P-10, B-14; leftovers B-15, G-13, P-12)

## Context

Adr 0108 lets a unit show a lesson of another unit (`lesson_placements`). The two progress views
that count a unit's lessons found them with `home unit = this unit OR EXISTS (placement)`. No
index serves that condition:

- `v_unit_test_progress` read every lesson of every year once per unit test, paying the row-level
  policies of `lessons` (`lesson_is_live()`, `year_allows_section()`) and `lesson_completable()` on
  each row;
- `v_section_progress` ran the whole of `v_lesson_progress` for the kid once per unit.

The phone's home screen waits for both. Measured on a local PostgreSQL 16 loaded from
`supabase/schema/public.sql`, as `authenticated` with a strong kid session (3,000 kids, 30
placements): `kid_unit_test_progress` took 0.51 s with today's catalogue (13 units of 3 lessons a
year) and 2.7 s with full years (16 units of 10 lessons, 960 lessons), `kid_section_progress` 0.46 s
and 2.5 s.

The same view also counted a lesson placed in the test's unit when the lesson was published but its
home unit was hidden. `start-attempt` reads the view with the service role, so it counted that
lesson, which no kid can complete (access goes by the home unit), and answered `unit_test_locked`
for ever; the phone reads the view as the kid, whose policy hides the lesson, and showed the test
open.

## Decision

- `v_unit_test_progress`: a unit test's lessons are its unit's own lessons (`lessons_section_idx`)
  UNION the lessons placed in it (`lesson_placements_section_idx`, then `lessons` by key). Of these
  it counts the live ones (published lesson, published home unit and subject, by a plain join) that
  can be completed. Service role and kid now count the same lessons.
- `v_section_progress`: the kid's lessons are read once from `v_lesson_progress`, each paired with
  the units that show it (its home unit, and its placements by lesson), counted per unit, and the
  counts joined to the kid's units by equality. A unit with nothing to count keeps its row with 0.
- Same columns in the same order, still `security_invoker`; no policy, helper or function right
  changes. The old and new definitions return the same rows for 24 kids of each catalogue, read as
  the kid and as the owner, except the unit-test rows of a unit that holds a placed lesson whose
  home unit is hidden (the B-14 change).

After the change: `kid_unit_test_progress` 0.04 s and 0.18 s, `kid_section_progress` 0.06 s and
0.19 s; the kid's five home-screen reads together about 0.22 s and 0.73 s, against 1.1 s and 5.6 s.

Leftovers of the 16 December review, in their own migration so a failure there cannot roll back
the views: `weekly_report_candidates` puts the family whose latest report is oldest first (never
reported first, then id), so a Sunday that cannot email everyone no longer misses the same families
every week; the unused `session_is_active()` is dropped; `questions.created_by` gets an index for
deleted profiles.

## Consequences

- No CI test pins the plan shape or a time: with the few rows of the test database the planner
  chooses other plans, so such a test would be flaky. The measurements are in the pull request.
- Still open (P-9): every progress read pays the row-level policies of the content tables per row.
  A teacher's `kids_progress_summary` and `class_progress_by_kid` for a class of 50 take seconds on
  the same machine; this change does not touch them.
